const {
  DeleteObjectsCommand,
  ListObjectsV2Command,
  S3Client,
  PutObjectCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { config } = require("../config");

const client = new S3Client({ region: config.S3.REGION });

async function deleteProjectFiles(projectId) {
  const prefix = `__outputs/${projectId}/`;
  let continuationToken;
  do {
    const page = await client.send(
      new ListObjectsV2Command({
        Bucket: config.S3.BUCKET,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );
    const objects = (page.Contents || [])
      .map(({ Key }) => Key && { Key })
      .filter(Boolean);
    if (objects.length) {
      await client.send(
        new DeleteObjectsCommand({
          Bucket: config.S3.BUCKET,
          Delete: { Objects: objects, Quiet: true },
        })
      );
    }
    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);
}

async function createProjectUploadUrl(projectId, file) {
  return getSignedUrl(
    client,
    new PutObjectCommand({
      Bucket: config.S3.BUCKET,
      Key: `__outputs/${projectId}/${file.path}`,
      ContentType: file.contentType,
      ContentLength: file.size,
    }),
    { expiresIn: 5 * 60 }
  );
}

module.exports = { createProjectUploadUrl, deleteProjectFiles };
