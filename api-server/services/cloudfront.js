const {
  CloudFrontClient,
  CreateDistributionWithTagsCommand,
  DeleteDistributionCommand,
  GetDistributionCommand,
  GetDistributionConfigCommand,
  ListDistributionsCommand,
  UpdateDistributionCommand,
} = require("@aws-sdk/client-cloudfront");
const { config } = require("../config");
const { createDistributionConfig } = require("../domain/cloudfront-config");

const client = new CloudFrontClient({ region: "us-east-1" });

function commentFor(projectId) {
  return `ezdeploy:${projectId}`;
}

async function findDistribution(projectId) {
  let marker;
  do {
    const page = await client.send(
      new ListDistributionsCommand({ Marker: marker })
    );
    const match = (page.DistributionList?.Items || []).find(
      (item) => item.Comment === commentFor(projectId)
    );
    if (match) return match;
    marker = page.DistributionList?.IsTruncated
      ? page.DistributionList.NextMarker
      : undefined;
  } while (marker);
  return null;
}

async function ensureDistribution(projectId) {
  const existing = await findDistribution(projectId);
  if (existing) {
    return {
      id: existing.Id,
      domainName: existing.DomainName,
      status: existing.Status,
      enabled: existing.Enabled,
    };
  }

  const result = await client.send(
    new CreateDistributionWithTagsCommand({
      DistributionConfigWithTags: {
        DistributionConfig: createDistributionConfig({
          projectId,
          bucket: config.S3.BUCKET,
          region: config.S3.REGION,
          originAccessControlId:
            config.CLOUDFRONT.ORIGIN_ACCESS_CONTROL_ID,
          cachePolicyId: config.CLOUDFRONT.CACHE_POLICY_ID,
        }),
        Tags: {
          Items: [
            { Key: "Application", Value: "EzDeploy" },
            { Key: "ProjectId", Value: projectId },
            { Key: "ManagedBy", Value: "ezdeploy-api" },
          ],
        },
      },
    })
  );
  return {
    id: result.Distribution.Id,
    domainName: result.Distribution.DomainName,
    status: result.Distribution.Status,
    enabled: result.Distribution.DistributionConfig.Enabled,
  };
}

async function getDistribution(id) {
  const result = await client.send(
    new GetDistributionCommand({ Id: id })
  );
  return {
    id: result.Distribution.Id,
    domainName: result.Distribution.DomainName,
    status: result.Distribution.Status,
    enabled: result.Distribution.DistributionConfig.Enabled,
  };
}

async function disableDistribution(id) {
  const result = await client.send(
    new GetDistributionConfigCommand({ Id: id })
  );
  if (!result.DistributionConfig.Enabled) {
    return { enabled: false, etag: result.ETag };
  }
  const updated = await client.send(
    new UpdateDistributionCommand({
      Id: id,
      IfMatch: result.ETag,
      DistributionConfig: { ...result.DistributionConfig, Enabled: false },
    })
  );
  return { enabled: false, etag: updated.ETag };
}

async function deleteDisabledDistribution(id) {
  const state = await getDistribution(id);
  if (state.enabled) {
    await disableDistribution(id);
    return false;
  }
  if (state.status !== "Deployed") return false;

  const configResult = await client.send(
    new GetDistributionConfigCommand({ Id: id })
  );
  await client.send(
    new DeleteDistributionCommand({ Id: id, IfMatch: configResult.ETag })
  );
  return true;
}

module.exports = {
  deleteDisabledDistribution,
  disableDistribution,
  ensureDistribution,
  getDistribution,
};
