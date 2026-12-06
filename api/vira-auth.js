import {
  buildClearSessionCookie,
  buildSetSessionCookie,
  createSessionToken,
  isRequestAuthenticated,
  readJsonBody,
  sendJson,
  verifyPassword,
} from "./_viraAuth.js";

export default async function handler(req, res) {
  const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  const method = (req.method || "GET").toUpperCase();

  if (method === "GET") {
    const configured = Boolean(process.env.VIRA_PASSWORD);
    sendJson(res, 200, {
      authenticated: isRequestAuthenticated(req),
      configured,
    });
    return;
  }

  if (method === "POST") {
    if (!process.env.VIRA_PASSWORD) {
      sendJson(res, 503, { error: "Service unavailable." });
      return;
    }
    const body = await readJsonBody(req);
    const password = typeof body.password === "string" ? body.password : "";
    if (!verifyPassword(password)) {
      sendJson(res, 401, { authenticated: false, error: "Incorrect password." });
      return;
    }
    const token = createSessionToken();
    sendJson(
      res,
      200,
      { authenticated: true },
      { "Set-Cookie": buildSetSessionCookie(token, isProd) }
    );
    return;
  }

  if (method === "DELETE") {
    sendJson(
      res,
      200,
      { authenticated: false },
      { "Set-Cookie": buildClearSessionCookie(isProd) }
    );
    return;
  }

  sendJson(res, 405, { error: "Method not allowed" });
}
