require("dotenv").config();
const express = require("express");
const { GetObjectCommand, S3Client } = require("@aws-sdk/client-s3");

const PORT = Number(process.env.PORT || 8000);
const S3_BUCKET = process.env.S3_BUCKET;
const S3_REGION = process.env.S3_REGION;
const DEPLOY_BASE_DOMAIN = (process.env.DEPLOY_BASE_DOMAIN || "")
  .split(":")[0]
  .toLowerCase();
const PROJECT_ID = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

if (!S3_BUCKET || !S3_REGION || !DEPLOY_BASE_DOMAIN) {
  throw new Error("S3_BUCKET, S3_REGION, and DEPLOY_BASE_DOMAIN are required");
}
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT must be a valid TCP port");
}

const s3 = new S3Client({ region: S3_REGION });
const app = express();
app.disable("x-powered-by");

app.get(["/health", "/uptime"], (_req, res) => {
  res.set("Cache-Control", "no-store").status(200).json({ status: "healthy" });
});

function projectFromHostname(hostname) {
  const suffix = `.${DEPLOY_BASE_DOMAIN}`;
  if (!hostname.toLowerCase().endsWith(suffix)) return null;
  const projectId = hostname.toLowerCase().slice(0, -suffix.length);
  return PROJECT_ID.test(projectId) ? projectId : null;
}

function requestedObjectPath(requestUrl) {
  const rawPath = requestUrl.split("?", 1)[0];
  const decoded = decodeURIComponent(rawPath);
  if (decoded.includes("\0") || decoded.split("/").includes("..")) {
    throw new Error("Invalid path");
  }
  const path = decoded.replace(/^\/+/, "");
  return !path || path.endsWith("/") ? `${path}index.html` : path;
}

async function getObject(projectId, objectPath, range) {
  return s3.send(
    new GetObjectCommand({
      Bucket: S3_BUCKET,
      Key: `__outputs/${projectId}/${objectPath}`,
      ...(range ? { Range: range } : {}),
    })
  );
}

async function serveDeployment(req, res) {
  const projectId = projectFromHostname(req.hostname);
  if (!projectId) return res.status(404).send("Deployment not found");

  let objectPath;
  try {
    objectPath = requestedObjectPath(req.url);
  } catch {
    return res.status(400).send("Invalid path");
  }

  let object;
  try {
    object = await getObject(projectId, objectPath, req.headers.range);
  } catch (error) {
    const missing = error.name === "NoSuchKey" || error.$metadata?.httpStatusCode === 404;
    const canUseSpaFallback = missing && !objectPath.split("/").pop().includes(".");
    if (canUseSpaFallback) {
      try {
        objectPath = "index.html";
        object = await getObject(projectId, objectPath);
      } catch {
        return res.status(404).send("Deployment file not found");
      }
    } else if (missing || error.name === "AccessDenied") {
      return res.status(404).send("Deployment file not found");
    } else {
      console.error("Deployment read failed", { projectId, error: error.message });
      return res.status(502).send("Deployment is temporarily unavailable");
    }
  }

  const isHtml = objectPath.endsWith(".html");
  const isFingerprinted = /[.-][a-f0-9]{8,}\./i.test(objectPath);
  res.status(object.ContentRange ? 206 : 200);
  res.set({
    "Content-Type": object.ContentType || "application/octet-stream",
    "Cache-Control": isHtml
      ? "public, max-age=0, must-revalidate"
      : isFingerprinted
        ? "public, max-age=31536000, immutable"
        : "public, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cross-Origin-Resource-Policy": "same-site",
    ...(object.ContentLength ? { "Content-Length": String(object.ContentLength) } : {}),
    ...(object.ContentRange ? { "Content-Range": object.ContentRange } : {}),
    ...(object.AcceptRanges ? { "Accept-Ranges": object.AcceptRanges } : {}),
    ...(object.ETag ? { ETag: object.ETag } : {}),
  });

  if (req.method === "HEAD") {
    object.Body?.destroy?.();
    return res.end();
  }
  object.Body.on("error", (error) => {
    console.error("Deployment stream failed", { projectId, error: error.message });
    res.destroy(error);
  });
  return object.Body.pipe(res);
}

app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).set("Allow", "GET, HEAD").send("Method not allowed");
  }
  Promise.resolve(serveDeployment(req, res)).catch(next);
});

app.use((error, _req, res, _next) => {
  console.error("Deployment proxy error", { error: error.message });
  if (!res.headersSent) res.status(500).send("Request failed");
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Deployment proxy listening on port ${PORT}`));
}

module.exports = { app, projectFromHostname, requestedObjectPath };
