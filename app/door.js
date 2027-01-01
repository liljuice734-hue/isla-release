// The front door. Visitors always use the same address; behind it, one version or another answers.
import http from "node:http";
const HOP = new Set(["connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "proxy-connection", "te", "trailer", "transfer-encoding", "upgrade"]);
const clean = (h) => { const named = String(h.connection ?? "").toLowerCase().split(",").map((x) => x.trim()); return Object.fromEntries(Object.entries(h).filter(([k]) => !HOP.has(k) && !named.includes(k))); };
export class Door {
  constructor() { this.target = null; this.agent = new http.Agent({ keepAlive: true }); this.server = http.createServer((q, r) => this.pass(q, r)); this.server.requestTimeout = 120_000; }
  // A target is { id, port }. It counts its own visits, so each version is judged by its own answers only.
  set(target) { if (target) Object.assign(target, { visits: 0, errors: 0, busy: target.busy ?? 0 }); this.target = target; }
  pass(q, r) {
    const t = this.target; if (!t) { r.writeHead(503, { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "5" }); return r.end("No version is running yet.\n"); }
    t.visits++; t.busy++; let done = false, bad = false; const end = () => { if (!done) { done = true; t.busy--; } }, fail = () => { if (!bad) { bad = true; t.errors++; } };
    const out = http.request({ host: "127.0.0.1", port: t.port, method: q.method, path: q.url, agent: this.agent, headers: { ...clean(q.headers), ...(q.headers["transfer-encoding"] ? { "transfer-encoding": "chunked" } : {}), "x-forwarded-for": q.socket.remoteAddress ?? "", "x-forwarded-host": q.headers.host ?? "", "x-forwarded-proto": "http" } }, (a) => { if (a.statusCode >= 500) fail(); r.writeHead(a.statusCode, clean(a.headers)); a.pipe(r); a.on("aborted", () => { fail(); r.destroy(); }); });
    out.setTimeout(60_000, () => out.destroy(new Error("No answer")));
    out.on("error", () => { if (r.destroyed) return end(); fail(); if (r.headersSent) r.destroy(); else { r.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" }); r.end("The page could not be reached. Please try again.\n"); } });
    r.on("close", () => { end(); if (!r.writableFinished) out.destroy(); }); q.pipe(out);
  }
  async quiet(t, ms) { const until = Date.now() + ms; while (t.busy > 0 && Date.now() < until) await new Promise((f) => setTimeout(f, 50)); }
  close() { this.agent.destroy(); this.server.closeAllConnections(); return new Promise((f) => this.server.close(f)); }
}
