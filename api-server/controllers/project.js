const { RunTaskCommand } = require("@aws-sdk/client-ecs");
const crypto = require("node:crypto");
const { and, count, desc, eq, gt, inArray, ne, sql } = require("drizzle-orm");
const { config } = require("../config");
const {
  appendBuildEvent,
  appendSystemLog,
  parseLogs,
} = require("../domain/deployment-state");
const { db } = require("../lib/db");
const { project } = require("../lib/schema");
const {
  assertProjectId,
  normalizeDescription,
  normalizeGitHubRepositoryUrl,
  normalizeProjectName,
  normalizeProjectSlug,
} = require("../lib/validation");
const { signScopedToken } = require("../middleware/security");
const ecsClient = require("../services/ecs");
const {
  deleteDisabledDistribution,
  disableDistribution,
  ensureDistribution,
  getDistribution,
} = require("../services/cloudfront");
const { createProjectUploadUrl, deleteProjectFiles } = require("../services/storage");

const ACTIVE_DEPLOYMENT_TIMEOUT_MS = 30 * 60 * 1000;
const BUILD_STATUSES = new Set(["queued", "building"]);
const DELETABLE_STATUSES = new Set(["deployed", "failed"]);
const PUBLIC_STATUSES = new Set([
  "queued",
  "building",
  "publishing",
  "deployed",
  "failed",
]);
const MAX_ACTIVE_PROJECTS_PER_USER = 3;
const MAX_PROJECTS_PER_USER = 200;
const MAX_ACTIVE_BETA_PROJECTS = 90;

function healthCheck(_req, res) {
  res.json({ status: "healthy", uptimeSeconds: Math.floor(process.uptime()) });
}

async function readinessCheck(_req, res) {
  let timeout;
  try {
    await Promise.race([
      db.execute(sql`select 1`),
      new Promise((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error("Database readiness timed out")),
          3_000
        );
      }),
    ]);
    return res.json({ status: "ready" });
  } catch {
    return res.status(503).json({ status: "unavailable" });
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

function publicProject(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    repoUrl: row.repoUrl,
    deployUrl: row.deployUrl,
    status: PUBLIC_STATUSES.has(row.status) ? row.status : "failed",
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deployedAt: row.deployedAt,
    logs: parseLogs(row.logs),
  };
}

function repositoryName(repositoryUrl) {
  return repositoryUrl.split("/").pop().replace(/\.git$/, "");
}

function requestBase(req) {
  const forwardedHost = req.get("x-forwarded-host");
  const host = forwardedHost || req.get("host");
  if (!host) throw new Error("Request host is unavailable");
  const protocol = req.get("x-forwarded-proto") || req.protocol || "https";
  return `${protocol}://${host}`.replace(/\/$/, "");
}

function buildTask(projectId, repositoryUrl, callbackBase) {
  const callbackToken = signScopedToken(
    { subject: projectId, scope: "build:logs" },
    config.BUILD_SIGNING_SECRET,
    { ttlSeconds: 2 * 60 * 60 }
  );
  return new RunTaskCommand({
    cluster: config.ECS.CLUSTER,
    taskDefinition: config.ECS.TASK,
    launchType: "FARGATE",
    count: 1,
    networkConfiguration: {
      awsvpcConfiguration: {
        assignPublicIp: "ENABLED",
        subnets: config.AWS.SUBNETS,
        securityGroups: config.AWS.SECURITY_GROUPS,
      },
    },
    overrides: {
      containerOverrides: [
        {
          name: config.ECS.CONTAINER_NAME,
          environment: [
            { name: "GIT_REPOSITORY__URL", value: repositoryUrl },
            { name: "PROJECT_ID", value: projectId },
            {
              name: "BUILD_CALLBACK_URL",
              value: `${callbackBase}/internal/builds/${projectId}/logs`,
            },
            { name: "BUILD_CALLBACK_TOKEN", value: callbackToken },
            {
              name: "BUILD_UPLOAD_URL",
              value: `${callbackBase}/internal/builds/${projectId}/upload-url`,
            },
          ],
        },
      ],
    },
  });
}

