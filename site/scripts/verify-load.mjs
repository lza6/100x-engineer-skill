// 本地静态压测：对构建产物起一个静态服务，用固定并发打核心路由，报告 QPS 与 P50/P95/P99。
// 只打 127.0.0.1，不触碰任何线上环境。用法：node scripts/verify-load.mjs
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, "..");
const DIST = path.join(SITE, "dist");
const BASE = "/100x-engineer-skill";
const CONCURRENCY = 20;
const DURATION_MS = 5000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  if (!pathname.startsWith(BASE)) {
    res.writeHead(404);
    res.end();
    return;
  }
  let rel = pathname.slice(BASE.length).replace(/^\/+/, "");
  if (rel === "" || rel.endsWith("/")) rel += "index.html";
  const file = path.join(DIST, rel);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;

const paths = [
  `${BASE}/`,
  `${BASE}/en/`,
  `${BASE}/docs/`,
  `${BASE}/docs/install/`,
  `${BASE}/docs/verification/`,
  `${BASE}/img/brand/mask.png`,
];

const agent = new http.Agent({ keepAlive: true, maxSockets: CONCURRENCY });
const latencies = [];
let errors = 0;
let requests = 0;

function hit(pathname) {
  return new Promise((resolve) => {
    const started = performance.now();
    const req = http.get(
      { host: "127.0.0.1", port, path: pathname, agent },
      (res) => {
        res.resume();
        res.on("end", () => {
          latencies.push(performance.now() - started);
          requests += 1;
          if (res.statusCode !== 200) errors += 1;
          resolve();
        });
      },
    );
    req.on("error", () => {
      errors += 1;
      requests += 1;
      resolve();
    });
  });
}

const deadline = performance.now() + DURATION_MS;

async function worker(id) {
  let index = id;
  while (performance.now() < deadline) {
    await hit(paths[index % paths.length]);
    index += 1;
  }
}

const startedAt = performance.now();
await Promise.all(Array.from({ length: CONCURRENCY }, (_, id) => worker(id)));
const elapsed = (performance.now() - startedAt) / 1000;

latencies.sort((a, b) => a - b);
const pct = (p) => latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * p))] ?? 0;

const p95 = pct(0.95);
const ok = errors === 0 && p95 <= 100;

const report = {
  concurrency: CONCURRENCY,
  durationSeconds: Number(elapsed.toFixed(2)),
  requests,
  errors,
  qps: Math.round(requests / elapsed),
  p50ms: Number(pct(0.5).toFixed(2)),
  p95ms: Number(p95.toFixed(2)),
  p99ms: Number(pct(0.99).toFixed(2)),
  maxMs: Number((latencies[latencies.length - 1] ?? 0).toFixed(2)),
  gate: "errors == 0 && p95 <= 100ms",
  ok,
};

console.log(JSON.stringify(report, null, 2));
server.close();
agent.destroy();
process.exit(ok ? 0 : 1);
