import fs from "node:fs";
import { isRequestAuthenticated, sendJson } from "./_viraAuth.js";

const MANIFEST_URL = new URL("./_viraManifest.json", import.meta.url);
let cachedManifest = null;

function getManifest() {
  if (!cachedManifest) {
    cachedManifest = JSON.parse(fs.readFileSync(MANIFEST_URL, "utf8"));
  }
  return cachedManifest;
}

export default function handler(req, res) {
  if ((req.method || "GET").toUpperCase() !== "GET") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }
  if (!isRequestAuthenticated(req)) {
    sendJson(res, 401, { error: "Unauthorized" });
    return;
  }
  try {
    sendJson(res, 200, getManifest());
  } catch {
    sendJson(res, 500, { error: "Unavailable" });
  }
}
