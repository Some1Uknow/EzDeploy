const { ECSClient } = require("@aws-sdk/client-ecs");
const { config } = require("../config");

// Credentials come from the ECS task role / AWS default credential chain.
// Long-lived AWS keys must never be passed through application environment variables.
module.exports = new ECSClient({ region: config.AWS.REGION });
