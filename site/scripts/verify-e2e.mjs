// 真实浏览器 E2E：启动本地静态服务，用 Playwright 走一遍中英双语关键路径、
// 3D 挂载与 reduced-motion 降级、移动端溢出、深色主题、键盘焦点与 axe 无障碍。
// 用法：node scripts/verify-e2e.mjs（先 npm run build）。
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, "..");
const DIST = path.join(SITE, "dist");
const SHOTS = path.resolve(SITE, "..", "evidence", "screenshots");
const BASE = "/100x-engineer-skill";

fs.mkdirSync(SHOTS, { recursive: true });

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

function startServer() {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
    if (!pathname.startsWith(BASE)) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("not under base");
      return;
    }
    let rel = pathname.slice(BASE.length).replace(/^\/+/, "");
    if (rel === "" || rel.endsWith("/")) rel += "index.html";
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { "content-type": TYPES[".html"] });
      res.end(fs.readFileSync(path.join(DIST, "404.html")));
      return;
    }
    res.writeHead(200, {
      "content-type": TYPES[path.extname(file)] || "application/octet-stream",
    });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

const checks = [];
const check = (name, ok, detail = "") => {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const { server, port } = await startServer();
const origin = `http://127.0.0.1:${port}`;
const base = `${origin}${BASE}`;

const requireFrom100x = createRequire(
  path.join(process.env.USERPROFILE || process.env.HOME, ".100x", "package.json"),
);
const { chromium } = requireFrom100x("playwright");

let browser;
try {
  browser = await chromium.launch();

  // —— 桌面：中文首页 → 文档索引 → 文档页 → 语言切换 ——
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));

  const resp = await page.goto(`${base}/`, { waitUntil: "networkidle" });
  check("zh home status 200", resp.status() === 200, `got ${resp.status()}`);
  check("zh home title", (await page.title()).includes("100x 工程技能"));
  check("zh home html lang", (await page.getAttribute("html", "lang")) === "zh-CN");
  check("zh home h1", (await page.locator("h1").first().innerText()).includes("一句话进去"));
  const canon = await page.getAttribute('link[rel="canonical"]', "href");
  check("zh home canonical", canon === "https://lza6.github.io/100x-engineer-skill/", canon);
  check("zh home hreflang x3", (await page.locator('link[rel="alternate"][hreflang]').count()) === 3);

  let heroCanvas = false;
  try {
    await page.waitForSelector(".scene--hero canvas", { timeout: 20000 });
    heroCanvas = await page.evaluate(() => {
      const c = document.querySelector(".scene--hero canvas");
      if (!c) return false;
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      return Boolean(gl) && c.width > 0 && c.height > 0;
    });
  } catch {
    heroCanvas = false;
  }
  check("hero 3D canvas mounts with WebGL", heroCanvas);
  await page.screenshot({ path: path.join(SHOTS, "home-zh.png") });

  await page.locator(".cards").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const cardState = await page.$$eval(".cards .card", (els) =>
    els.map((el) => ({
      opacity: Number.parseFloat(getComputedStyle(el).opacity),
      style: el.getAttribute("style") ?? "",
    })),
  );
  check(
    "feature cards hydrated by motion and visible after scroll",
    cardState.length === 3 &&
      cardState.every((c) => c.opacity > 0.9 && /opacity/.test(c.style)),
    JSON.stringify(cardState),
  );

  const perf = await page.evaluate(() => {
    const res = performance.getEntriesByType("resource").filter((r) =>
      r.name.includes("/_astro/"),
    );
    const sum = (list) => list.reduce((n, r) => n + (r.encodedBodySize || 0), 0);
    return {
      jsFiles: res.filter((r) => r.name.endsWith(".js")).length,
      jsBytes: sum(res.filter((r) => r.name.endsWith(".js"))),
      cssBytes: sum(res.filter((r) => r.name.endsWith(".css"))),
    };
  });
  console.log("perf:", JSON.stringify(perf));

  await page.click('header nav a[href$="/docs/"]');
  await page.waitForURL(/\/docs\/$/);
  await page.waitForSelector("h1");
  check("docs index h1", (await page.locator("h1").first().innerText()).trim() === "文档");
  check(
    "docs index lists 19 docs",
    (await page.locator(".doc-card-list a").count()) === 19,
    String(await page.locator(".doc-card-list a").count()),
  );
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SHOTS, "docs-index.png") });

  await page.click('a[href="/100x-engineer-skill/docs/install/"]');
  await page.waitForURL(/\/docs\/install\/$/);
  check("doc page h1", (await page.locator("h1").first().innerText()).trim() === "完整安装");
  check("doc page prose has headings", (await page.locator(".prose h2, .prose h3").count()) > 0);
  check("doc page has code blocks", (await page.locator(".prose pre").count()) > 0);
  check("doc page TOC links", (await page.locator(".toc a").count()) > 0);
  check(
    "sidebar marks current page",
    (await page.locator('.sidebar a[aria-current="page"]').innerText()).trim() === "完整安装",
  );
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, "doc-install-zh.png") });

  await page.click(".lang-switch");
  await page.waitForURL(/\/en\/docs\/install\/$/);
  check(
    "language switch to en doc",
    (await page.getAttribute("html", "lang")) === "en" &&
      (await page.locator("h1").first().innerText()).trim() === "Install, in full",
  );

  check("no console errors (before 404)", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));

  const r404 = await page.goto(`${base}/does-not-exist/`);
  check("404 status", r404.status() === 404, `got ${r404.status()}`);
  check("404 body", (await page.content()).includes("页面不存在"));
  consoleErrors.length = 0;

  const rHome = await page.goto(`${base}/`, { waitUntil: "networkidle" });
  check("return home 200", rHome.status() === 200);

  await page.keyboard.press("Tab");
  const firstFocus = await page.evaluate(() => ({
    cls: document.activeElement?.className ?? "",
    text: (document.activeElement?.textContent ?? "").trim(),
  }));
  check("first Tab focuses skip link", firstFocus.cls.includes("skip-link"), firstFocus.text);

  check("no console errors (home)", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));

  // axe 无障碍（首页 + 文档页）
  const axePath = path.join(SITE, "node_modules", "axe-core", "axe.min.js");
  const runAxe = async (target, label) => {
    await page.goto(target, { waitUntil: "networkidle" });
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(async () => {
      const res = await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      });
      return res.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
        help: v.help,
      }));
    });
    check(`axe ${label}: no violations (wcag2a/2aa/21a/21aa)`, result.length === 0, JSON.stringify(result));
    if (result.length) console.log(`axe ${label} all:`, JSON.stringify(result));
    return result;
  };
  await runAxe(`${base}/`, "home");
  await runAxe(`${base}/docs/install/`, "doc");
  await runAxe(`${base}/en/`, "home-en");
  await ctx.close();

  // —— reduced motion：不挂 WebGL，卡片直接可见 ——
  const rctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  const rpage = await rctx.newPage();
  await rpage.goto(`${base}/`, { waitUntil: "networkidle" });
  await rpage.waitForTimeout(1200);
  const rmTop = await rpage.evaluate(() => ({
    canvases: document.querySelectorAll(".scene canvas").length,
    fallback: document.querySelectorAll(".scene[data-fallback]").length,
  }));
  check(
    "reduced-motion: hero fallback, no canvas",
    rmTop.canvases === 0 && rmTop.fallback >= 1,
    JSON.stringify(rmTop),
  );
  await rpage.locator(".cards").scrollIntoViewIfNeeded();
  await rpage.waitForTimeout(900);
  const rmCards = await rpage.$$eval(".cards .card", (els) =>
    els.map((el) => Number.parseFloat(getComputedStyle(el).opacity)),
  );
  check(
    "reduced-motion: cards visible",
    rmCards.length === 3 && rmCards.every((o) => o > 0.9),
    JSON.stringify(rmCards),
  );
  await rpage.locator(".pipeline-scene").scrollIntoViewIfNeeded();
  await rpage.waitForTimeout(800);
  const rmBottom = await rpage.evaluate(() => ({
    canvases: document.querySelectorAll(".scene canvas").length,
    fallback: document.querySelectorAll(".scene[data-fallback]").length,
  }));
  check(
    "reduced-motion: pipeline fallback, no canvas",
    rmBottom.canvases === 0 && rmBottom.fallback >= 2,
    JSON.stringify(rmBottom),
  );
  await rctx.close();

  // —— 移动端 390px：无横向溢出 ——
  const mctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    deviceScaleFactor: 2,
  });
  const mpage = await mctx.newPage();
  await mpage.goto(`${base}/`, { waitUntil: "networkidle" });
  const homeOverflow = await mpage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  check("mobile home no horizontal overflow", !homeOverflow);
  const mobilePad = await mpage.evaluate(() => ({
    hero: Number.parseFloat(getComputedStyle(document.querySelector(".hero-inner")).paddingLeft),
    section: Number.parseFloat(getComputedStyle(document.querySelector(".section")).paddingLeft),
    headerH: document.querySelector(".header-row").getBoundingClientRect().height,
  }));
  check(
    "mobile side padding present",
    mobilePad.hero >= 16 && mobilePad.section >= 16 && mobilePad.headerH <= 64,
    JSON.stringify(mobilePad),
  );
  await mpage.screenshot({ path: path.join(SHOTS, "home-mobile.png") });
  await mpage.goto(`${base}/docs/install/`, { waitUntil: "networkidle" });
  const docOverflow = await mpage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  check("mobile doc no horizontal overflow", !docOverflow);
  await mpage.screenshot({ path: path.join(SHOTS, "doc-mobile.png") });
  await mctx.close();

  // —— 深色主题（prefers-color-scheme: dark） ——
  const dctx = await browser.newContext({ colorScheme: "dark", viewport: { width: 1280, height: 900 } });
  const dpage = await dctx.newPage();
  await dpage.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  const bg = await dpage.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check("dark scheme background", bg === "rgb(11, 18, 32)", bg);
  await dpage.screenshot({ path: path.join(SHOTS, "home-zh-dark.png") });
  await dctx.close();
} finally {
  await browser?.close();
  server.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(
  JSON.stringify(
    { total: checks.length, passed: checks.length - failed.length, failed: failed.map((f) => f.name) },
    null,
    2,
  ),
);
process.exit(failed.length ? 1 : 0);
