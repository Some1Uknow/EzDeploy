import assert from "node:assert/strict";
import test from "node:test";
import type { Project, ProjectStatus } from "./api.ts";
import {
  deploymentLogMessage,
  formatElapsed,
  getDeploymentProgress,
} from "./deployment-progress.ts";

function deployment(status: ProjectStatus, messages: string[] = []): Project {
  return {
    id: "site-test",
    name: "test-app",
    repoUrl: "https://github.com/example/test-app.git",
    status,
    createdAt: "2026-08-11T13:00:00.000Z",
    logs: messages.map((message, index) => ({
      timestamp: `2026-08-11T13:00:0${index}.000Z`,
      message,
    })),
  };
}

test("moves through build and upload using real worker events", () => {
  const building = getDeploymentProgress(
    deployment("building", ["Build started", "Repository downloaded"])
  );
  assert.equal(building.stages[1].state, "current");
  assert.equal(building.title, "Building your repository");

  const uploading = getDeploymentProgress(
    deployment("building", ["Build started", "Uploading 3 build files"])
  );
  assert.equal(uploading.stages[1].state, "complete");
  assert.equal(uploading.stages[2].state, "current");
  assert.equal(uploading.title, "Uploading static files");
});

test("explains that publishing waits for the CloudFront network", () => {
  const progress = getDeploymentProgress(
    deployment("publishing", ["Build files uploaded; configuring CloudFront"])
  );
  assert.equal(progress.stages[2].state, "complete");
  assert.equal(progress.stages[3].state, "current");
  assert.match(progress.detail, /edge network/i);
  assert.match(progress.reassurance || "", /several minutes/i);
});

test("marks every phase complete only after deployment", () => {
  const progress = getDeploymentProgress(deployment("deployed"));
  assert.ok(progress.stages.every((stage) => stage.state === "complete"));
});

test("formats a live elapsed duration", () => {
  assert.equal(formatElapsed("2026-08-11T13:00:00.000Z", Date.parse("2026-08-11T13:02:08.000Z")), "2m 08s");
});

test("clarifies the legacy worker completion message", () => {
  assert.equal(
    deploymentLogMessage("Deployment is ready"),
    "Build files uploaded; configuring CloudFront"
  );
});
