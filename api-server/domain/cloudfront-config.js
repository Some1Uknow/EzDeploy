function createDistributionConfig({
  projectId,
  bucket,
  region,
  originAccessControlId,
  cachePolicyId,
}) {
  const originId = `ezdeploy-s3-${projectId}`;
  return {
    CallerReference: `ezdeploy-${projectId}`,
    Comment: `ezdeploy:${projectId}`,
    Enabled: true,
    DefaultRootObject: "index.html",
    Origins: {
      Quantity: 1,
      Items: [
        {
          Id: originId,
          DomainName: `${bucket}.s3.${region}.amazonaws.com`,
          OriginPath: `/__outputs/${projectId}`,
          OriginAccessControlId: originAccessControlId,
          S3OriginConfig: { OriginAccessIdentity: "" },
        },
      ],
    },
    DefaultCacheBehavior: {
      TargetOriginId: originId,
      ViewerProtocolPolicy: "redirect-to-https",
      AllowedMethods: {
        Quantity: 2,
        Items: ["GET", "HEAD"],
        CachedMethods: { Quantity: 2, Items: ["GET", "HEAD"] },
      },
      Compress: true,
      CachePolicyId: cachePolicyId,
      TrustedSigners: { Enabled: false, Quantity: 0 },
      TrustedKeyGroups: { Enabled: false, Quantity: 0 },
    },
    CustomErrorResponses: {
      Quantity: 2,
      Items: [403, 404].map((errorCode) => ({
        ErrorCode: errorCode,
        ResponseCode: "200",
        ResponsePagePath: "/index.html",
        ErrorCachingMinTTL: 0,
      })),
    },
    PriceClass: "PriceClass_200",
    HttpVersion: "http2and3",
    IsIPV6Enabled: true,
  };
}

module.exports = { createDistributionConfig };
