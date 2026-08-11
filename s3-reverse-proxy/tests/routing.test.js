const test = require("node:test");
const assert = require("node:assert/strict");

process.env.S3_BUCKET = "test-bucket";
process.env.S3_REGION = "ap-southeast-2";
process.env.DEPLOY_BASE_DOMAIN = "deploy.example.com";

const { projectFromHostname, requestedObjectPath } = require("../index");

test("hostname routing accepts one safe project label on the configured domain", () => {
  assert.equal(projectFromHostname("notes.deploy.example.com"), "notes");
  assert.equal(projectFromHostname("NOTES.deploy.example.com"), "notes");
  assert.equal(projectFromHostname("deploy.example.com"), null);
  assert.equal(projectFromHostname("notes.other.example.com"), null);
  assert.equal(projectFromHostname("bad_name.deploy.example.com"), null);
});

test("object routing resolves directories and rejects traversal", () => {
  assert.equal(requestedObjectPath("/"), "index.html");
  assert.equal(requestedObjectPath("/docs/"), "docs/index.html");
  assert.equal(requestedObjectPath("/assets/app.js?v=1"), "assets/app.js");
  assert.throws(() => requestedObjectPath("/%2e%2e/secret"));
  assert.throws(() => requestedObjectPath("/safe/%00file"));
});
