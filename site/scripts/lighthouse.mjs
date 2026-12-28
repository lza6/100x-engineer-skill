// Lighthouse 实测：本地构建产物 x 桌面/移动 x 首页/文档页（性能 / 无障碍 / 最佳实践 / SEO）。
// 用 Playwright 的 chromium 作为 Chrome；只打 127.0.0.1。
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import { loadPlaywright } from "./playwright.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, "..");
const DIST = path.join(SITE, "dist");
const OUT = path.resolve(SITE, "..", "evidence");
const BASE = "/100x-engineer-skill";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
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
const base = `http://127.0.0.1:${server.address().port}${BASE}`;

const { chromium } = await loadPlaywright();
const chromePath = chromium.executablePath();

const chrome = await chromeLauncher.launch({
  chromePath,
  chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

const targets = [
  { name: "home-desktop", url: `${base}/`, formFactor: "desktop" },
  { name: "home-mobile", url: `${base}/`, formFactor: "mobile" },
  { name: "doc-desktop", url: `${base}/docs/install/`, formFactor: "desktop" },
  { name: "doc-mobile", url: `${base}/docs/install/`, formFactor: "mobile" },
];

const summary = {};
for (const target of targets) {
  const options = {
    port: chrome.port,
    output: "json",
    logLevel: "error",
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    formFactor: target.formFactor,
  };
  if (target.formFactor === "desktop") {
    options.screenEmulation = {
      mobile: false,
      width: 1350,
      height: 940,
      deviceScaleFactor: 1,
      disabled: false,
    };
  }
  const result = await lighthouse(target.url, options);
  const lhr = result.lhr;
  const cat = (key) => Math.round((lhr.categories[key]?.score ?? 0) * 100);
  const audit = (key) => {
    const value = lhr.audits[key]?.numericValue;
    return typeof value === "number" ? Math.round(value * 10) / 10 : null;
  };
  summary[target.name] = {
    performance: cat("performance"),
    accessibility: cat("accessibility"),
    "best-practices": cat("best-practices"),
    seo: cat("seo"),
    lcpMs: audit("largest-contentful-paint"),
    cls: audit("cumulative-layout-shift"),
    tbtMs: audit("total-blocking-time"),
    fcpMs: audit("first-contentful-paint"),
  };
  console.log(target.name, JSON.stringify(summary[target.name]));
}

fs.writeFileSync(path.join(OUT, "lighthouse.json"), JSON.stringify(summary, null, 2) + "\n");

let failed = 0;
for (const [name, scores] of Object.entries(summary)) {
  if (scores.accessibility < 95 || scores.seo < 95) {
    failed += 1;
    console.log(`FAIL gate (a11y>=95 && seo>=95): ${name}`, scores.accessibility, scores.seo);
  }
}

console.log(
  JSON.stringify({ gate: "accessibility>=95 && seo>=95", ok: failed === 0, targets: Object.keys(summary) }, null, 2),
);

chrome.kill();
server.close();
process.exit(failed ? 1 : 0);
