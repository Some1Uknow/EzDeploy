const MAX_STORED_LOGS = 2_000;

function parseLogs(value) {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendBuildEvent(row, payload, now = new Date()) {
  const entry = {
    timestamp: now.toISOString(),
    message: payload.message,
    ...(payload.status ? { status: payload.status } : {}),
  };
  let status = row.status;
  if (payload.status === "failed") status = "failed";
  else if (payload.status === "deployed") status = "publishing";
  else if (payload.status === "building" || row.status === "queued") {
    status = "building";
  }

  return {
    logs: JSON.stringify(
      parseLogs(row.logs).concat(entry).slice(-MAX_STORED_LOGS)
    ),
    status,
    updatedAt: now,
  };
}

function appendSystemLog(value, message, status, now = new Date()) {
  const entry = {
    timestamp: now.toISOString(),
    message,
    ...(status ? { status } : {}),
  };
  return JSON.stringify(parseLogs(value).concat(entry).slice(-MAX_STORED_LOGS));
}

module.exports = { appendBuildEvent, appendSystemLog, parseLogs };
