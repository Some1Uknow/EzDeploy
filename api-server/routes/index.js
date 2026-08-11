const express = require("express");
const {
  createProject,
  createUploadUrl,
  deleteProject,
  getAllProjects,
  getProject,
  healthCheck,
  readinessCheck,
  receiveBuildLog,
} = require("../controllers/project");
const { config } = require("../config");
const { createRateLimit } = require("../middleware/rate-limit");
const { createBuildAuth, createGatewayAuth } = require("../middleware/security");

const router = express.Router();
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
const gatewayAuth = createGatewayAuth(config.INTERNAL_API_KEY);
const buildAuth = createBuildAuth(config.BUILD_SIGNING_SECRET);
const reads = createRateLimit({ limit: 120, windowMs: 60_000 });
const writes = createRateLimit({ limit: 10, windowMs: 60_000 });
const buildLogs = createRateLimit({ limit: 600, windowMs: 60_000 });
const uploadUrls = createRateLimit({ limit: 1_200, windowMs: 60_000 });

router.get("/health", healthCheck);
router.get("/ready", readinessCheck);
router.post("/internal/builds/:id/logs", buildAuth, buildLogs, asyncHandler(receiveBuildLog));
router.post("/internal/builds/:id/upload-url", buildAuth, uploadUrls, asyncHandler(createUploadUrl));

router.use("/projects", gatewayAuth);
router.get("/projects", reads, asyncHandler(getAllProjects));
router.post("/projects", writes, asyncHandler(createProject));
router.get("/projects/:id", reads, asyncHandler(getProject));
router.delete("/projects/:id", writes, asyncHandler(deleteProject));

module.exports = router;
