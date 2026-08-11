const test = require("node:test");
const assert = require("node:assert/strict");
const {
  appendBuildEvent,
  appendSystemLog,
  parseLogs,
} = require("../domain/deployment-state");

test("a completed build enters publishing before it is publicly ready", () => {
  const now = new Date("2026-08-11T12:00:00.000Z");
  const update = appendBuildEvent(
    { status: "building", logs: "[]" },
    { message: "Files uploaded", status: "deployed" },
    now
  );

  assert.equal(update.status, "publishing");
  assert.deepEqual(parseLogs(update.logs), [
    {
      timestamp: now.toISOString(),
      message: "Files uploaded",
      status: "deployed",
    },
  ]);
});

test("a failed build is terminal and records the reported reason", () => {
  const update = appendBuildEvent(
    { status: "building", logs: "[]" },
    { message: "npm run build exited with code 1", status: "failed" }
  );
  assert.equal(update.status, "failed");
  assert.equal(parseLogs(update.logs)[0].message, "npm run build exited with code 1");
});

test("stored logs remain bounded", () => {
  const logs = Array.from({ length: 2_000 }, (_, index) => ({ message: String(index) }));
  const result = parseLogs(appendSystemLog(JSON.stringify(logs), "ready", "deployed"));
  assert.equal(result.length, 2_000);
  assert.equal(result.at(-1).message, "ready");
  assert.equal(result[0].message, "1");
});
