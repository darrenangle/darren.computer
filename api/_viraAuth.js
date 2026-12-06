import crypto from "node:crypto";

export const VIRA_COOKIE_NAME = "vira_1618_session";
const SESSION_PAYLOAD = "viracocha-1618-v1";
const COOKIE_MAX_AGE_S = 60 * 60 * 24 * 14; // 14 days

function getPassword() {
  return process.env.VIRA_PASSWORD || "";
}

function getSigningSecret() {
  return process.env.VIRA_COOKIE_SECRET || getPassword();
}

function sha256(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyPassword(candidate) {
  const expected = getPassword();
  if (!expected || !candidate) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

export function createSessionToken() {
  const secret = getSigningSecret();
  if (!secret) return "";
  return crypto.createHmac("sha256", secret).update(SESSION_PAYLOAD).digest("hex");
}

export function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function isRequestAuthenticated(req) {
  const expected = createSessionToken();
  if (!expected) return false;
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[VIRA_COOKIE_NAME];
  if (!token || token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token, "utf8"), Buffer.from(expected, "utf8"));
}

export function buildSetSessionCookie(token, isProd) {
  const parts = [
    `${VIRA_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${COOKIE_MAX_AGE_S}`,
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookie(isProd) {
  const parts = [
    `${VIRA_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

export function sendJson(res, status, body, extraHeaders) {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(payload);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
