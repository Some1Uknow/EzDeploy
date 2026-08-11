const fs = require("node:fs");
const { Readable, Transform } = require("node:stream");
const { pipeline } = require("node:stream/promises");
const tar = require("tar");

const MAX_REPOSITORY_KB = 200 * 1024;
const MAX_ARCHIVE_BYTES = 100 * 1024 * 1024;
const MAX_EXTRACTED_BYTES = 500 * 1024 * 1024;
const MAX_EXTRACTED_FILES = 20_000;
const GITHUB_HEADERS = {
  Accept: "application/vnd.github+json",
  "User-Agent": "EzDeploy-Builder",
  "X-GitHub-Api-Version": "2022-11-28",
};

function parsePublicGitHubUrl(repositoryUrl) {
  const match = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?$/.exec(
    repositoryUrl,
  );
  if (!match) throw new Error("Only public GitHub HTTPS repository URLs are supported");
  return { owner: match[1], repository: match[2] };
}

async function fetchRepositoryMetadata(owner, repository) {
  const response = await fetch(`https://api.github.com/repos/${owner}/${repository}`, {
    headers: GITHUB_HEADERS,
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 404) throw new Error("Public GitHub repository was not found");
  if (!response.ok) throw new Error(`GitHub repository lookup returned ${response.status}`);

  const metadata = await response.json();
  if (metadata.private || !metadata.default_branch) {
    throw new Error("Only public GitHub repositories with a default branch are supported");
  }
  if (Number(metadata.size) > MAX_REPOSITORY_KB) {
    throw new Error("Repository exceeds the 200 MB source limit");
  }
  return metadata.default_branch;
}

function archiveSizeLimit() {
  let bytes = 0;
  return new Transform({
    transform(chunk, _encoding, callback) {
      bytes += chunk.length;
      if (bytes > MAX_ARCHIVE_BYTES) {
        callback(new Error("Repository archive exceeds the 100 MB download limit"));
        return;
      }
      callback(null, chunk);
    },
  });
}

function safeExtractor(destination) {
  let extractedBytes = 0;
  let extractedFiles = 0;
  const blockedTypes = new Set([
    "BlockDevice",
    "CharacterDevice",
    "FIFO",
    "Link",
    "SymbolicLink",
  ]);

  return tar.x({
    cwd: destination,
    preservePaths: false,
    strict: true,
    strip: 1,
    filter(_entryPath, entry) {
      if (blockedTypes.has(entry.type)) return false;
      if (entry.type === "File" || entry.type === "OldFile") {
        extractedFiles += 1;
        extractedBytes += Number(entry.size) || 0;
        if (extractedFiles > MAX_EXTRACTED_FILES) {
          throw new Error("Repository contains more than 20,000 files");
        }
        if (extractedBytes > MAX_EXTRACTED_BYTES) {
          throw new Error("Repository exceeds the 500 MB extracted limit");
        }
      }
      return true;
    },
  });
}

async function downloadPublicGitHubRepository(repositoryUrl, destination) {
  const { owner, repository } = parsePublicGitHubUrl(repositoryUrl);
  const defaultBranch = await fetchRepositoryMetadata(owner, repository);
  const archiveUrl =
    `https://codeload.github.com/${encodeURIComponent(owner)}/` +
    `${encodeURIComponent(repository)}/tar.gz/refs/heads/${encodeURIComponent(defaultBranch)}`;
  const response = await fetch(archiveUrl, {
    headers: { "User-Agent": GITHUB_HEADERS["User-Agent"] },
    redirect: "follow",
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok || !response.body) {
    throw new Error(`GitHub repository download returned ${response.status}`);
  }
  const contentLength = Number(response.headers.get("content-length"));
  if (contentLength > MAX_ARCHIVE_BYTES) {
    throw new Error("Repository archive exceeds the 100 MB download limit");
  }

  fs.mkdirSync(destination, { recursive: true });
  await pipeline(
    Readable.fromWeb(response.body),
    archiveSizeLimit(),
    safeExtractor(destination),
  );
}

module.exports = { downloadPublicGitHubRepository, parsePublicGitHubUrl };
