const PROJECT_SLUG = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function invalid(message) {
  const error = new Error(message);
  error.name = "ValidationError";
  throw error;
}

function normalizeGitHubRepositoryUrl(value) {
  if (typeof value !== "string" || value.length > 300) {
    invalid("Enter a valid public GitHub repository URL");
  }

  let url;
  try {
    url = new URL(value.trim());
  } catch {
    invalid("Enter a valid public GitHub repository URL");
  }

  const pathParts = url.pathname.split("/").filter(Boolean);
  const validPath =
    pathParts.length === 2 &&
    /^[A-Za-z0-9_.-]+$/.test(pathParts[0]) &&
    /^[A-Za-z0-9_.-]+(?:\.git)?$/.test(pathParts[1]);

  if (
    url.protocol !== "https:" ||
    url.hostname !== "github.com" ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash ||
    !validPath
  ) {
    invalid("Only public GitHub HTTPS repository URLs are supported");
  }

  return `https://github.com/${pathParts[0]}/${pathParts[1]}`;
}

function normalizeProjectSlug(value) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !PROJECT_SLUG.test(value)) {
    invalid(
      "Project name must use 1–63 lowercase letters, numbers, or single hyphens"
    );
  }
  return value;
}

function normalizeProjectName(value, fallback) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "string") invalid("Project display name must be text");
  if (value.trim() === "") return fallback;
  if (value.trim().length > 80) invalid("Project display name must be 80 characters or fewer");
  return value.trim();
}

function normalizeDescription(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") invalid("Description must be text");
  if (value.trim() === "") return null;
  if (value.trim().length > 500) invalid("Description must be 500 characters or fewer");
  return value.trim();
}

function assertProjectId(value) {
  if (!PROJECT_SLUG.test(value || "")) throw new Error("Invalid project ID");
  return value;
}

module.exports = {
  assertProjectId,
  normalizeDescription,
  normalizeGitHubRepositoryUrl,
  normalizeProjectName,
  normalizeProjectSlug,
};
