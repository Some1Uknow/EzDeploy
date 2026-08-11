const {
  GetSecretValueCommand,
  SecretsManagerClient,
} = require("@aws-sdk/client-secrets-manager");

let httpHandler;
let initialized;

async function loadRuntimeSecrets() {
  if (!process.env.RUNTIME_SECRET_ARN) return;
  const client = new SecretsManagerClient({
    region: process.env.AWS_REGION,
  });
  const result = await client.send(
    new GetSecretValueCommand({ SecretId: process.env.RUNTIME_SECRET_ARN })
  );
  const values = JSON.parse(result.SecretString || "{}");
  for (const name of [
    "DATABASE_URL",
    "INTERNAL_API_KEY",
    "BUILD_SIGNING_SECRET",
  ]) {
    if (!values[name]) throw new Error(`${name} is missing from the runtime secret`);
    process.env[name] = values[name];
  }
}

async function initialize() {
  await loadRuntimeSecrets();
  const { validateEnv } = require("./config");
  validateEnv();
}

async function ensureInitialized() {
  if (!initialized) {
    initialized = initialize().catch((error) => {
      initialized = undefined;
      throw error;
    });
  }
  return initialized;
}

exports.handler = async function handler(event, context) {
  await ensureInitialized();

  if (event?.source === "ezdeploy.reconciler") {
    const { reconcileDeployments } = require("./controllers/project");
    return reconcileDeployments();
  }

  if (!httpHandler) {
    const serverlessExpress = require("@codegenie/serverless-express");
    const { createApp } = require("./app");
    httpHandler = serverlessExpress({ app: createApp() });
  }
  return httpHandler(event, context);
};
