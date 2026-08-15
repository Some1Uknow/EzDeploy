const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

test("the recovery reconciler leaves enough idle time for Neon to scale to zero", () => {
  const terraform = fs.readFileSync(
    path.join(__dirname, "../../infra/terraform/api.tf"),
    "utf8"
  );
  const schedule = terraform.match(
    /resource "aws_cloudwatch_event_rule" "reconciler"[\s\S]*?schedule_expression\s*=\s*"rate\((\d+) (minute|minutes|hour|hours)\)"/
  );

  assert.ok(schedule, "the reconciler must have an explicit rate schedule");
  const minutes = schedule[2].startsWith("hour")
    ? Number(schedule[1]) * 60
    : Number(schedule[1]);
  assert.ok(
    minutes >= 30,
    `reconciler runs every ${minutes} minutes and can exhaust Neon's free compute allowance`
  );
});
