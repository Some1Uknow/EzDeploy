const crypto = require("node:crypto");

function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    crypto.timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function createGatewayAuth(internalKey) {
  if (!internalKey) throw new Error("INTERNAL_API_KEY is required");

  return function gatewayAuth(req, res, next) {
    const suppliedKey = req.get("x-ezdeploy-internal-key");
    const userId = req.get("x-ezdeploy-user-id");

    if (!safeEqual(suppliedKey, internalKey) || !userId || userId.length > 128) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required",
      });
    }

    req.auth = { userId };
    return next();
  };
}

function encode(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function signatureFor(payload, secret) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

function signScopedToken(claims, secret, options = {}) {
  if (!secret) throw new Error("A signing secret is required");
  if (!claims?.subject || !claims?.scope) {
    throw new Error("Token subject and scope are required");
  }

  const now = options.now ?? Math.floor(Date.now() / 1000);
  const ttlSeconds = options.ttlSeconds ?? 60 * 60;
  const payload = encode({
    subject: claims.subject,
    scope: claims.scope,
    issuedAt: now,
    expiresAt: now + ttlSeconds,
  });

  return `${payload}.${signatureFor(payload, secret)}`;
}

function verifyScopedToken(token, secret, expected = {}) {
  if (!token || !secret) throw new Error("Invalid token");
  const [payload, suppliedSignature, extra] = token.split(".");
  if (!payload || !suppliedSignature || extra) throw new Error("Invalid token");

  const expectedSignature = signatureFor(payload, secret);
  if (!safeEqual(suppliedSignature, expectedSignature)) {
    throw new Error("Invalid token");
  }

  let claims;
  try {
    claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    throw new Error("Invalid token");
  }

  const now = expected.now ?? Math.floor(Date.now() / 1000);
  if (
    typeof claims.expiresAt !== "number" ||
    claims.expiresAt <= now ||
    (expected.subject && claims.subject !== expected.subject) ||
    (expected.scope && claims.scope !== expected.scope)
  ) {
    throw new Error("Invalid token");
  }

  return claims;
}

function createBuildAuth(signingSecret) {
  return function buildAuth(req, res, next) {
    const authorization = req.get("authorization") || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice("Bearer ".length)
      : "";

    try {
      req.build = verifyScopedToken(token, signingSecret, {
        subject: req.params.id,
        scope: "build:logs",
      });
      return next();
    } catch {
      return res.status(401).json({
        status: "error",
        message: "Invalid or expired build credential",
      });
    }
  };
}

module.exports = {
  createBuildAuth,
  createGatewayAuth,
  safeEqual,
  signScopedToken,
  verifyScopedToken,
};