async function createProject(req, res) {
  let projectId;
  let wasCreated = false;
  try {
    const repositoryUrl = normalizeGitHubRepositoryUrl(req.body?.gitURL);
    projectId =
      normalizeProjectSlug(req.body?.slug) ||
      `site-${crypto.randomBytes(4).toString("hex")}`;
    const name = normalizeProjectName(req.body?.name, repositoryName(repositoryUrl));
    const description = normalizeDescription(req.body?.description);
    const [[activeCount], [totalCount], [betaCount]] = await Promise.all([
      db
        .select({ value: count() })
        .from(project)
        .where(
          and(
            eq(project.userId, req.auth.userId),
            inArray(project.status, ["queued", "building", "publishing"]),
            gt(
              project.updatedAt,
              new Date(Date.now() - ACTIVE_DEPLOYMENT_TIMEOUT_MS)
            )
          )
        ),
      db
        .select({ value: count() })
        .from(project)
        .where(eq(project.userId, req.auth.userId)),
      db
        .select({ value: count() })
        .from(project)
        .where(
          inArray(project.status, [
            "queued",
            "building",
            "publishing",
            "deployed",
            "deleting",
          ])
        ),
    ]);
    if (activeCount.value >= MAX_ACTIVE_PROJECTS_PER_USER) {
      return res.status(429).json({
        status: "error",
        message: "Wait for an active deployment to finish before starting another",
      });
    }
    if (totalCount.value >= MAX_PROJECTS_PER_USER) {
      return res.status(409).json({
        status: "error",
        message: "Delete an older deployment before creating a new one",
      });
    }
    if (betaCount.value >= MAX_ACTIVE_BETA_PROJECTS) {
      return res.status(503).json({
        status: "error",
        message: "The friends beta is at capacity. Try again after a deployment is removed.",
      });
    }
    const now = new Date();
    const initialLogs = [
      { timestamp: now.toISOString(), message: "Deployment queued" },
    ];

    const [created] = await db
      .insert(project)
      .values({
        id: projectId,
        name,
        description,
        userId: req.auth.userId,
        repoUrl: repositoryUrl,
        deployUrl: null,
        deployedAt: null,
        status: "queued",
        logs: JSON.stringify(initialLogs),
      })
      .returning();
    wasCreated = true;

    await ecsClient.send(buildTask(projectId, repositoryUrl, requestBase(req)));
    await db
      .update(project)
      .set({ status: "building", updatedAt: new Date() })
      .where(and(eq(project.id, projectId), eq(project.userId, req.auth.userId)));

    return res.status(202).json({
      status: "queued",
      data: {
        projectId: created.id,
        projectSlug: created.id,
        projectName: created.name,
        url: null,
        repoUrl: created.repoUrl,
        status: "building",
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    if (wasCreated) {
      const failureMessage = "The build worker could not be started";
      await db
        .update(project)
        .set({
          status: "failed",
          updatedAt: new Date(),
          logs: JSON.stringify([
            { timestamp: new Date().toISOString(), message: failureMessage },
          ]),
        })
        .where(and(eq(project.id, projectId), eq(project.userId, req.auth.userId)))
        .catch((dbError) =>
          console.error("Failed to record deployment failure", {
            projectId,
            error: dbError.message,
          })
        );
    }

    if (error.code === "23505") {
      return res.status(409).json({
        status: "error",
        message: "That project name is already in use. Choose another name.",
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ status: "error", message: error.message });
    }

    console.error("Failed to create deployment", {
      projectId,
      error: error.message,
    });
    return res.status(503).json({
      status: "error",
      message: "We could not start this deployment. Try again in a moment.",
    });
  }
}

async function markStale(row) {
  if (
    !BUILD_STATUSES.has(row.status) ||
    Date.now() - new Date(row.updatedAt || row.createdAt).getTime() <
      ACTIVE_DEPLOYMENT_TIMEOUT_MS
  ) {
    return row;
  }

  const logs = parseLogs(row.logs).concat({
    timestamp: new Date().toISOString(),
    message: "Build timed out before the worker reported completion",
  });
  const [updated] = await db
    .update(project)
    .set({ status: "failed", logs: JSON.stringify(logs), updatedAt: new Date() })
    .where(and(eq(project.id, row.id), eq(project.status, row.status)))
    .returning();
  return updated || row;
}

async function getAllProjects(req, res) {
  try {
    const rows = await db
      .select()
      .from(project)
      .where(
        and(eq(project.userId, req.auth.userId), ne(project.status, "deleting"))
      )
      .orderBy(desc(project.createdAt))
      .limit(100);
    const currentRows = await Promise.all(
      rows.map(async (row) => {
        const current = await markStale(row);
        return current.status === "publishing"
          ? tryReconcileDeployment(current)
          : current;
      })
    );
    return res.json({ status: "success", data: currentRows.map(publicProject) });
  } catch (error) {
    console.error("Failed to list deployments", { error: error.message });
    return res.status(500).json({
      status: "error",
      message: "Deployments could not be loaded",
    });
  }
}

async function getProject(req, res) {
  try {
    const id = assertProjectId(req.params.id);
    const [row] = await db
      .select()
      .from(project)
      .where(and(eq(project.id, id), eq(project.userId, req.auth.userId)))
      .limit(1);
    if (!row) {
      return res.status(404).json({ status: "error", message: "Project not found" });
    }
    const current = await markStale(row);
    const reconciled = current.status === "publishing"
      ? await tryReconcileDeployment(current)
      : current;
    return res.json({ status: "success", data: publicProject(reconciled) });
  } catch (error) {
    if (error.message === "Invalid project ID") {
      return res.status(400).json({ status: "error", message: error.message });
    }
    console.error("Failed to load deployment", { error: error.message });
    return res.status(500).json({ status: "error", message: "Project could not be loaded" });
  }
}

async function deleteProject(req, res) {
  try {
    const id = assertProjectId(req.params.id);
    const [ownedProject] = await db
      .select({
        id: project.id,
        status: project.status,
        distributionId: project.cloudfrontDistributionId,
      })
      .from(project)
      .where(and(eq(project.id, id), eq(project.userId, req.auth.userId)))
      .limit(1);
    if (!ownedProject) {
      return res.status(404).json({ status: "error", message: "Project not found" });
    }
    if (!DELETABLE_STATUSES.has(ownedProject.status)) {
      return res.status(409).json({
        status: "error",
        message: "Wait for the active build to finish before deleting it",
      });
    }
    await deleteProjectFiles(id);
    if (ownedProject.distributionId) {
      await db
        .update(project)
        .set({
          status: "deleting",
          deletionRequestedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(eq(project.id, id), eq(project.userId, req.auth.userId)));
      await disableDistribution(ownedProject.distributionId);
      return res.status(202).json({
        status: "success",
        data: { id, deletionPending: true },
      });
    }
    const [deleted] = await db
      .delete(project)
      .where(and(eq(project.id, id), eq(project.userId, req.auth.userId)))
      .returning({ id: project.id });
    if (!deleted) return res.status(404).json({ status: "error", message: "Project not found" });
    return res.json({ status: "success", data: deleted });
  } catch (error) {
    if (error.message === "Invalid project ID") {
      return res.status(400).json({ status: "error", message: error.message });
    }
    console.error("Failed to delete deployment", { error: error.message });
    return res.status(503).json({ status: "error", message: "Project files could not be deleted. Try again." });
  }
}

async function receiveBuildLog(req, res) {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const status = req.body?.status;
  if (!message || message.length > 10_000) {
    return res.status(400).json({ status: "error", message: "A valid log message is required" });
  }
  if (status && !new Set(["building", "deployed", "failed"]).has(status)) {
    return res.status(400).json({ status: "error", message: "Invalid build status" });
  }

  const [row] = await db
    .select()
    .from(project)
    .where(eq(project.id, req.params.id))
    .limit(1);
  if (!row || row.status === "deleting") {
    return res.status(404).json({ status: "error", message: "Build not found" });
  }

  const update = appendBuildEvent(row, { message, status });
  await db.update(project).set(update).where(eq(project.id, row.id));

  if (status === "deployed") {
    const distribution = await ensureDistribution(row.id);
    await db
      .update(project)
      .set({
        cloudfrontDistributionId: distribution.id,
        cloudfrontDomainName: distribution.domainName,
        deployUrl: `https://${distribution.domainName}`,
        updatedAt: new Date(),
      })
      .where(eq(project.id, row.id));
  }
  return res.status(202).json({ status: "accepted" });
}

async function createUploadUrl(req, res) {
  const filePath = typeof req.body?.path === "string" ? req.body.path : "";
  const contentType =
    typeof req.body?.contentType === "string" ? req.body.contentType : "";
  const size = Number(req.body?.size);
  const segments = filePath.split("/");
  const validPath =
    filePath.length > 0 &&
    filePath.length <= 512 &&
    !filePath.startsWith("/") &&
    !filePath.includes("\\") &&
    segments.every((segment) => segment && segment !== "." && segment !== "..");

  if (
    !validPath ||
    !/^[A-Za-z0-9][A-Za-z0-9!#$&^_.+-]*\/[A-Za-z0-9][A-Za-z0-9!#$&^_.+-]*$/.test(contentType) ||
    !Number.isInteger(size) ||
    size < 0 ||
    size > 25 * 1024 * 1024
  ) {
    return res.status(400).json({ status: "error", message: "Invalid upload request" });
  }

  const [activeProject] = await db
    .select({ id: project.id, status: project.status })
    .from(project)
    .where(eq(project.id, req.params.id))
    .limit(1);
  if (!activeProject || !["queued", "building"].includes(activeProject.status)) {
    return res.status(409).json({
      status: "error",
      message: "This build no longer accepts files",
    });
  }

  const uploadUrl = await createProjectUploadUrl(req.params.id, {
    path: filePath,
    contentType,
    size,
  });
  return res.json({ status: "success", data: { uploadUrl } });
}

async function reconcileDeployment(row) {
  if (row.status === "publishing") {
    const distribution = row.cloudfrontDistributionId
      ? await getDistribution(row.cloudfrontDistributionId)
      : await ensureDistribution(row.id);
    const distributionFields = {
      cloudfrontDistributionId: distribution.id,
      cloudfrontDomainName: distribution.domainName,
      deployUrl: `https://${distribution.domainName}`,
    };

    if (!row.cloudfrontDistributionId) {
      await db
        .update(project)
        .set({ ...distributionFields, updatedAt: new Date() })
        .where(eq(project.id, row.id));
    }

    if (distribution.status === "Deployed" && distribution.enabled) {
      const deployedAt = new Date();
      const logs = appendSystemLog(
        row.logs,
        "Deployment is available on the CloudFront network",
        "deployed"
      );
      await db
        .update(project)
        .set({
          ...distributionFields,
          status: "deployed",
          deployedAt,
          updatedAt: deployedAt,
          logs,
        })
        .where(and(eq(project.id, row.id), eq(project.status, "publishing")));
      return {
        ...row,
        ...distributionFields,
        status: "deployed",
        deployedAt,
        updatedAt: deployedAt,
        logs,
      };
    }

    return { ...row, ...distributionFields };
  }

  if (row.cloudfrontDistributionId) {
    const deleted = await deleteDisabledDistribution(row.cloudfrontDistributionId);
    if (deleted) await db.delete(project).where(eq(project.id, row.id));
  } else {
    await db.delete(project).where(eq(project.id, row.id));
  }
  return row;
}

async function tryReconcileDeployment(row) {
  try {
    return await reconcileDeployment(row);
  } catch (error) {
    console.error("Deployment reconciliation failed", {
      projectId: row.id,
      status: row.status,
      error: error.message,
    });
    return row;
  }
}

async function reconcileDeployments() {
  const rows = await db
    .select()
    .from(project)
    .where(inArray(project.status, ["publishing", "deleting"]))
    .limit(100);

  for (const row of rows) {
    try {
      await reconcileDeployment(row);
    } catch (error) {
      if (error.name === "NoSuchDistribution" && row.status === "deleting") {
        await db.delete(project).where(eq(project.id, row.id));
        continue;
      }
      console.error("Deployment reconciliation failed", {
        projectId: row.id,
        status: row.status,
        error: error.message,
      });
    }
  }

  return { inspected: rows.length };
}

module.exports = {
  createProject,
  createUploadUrl,
  deleteProject,
  getAllProjects,
  getProject,
  healthCheck,
  readinessCheck,
  receiveBuildLog,
  reconcileDeployments,
};
