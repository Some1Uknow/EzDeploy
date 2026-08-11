const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const mime = require("mime-types");
const { downloadPublicGitHubRepository } = require("./repository");

const MAX_BUILD_MS = 15 * 60 * 1000;
const MAX_FILES = 10_000;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_TOTAL_BYTES = 500 * 1024 * 1024;
const REQUIRED_ENV = [
  "PROJECT_ID",
  "GIT_REPOSITORY__URL",
  "BUILD_CALLBACK_URL",
  "BUILD_CALLBACK_TOKEN",
  "BUILD_UPLOAD_URL",
];

const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
if (missing.length) throw new Error(`Missing required environment: ${missing.join(", ")}`);
if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(process.env.PROJECT_ID)) {
  throw new Error("Invalid PROJECT_ID");
}

const projectId = process.env.PROJECT_ID;
const outputDirectory = path.join(__dirname, "output");
const buildDeadline = Date.now() + MAX_BUILD_MS;
let callbackQueue = Promise.resolve();

function report(message, status) {
  const cleanMessage = String(message).trim().slice(0, 10_000);
  if (!cleanMessage) return callbackQueue;
  console.log(cleanMessage);
  callbackQueue = callbackQueue.then(async () => {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        const response = await fetch(process.env.BUILD_CALLBACK_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.BUILD_CALLBACK_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: cleanMessage, ...(status ? { status } : {}) }),
          signal: AbortSignal.timeout(10_000),
        });
        if (response.ok) return;
        throw new Error(`callback returned ${response.status}`);
      } catch (error) {
        if (attempt === 3) {
          console.error(`Could not deliver build status: ${error.message}`);
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, attempt * 500));
      }
    }
  });
  return callbackQueue;
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const remainingMs = buildDeadline - Date.now();
    if (remainingMs <= 0) return reject(new Error("Build exceeded the 15 minute limit"));
    const child = spawn(command, args, {
      cwd: outputDirectory,
      env: { ...process.env, CI: "true" },
      shell: false,
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const timer = setTimeout(() => {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {
        child.kill("SIGTERM");
      }
      reject(new Error("Build exceeded the 15 minute limit"));
    }, remainingMs);

    child.stdout.on("data", (chunk) => report(chunk.toString()));
    child.stderr.on("data", (chunk) => report(chunk.toString()));
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with code ${code}`));
    });
  });
}

function findBuildDirectory() {
  for (const name of ["dist", "build", "out", "public"]) {
    const candidate = path.join(outputDirectory, name);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) return candidate;
  }
  throw new Error("No static build output found (expected dist, build, out, or public)");
}

function collectFiles(root) {
  const files = [];
  let totalBytes = 0;
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        visit(absolutePath);
        continue;
      }
      if (!entry.isFile()) continue;
      const size = fs.statSync(absolutePath).size;
      if (size > MAX_FILE_BYTES) throw new Error(`Build file exceeds 25 MB: ${entry.name}`);
      totalBytes += size;
      files.push(absolutePath);
      if (files.length > MAX_FILES) throw new Error("Build contains more than 10,000 files");
      if (totalBytes > MAX_TOTAL_BYTES) throw new Error("Build output exceeds 500 MB");
    }
  };
  visit(root);
  return files;
}

async function uploadBuild(root) {
  const files = collectFiles(root);
  if (!files.length) throw new Error("Build output is empty");
  await report(`Uploading ${files.length} build files`);

  for (const absolutePath of files) {
    if (Date.now() >= buildDeadline) throw new Error("Build exceeded the 15 minute limit");
    const relativePath = path.relative(root, absolutePath).split(path.sep).join("/");
    const contentType = mime.lookup(absolutePath) || "application/octet-stream";
    const size = fs.statSync(absolutePath).size;
    const signedResponse = await fetch(process.env.BUILD_UPLOAD_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.BUILD_CALLBACK_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path: relativePath, contentType, size }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!signedResponse.ok) {
      throw new Error(`Upload authorization failed for ${relativePath}`);
    }
    const { data } = await signedResponse.json();
    const uploadResponse = await fetch(data.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": contentType, "Content-Length": String(size) },
      body: fs.readFileSync(absolutePath),
      signal: AbortSignal.timeout(60_000),
    });
    if (!uploadResponse.ok) throw new Error(`Upload failed for ${relativePath}`);
  }
}

async function main() {
  try {
    await report("Build started", "building");
    await downloadPublicGitHubRepository(
      process.env.GIT_REPOSITORY__URL,
      outputDirectory,
    );
    await report("Repository downloaded");

    const installArgs = fs.existsSync(path.join(outputDirectory, "package-lock.json"))
      ? ["ci", "--no-audit", "--no-fund"]
      : ["install", "--no-audit", "--no-fund"];
    await run("npm", installArgs);
    await run("npm", ["run", "build"]);
    const buildDirectory = findBuildDirectory();
    await uploadBuild(buildDirectory);
    await report("Build files uploaded; configuring CloudFront", "deployed");
    await callbackQueue;
  } catch (error) {
    await report(error.message || "Build failed", "failed");
    await callbackQueue;
    process.exitCode = 1;
  }
}

main();
