import test from "node:test";
import assert from "node:assert/strict";
import { classifyRepositoryManifest } from "./repository-compatibility.ts";

test("classifies Vite and Create React App repositories as ready", () => {
  assert.equal(
    classifyRepositoryManifest({ scripts: { build: "vite build" }, devDependencies: { vite: "latest" } }).status,
    "compatible"
  );
  assert.equal(
    classifyRepositoryManifest({ scripts: { build: "react-scripts build" }, dependencies: { "react-scripts": "latest" } }).outputDirectory,
    "build"
  );
});

test("requires static export for a standard Next.js repository", () => {
  const compatibility = classifyRepositoryManifest({
    scripts: { build: "next build" },
    dependencies: { next: "latest" },
  });
  assert.equal(compatibility.status, "configuration-required");
  assert.equal(compatibility.label, "Static export required");
});

test("accepts Next.js only when static export is visible", () => {
  const compatibility = classifyRepositoryManifest(
    { scripts: { build: "next build" }, dependencies: { next: "latest" } },
    "export default { output: 'export' }"
  );
  assert.equal(compatibility.status, "compatible");
  assert.equal(compatibility.outputDirectory, "out");
});

test("blocks missing build scripts and ambiguous monorepos", () => {
  assert.equal(classifyRepositoryManifest({ dependencies: { react: "latest" } }).status, "unsupported");
  assert.equal(
    classifyRepositoryManifest({ scripts: { build: "turbo build" }, workspaces: ["apps/*"] }).status,
    "configuration-required"
  );
});
