// UI 深审：对线上站逐页枚举可交互元素（链接、details/summary），逐个真实点击并断言可观察结果
// （导航 200、hash 到位、details 开合、外链 HTTP 可达）。产出 evidence/ui-deep-review.json 与截图。
// 用法：node scripts/verify-ui-deep.mjs [origin]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPlaywright } from "./playwright.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVIDENCE = path.resolve(HERE, "..", "..", "evidence");
const SHOTS = path.join(EVIDENCE, "screenshots");
const ORIGIN = (process.argv[2] ?? "https://lza6.github.io/100x-engineer-skill").replace(/\/$/, "");
const BASE = "/100x-engineer-skill";

const PAGES = [
  { name: "home-zh", path: "/" },
  { name: "home-en", path: "/en/" },
  { name: "docs-index", path: "/docs/" },
  { name: "doc-install-zh", path: "/docs/install/" },
  { name: "doc-install-en", path: "/en/docs/install/" },
  { name: "doc-receipt-zh", path: "/docs/examples/fix-receipt/" },
  { name: "not-found", path: "/does-not-exist/" },
];

const decodeHash = (h) => {
  try {
    return decodeURIComponent(h);
  } catch {
    return h;
  }
};
const trimSlash = (s) => s.replace(/\/$/, "");

const { chromium } = await loadPlaywright();
let browser;
try {
  browser = await chromium.launch();
} catch {
  // 本机已装的 Playwright 与已下载的浏览器 build 对不上时，用 ms-playwright 里现有的最新 headless shell。
  const root = path.join(process.env.LOCALAPPDATA ?? "", "ms-playwright");
  const exe = fs
    .readdirSync(root)
    .filter((d) => d.startsWith("chromium_headless_shell-"))
    .sort()
    .reverse()
    .map((d) => path.join(root, d, "chrome-headless-shell-win64", "chrome-headless-shell.exe"))
    .find((f) => fs.existsSync(f));
  browser = await chromium.launch(exe ? { executablePath: exe } : {});
}
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();

const report = { generatedAt: new Date().toISOString(), origin: ORIGIN, pages: [], external: [], mobileNav: null, totals: {} };
const externalCache = new Map();

const checkExternal = async (href) => {
  if (externalCache.has(href)) return externalCache.get(href);
  let status;
  try {
    const res = await fetch(href, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (100x-ui-deep-review)" },
      signal: AbortSignal.timeout(20000),
    });
    status = res.status;
  } catch (error) {
    status = "error: " + error.message;
  }
  externalCache.set(href, status);
  return status;
};

for (const p of PAGES) {
  const url = ORIGIN + p.path;
  const resp = await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, `ui-deep-${p.name}.png`) });

  const entry = { name: p.name, path: p.path, status: resp?.status() ?? null, anchors: 0, visible: 0, checked: 0, hashOk: 0, internalOk: 0, external: 0, failed: [] };

  const anchors = await page.evaluate(() =>
    [...document.querySelectorAll("a[href]")].map((a) => ({
      href: a.getAttribute("href"),
      text: (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80),
      visible: a.getClientRects().length > 0,
    })),
  );
  entry.anchors = anchors.length;
  const visible = anchors.filter((a) => a.visible);
  entry.visible = visible.length;
  const uniq = [...new Map(visible.map((a) => [a.href, a])).values()];

  for (const a of uniq) {
    const href = a.href;
    if (!href) continue;
    entry.checked += 1;
    try {
      if (href.startsWith("#")) {
        const r = await page.evaluate((h) => {
          const el = [...document.querySelectorAll("a[href]")].find((x) => x.getAttribute("href") === h);
          if (!el) return { ok: false, why: "anchor missing" };
          el.click();
          return { ok: true, hash: location.hash };
        }, href);
        const ok = r.ok && decodeHash(r.hash) === decodeHash(href);
        if (ok) entry.hashOk += 1;
        else entry.failed.push({ kind: "hash", href, text: a.text, detail: JSON.stringify(r) });
      } else if (href.startsWith(BASE + "/") || href === BASE) {
        const expected = new URL(href, ORIGIN).href;
        await page.evaluate((h) => {
          const el = [...document.querySelectorAll("a[href]")].find((x) => x.getAttribute("href") === h);
          el.click();
        }, href);
        await page.waitForURL((u) => trimSlash(u.href) === trimSlash(expected), { timeout: 20000 }).catch(() => {});
        await page.waitForLoadState("load").catch(() => {});
        const after = page.url();
        // 状态码用一次独立请求取：performance.responseStatus 在 404 页起跳后会报旧页的 404，
        // waitForResponse 对缓存命中的导航又不触发。
        const probe = await context.request.get(expected, { failOnStatusCode: false }).catch(() => null);
        const status = probe ? probe.status() : null;
        const ok = status === 200 && trimSlash(after) === trimSlash(expected);
        if (ok) entry.internalOk += 1;
        else entry.failed.push({ kind: "internal", href, text: a.text, expected, after, status });
        // goBack 的 bfcache 恢复是异步的（resolve 时 document 还是旧页），回原页用一次完整 goto。
        await page.goto(url, { waitUntil: "load" }).catch(() => {});
      } else if (/^https?:/i.test(href)) {
        const status = await checkExternal(href);
        if (status === 200) entry.external += 1;
        else entry.failed.push({ kind: "external", href, text: a.text, status });
      } else {
        entry.failed.push({ kind: "other", href, text: a.text });
      }
    } catch (error) {
      entry.failed.push({ kind: "threw", href, text: a.text, error: error.message });
    }
  }
  report.pages.push(entry);
  console.log(`${p.name}: ${entry.checked} checked, hash ${entry.hashOk}, internal ${entry.internalOk}, external ${entry.external}, failed ${entry.failed.length}`);
}

