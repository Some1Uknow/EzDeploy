const test = require("node:test");
const assert = require("node:assert/strict");
const { parsePublicGitHubUrl } = require("../repository");

test("accepts canonical public GitHub repository URLs", () => {
  assert.deepEqual(parsePublicGitHubUrl("https://github.com/openai/openai-node"), {
    owner: "openai",
    repository: "openai-node",
  });
  assert.deepEqual(parsePublicGitHubUrl("https://github.com/openai/openai-node.git"), {
    owner: "openai",
    repository: "openai-node",
  });
});

test("rejects hosts, paths, credentials, and query strings outside the contract", () => {
  for (const value of [
    "http://github.com/openai/openai-node",
    "https://github.example.com/openai/openai-node",
    "https://github.com/openai/openai-node/tree/main",
    "https://user@github.com/openai/openai-node",
    "https://github.com/openai/openai-node?ref=main",
  ]) {
    assert.throws(() => parsePublicGitHubUrl(value), /Only public GitHub/);
  }
});
