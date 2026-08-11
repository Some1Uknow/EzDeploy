require("dotenv").config();
const { createServer } = require("node:http");
const { createApp } = require("./app");
const { config, validateEnv } = require("./config");

validateEnv();
const httpServer = createServer(createApp());
httpServer.listen(config.PORT, () => {
  console.log(`EzDeploy API listening on port ${config.PORT}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}; closing connections`);
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
