const crypto = require("node:crypto");
const express = require("express");
const routes = require("./routes");

function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use((req, res, next) => {
    req.id = crypto.randomUUID();
    res.set({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      "Cache-Control": "no-store",
      "X-Request-Id": req.id,
    });
    next();
  });
  app.use(express.json({ limit: "32kb" }));
  app.use(routes);
  app.use((_req, res) => {
    res.status(404).json({ status: "error", message: "Route not found" });
  });
  app.use((error, req, res, _next) => {
    console.error("Unhandled request error", {
      requestId: req.id,
      error: error.message,
    });
    const status =
      error.status ||
      (error.type === "entity.too.large"
        ? 413
        : error.type === "entity.parse.failed"
          ? 400
          : 500);
    res.status(status).json({
      status: "error",
      message:
        status === 413
          ? "Request body is too large"
          : status === 400
            ? "Request body is invalid"
            : "Request failed",
    });
  });
  return app;
}

module.exports = { createApp };
