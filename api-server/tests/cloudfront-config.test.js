const test = require("node:test");
const assert = require("node:assert/strict");
const { createDistributionConfig } = require("../domain/cloudfront-config");

test("CloudFront exposes only the project's private S3 prefix", () => {
  const config = createDistributionConfig({
    projectId: "field-notes",
    bucket: "ezdeploy-artifacts-123",
    region: "ap-south-1",
    originAccessControlId: "E123",
    cachePolicyId: "cache-123",
  });
  const origin = config.Origins.Items[0];

  assert.equal(origin.OriginPath, "/__outputs/field-notes");
  assert.equal(origin.OriginAccessControlId, "E123");
  assert.equal(origin.S3OriginConfig.OriginAccessIdentity, "");
  assert.equal(config.DefaultCacheBehavior.ViewerProtocolPolicy, "redirect-to-https");
  assert.equal(config.ViewerCertificate, undefined);
});

test("CloudFront supports static root documents and SPA navigation", () => {
  const config = createDistributionConfig({
    projectId: "field-notes",
    bucket: "bucket",
    region: "ap-south-1",
    originAccessControlId: "oac",
    cachePolicyId: "cache",
  });

  assert.equal(config.DefaultRootObject, "index.html");
  assert.deepEqual(
    config.CustomErrorResponses.Items.map((item) => item.ErrorCode),
    [403, 404]
  );
  assert.ok(
    config.CustomErrorResponses.Items.every(
      (item) => item.ResponsePagePath === "/index.html" && item.ResponseCode === "200"
    )
  );
});
