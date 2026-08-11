const requiredEnvVars = [
  "DATABASE_URL",
  "ECS_CLUSTER",
  "ECS_TASK",
  "AWS_REGION",
  "AWS_SUBNETS",
  "AWS_SECURITY_GROUPS",
  "S3_BUCKET",
  "S3_REGION",
  "BUILD_SIGNING_SECRET",
  "INTERNAL_API_KEY",
  "CLOUDFRONT_ORIGIN_ACCESS_CONTROL_ID",
  "CLOUDFRONT_CACHE_POLICY_ID",
];

function csv(value) {
  return (value || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 9000),
  INTERNAL_API_KEY: process.env.INTERNAL_API_KEY,
  BUILD_SIGNING_SECRET: process.env.BUILD_SIGNING_SECRET,
  ECS: {
    CLUSTER: process.env.ECS_CLUSTER,
    TASK: process.env.ECS_TASK,
    CONTAINER_NAME: process.env.ECS_CONTAINER_NAME || "builder-image",
  },
  AWS: {
    REGION: process.env.AWS_REGION,
    SUBNETS: csv(process.env.AWS_SUBNETS),
    SECURITY_GROUPS: csv(process.env.AWS_SECURITY_GROUPS),
  },
  S3: {
    BUCKET: process.env.S3_BUCKET,
    REGION: process.env.S3_REGION,
  },
  CLOUDFRONT: {
    ORIGIN_ACCESS_CONTROL_ID:
      process.env.CLOUDFRONT_ORIGIN_ACCESS_CONTROL_ID,
    CACHE_POLICY_ID: process.env.CLOUDFRONT_CACHE_POLICY_ID,
  },
};

function validateEnv() {
  const missing = requiredEnvVars.filter((name) => !process.env[name]?.trim());
  const weakSecrets = [
    "BUILD_SIGNING_SECRET",
    "INTERNAL_API_KEY",
  ].filter((name) => process.env[name] && process.env[name].length < 32);

  if (missing.length || weakSecrets.length) {
    const details = [
      missing.length ? `missing: ${missing.join(", ")}` : "",
      weakSecrets.length
        ? `must be at least 32 characters: ${weakSecrets.join(", ")}`
        : "",
    ]
      .filter(Boolean)
      .join("; ");
    throw new Error(`Invalid environment configuration (${details})`);
  }

  if (!Number.isInteger(config.PORT) || config.PORT < 1 || config.PORT > 65535) {
    throw new Error("PORT must be a valid TCP port");
  }
}
module.exports = { config, validateEnv };