for (const [href, status] of externalCache) report.external.push({ href, status });

// 移动端（390×844）：线上的文档导航是否可开合；有 details.mobile-nav 就真点开合，没有就如实记录。
try {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(ORIGIN + "/docs/install/", { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOTS, "ui-deep-mobile-doc.png") });
  const before = await page.evaluate(() => {
    const d = document.querySelector("details.mobile-nav");
    const link = d?.querySelector("a");
    const r = link?.getBoundingClientRect();
    const side = document.querySelector(".doc-grid > .sidebar") ?? document.querySelector(".sidebar");
    const sr = side?.getBoundingClientRect();
    return {
      exists: Boolean(d),
      open: d?.open ?? null,
      linkVisible: Boolean(r && r.width > 0 && r.height > 0),
      sidebarVisible: Boolean(sr && sr.width > 0 && sr.height > 0),
      sidebarHeight: sr ? Math.round(sr.height) : null,
      viewportHeight: window.innerHeight,
    };
  });
  if (before.exists) {
    await page.locator("details.mobile-nav > summary").click();
    await page.waitForTimeout(200);
    const opened = await page.evaluate(() => {
      const d = document.querySelector("details.mobile-nav");
      const link = d?.querySelector("a");
      const r = link?.getBoundingClientRect();
      return { open: d?.open ?? null, linkVisible: Boolean(r && r.width > 0 && r.height > 0) };
    });
    await page.screenshot({ path: path.join(SHOTS, "ui-deep-mobile-nav-open.png") });
    await page.locator("details.mobile-nav > summary").click();
    const closed = await page.evaluate(() => document.querySelector("details.mobile-nav")?.open ?? null);
    report.mobileNav = { before, opened, closed };
  } else {
    report.mobileNav = { before, note: "the live page has no details.mobile-nav; the working tree adds it, not deployed yet" };
  }
  console.log("mobileNav", JSON.stringify(report.mobileNav));
} catch (error) {
  report.mobileNav = { error: error.message };
  console.log("mobileNav error", error.message);
}

report.totals = {
  pages: report.pages.length,
  anchors: report.pages.reduce((n, p) => n + p.anchors, 0),
  checked: report.pages.reduce((n, p) => n + p.checked, 0),
  hashOk: report.pages.reduce((n, p) => n + p.hashOk, 0),
  internalOk: report.pages.reduce((n, p) => n + p.internalOk, 0),
  external: report.pages.reduce((n, p) => n + p.external, 0),
  failed: report.pages.reduce((n, p) => n + p.failed.length, 0),
};

fs.mkdirSync(EVIDENCE, { recursive: true });
fs.writeFileSync(path.join(EVIDENCE, "ui-deep-review.json"), JSON.stringify(report, null, 2) + "\n");
console.log("totals", JSON.stringify(report.totals));
await browser.close();
process.exitCode = report.totals.failed || (report.mobileNav?.error ? 1 : 0) ? 1 : 0;
