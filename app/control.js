// The page and the commands. This computer only; every change needs the key.
import { createHash, timingSafeEqual } from "node:crypto"; import { readFile } from "node:fs/promises"; import http from "node:http"; import { join } from "node:path";
const PAGES = { "/": ["index.html", "text/html"], "/app.js": ["app.js", "text/javascript"], "/dom.js": ["dom.js", "text/javascript"], "/style.css": ["style.css", "text/css"], "/icon.svg": ["icon.svg", "image/svg+xml"] }, sha = (t) => createHash("sha256").update(t).digest();
export function control(rel, key, name) {
  return http.createServer(async (q, r) => {
    const send = (code, body) => { r.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); r.end(JSON.stringify(body)); };
    try {
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(q.headers.host ?? "")) return send(403, { error: "Only for this computer" }); const path = q.url.split("?")[0]; if (q.method === "GET" && PAGES[path]) { const [f, type] = PAGES[path]; r.writeHead(200, { "Content-Type": `${type}; charset=utf-8`, "Content-Security-Policy": "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache" }); return r.end(await readFile(join(import.meta.dirname, "..", "web", f))); }
      if (!timingSafeEqual(sha(String(q.headers["x-key"] ?? "")), sha(key))) return send(401, { error: "The key is wrong" }); if (q.method === "GET" && path === "/state") return send(200, { name, ...rel.view() }); if (q.method !== "POST") return send(404, { error: "Not found" });
      let text = ""; for await (const c of q) { text += c; if (text.length > 5000) return send(413, { error: "Too long" }); } const body = text ? JSON.parse(text) : {}; if (path === "/deploy") return send(200, await rel.deploy(body.note ?? "")); if (path === "/back") { if (body.id !== undefined && !Number.isInteger(body.id)) return send(400, { error: "The number is wrong" }); return send(200, await rel.back(body.id)); } send(404, { error: "Not found" });
    } catch (e) { if (!r.headersSent) send(e instanceof SyntaxError ? 400 : 409, { error: e.message }); }
  });
}
