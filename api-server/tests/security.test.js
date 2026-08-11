const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createGatewayAuth,
  signScopedToken,
  verifyScopedToken,
} = require("../middleware/security");
const {
  normalizeGitHubRepositoryUrl,
  normalizeProjectSlug,
} = require("../lib/validation");

function responseRecorder() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("gateway auth rejects missing credentials and ignores body userId", () => {
  const middleware = createGatewayAuth("a-secret-long-enough-for-tests");
  const req = { get: () => undefined, body: { userId: "attacker" } };
  const res = responseRecorder();
  let called = false;

  middleware(req, res, () => {
    called = true;
  });

  assert.equal(res.statusCode, 401);
  assert.equal(called, false);
  assert.equal(req.auth, undefined);
});

test("gateway auth derives the user only from trusted headers", () => {
  const secret = "a-secret-long-enough-for-tests";
  const middleware = createGatewayAuth(secret);
  const headers = {
    "x-ezdeploy-internal-key": secret,
    "x-ezdeploy-user-id": "trusted-user",
  };
  const req = {
    get: (name) => headers[name.toLowerCase()],
    body: { userId: "attacker" },
  };
  const res = responseRecorder();
  let called = false;

  middleware(req, res, () => {
    called = true;
  });

  assert.equal(called, true);
  assert.deepEqual(req.auth, { userId: "trusted-user" });
});

test("scoped tokens cannot be reused for a different project", () => {
  const secret = "build-signing-secret-long-enough";
  const token = signScopedToken(
    { subject: "project-one", scope: "build:logs" },
    secret,
    { now: 1_000, ttlSeconds: 60 }
  );

  assert.equal(
    verifyScopedToken(token, secret, {
      subject: "project-one",
      scope: "build:logs",
      now: 1_030,
    }).subject,
    "project-one"
  );
  assert.throws(() =>
    verifyScopedToken(token, secret, {
      subject: "project-two",
      scope: "build:logs",
      now: 1_030,
    })
  );
  assert.throws(() =>
    verifyScopedToken(token, secret, {
      subject: "project-one",
      scope: "build:logs",
      now: 1_061,
    })
  );
});

test("repository validation accepts canonical public GitHub HTTPS URLs only", () => {
  assert.equal(
    normalizeGitHubRepositoryUrl(" https://github.com/OpenAI/example.git "),
    "https://github.com/OpenAI/example.git"
  );
  assert.throws(() => normalizeGitHubRepositoryUrl("http://github.com/a/b"));
  assert.throws(() => normalizeGitHubRepositoryUrl("https://gitlab.com/a/b.git"));
  assert.throws(() => normalizeGitHubRepositoryUrl("https://github.com/a/b/extra"));
  assert.throws(() => normalizeGitHubRepositoryUrl("https://github.com/a/b.git?x=1"));
});

test("project slugs are canonical and safe for hostnames", () => {
  assert.equal(normalizeProjectSlug("my-static-site"), "my-static-site");
  assert.equal(normalizeProjectSlug(undefined), undefined);
  assert.throws(() => normalizeProjectSlug("Admin"));
  assert.throws(() => normalizeProjectSlug("-starts-wrong"));
  assert.throws(() => normalizeProjectSlug("a".repeat(64)));
});
