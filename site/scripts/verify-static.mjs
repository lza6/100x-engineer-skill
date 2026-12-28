// 对构建产物做静态断言：路由、title/description/canonical/hreflang/OG/JSON-LD、站内链接与锚点。
// 用法：node scripts/verify-static.mjs（先 npm run build）。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, "..");
const DIST = path.join(SITE, "dist");
const manifest = JSON.parse(
  fs.readFileSync(path.join(SITE, "src", "generated", "manifest.json"), "utf8"),
);

const BASE = "/100x-engineer-skill";
const ORIGIN = "https://lza6.github.io";

const failures = [];
const fail = (msg) => failures.push(msg);

const exists = (rel) => fs.existsSync(path.join(DIST, rel));
const read = (rel) => fs.readFileSync(path.join(DIST, rel), "utf8");

if (!exists("index.html")) {
  console.error("verify-static: no dist/index.html — run `npm run build` first");
  process.exit(1);
}

const slugs = manifest.groups.flatMap((group) => group.items.map((item) => item.slug));

const routes = [
  { route: "/", file: "index.html", lang: "zh-CN", alt: "/en/" },
  { route: "/en/", file: "en/index.html", lang: "en", alt: "/" },
  { route: "/docs/", file: "docs/index.html", lang: "zh-CN", alt: "/en/docs/" },
  { route: "/en/docs/", file: "en/docs/index.html", lang: "en", alt: "/docs/" },
  ...slugs.map((slug) => ({
    route: `/docs/${slug}/`,
    file: `docs/${slug}/index.html`,
    lang: "zh-CN",
    alt: `/en/docs/${slug}/`,
  })),
  ...slugs.map((slug) => ({
    route: `/en/docs/${slug}/`,
    file: `en/docs/${slug}/index.html`,
    lang: "en",
    alt: `/docs/${slug}/`,
  })),
];

const countIndex = fs
  .readdirSync(DIST, { recursive: true })
  .filter((name) => String(name).endsWith("index.html"));
if (countIndex.length !== routes.length) {
  fail(`expected ${routes.length} index.html files, found ${countIndex.length}`);
}

const titleRe = /<title>([^<]+)<\/title>/;
const descRe = /<meta name="description" content="([^"]*)"/;
const canonicalRe = /<link rel="canonical" href="([^"]+)"/;
const hreflangRe = /<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g;
const h1Re = /<h1[^>]*>([\s\S]*?)<\/h1>/g;
const ogUrlRe = /<meta property="og:url" content="([^"]+)"/;
const ogImageRe = /<meta property="og:image" content="([^"]+)"/;
const jsonLdRe = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;

// 标题层级不跳级（h1→h3）：docs 没有 ## 时的上提逻辑或手写层级错了都会在这里暴露。
const headingJumps = (html) => {
  const headings = [
    ...html
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<style[\s\S]*?<\/style>/g, "")
      .matchAll(/<h([1-6])[ >]/g),
  ].map((m) => Number(m[1]));
  const jumps = [];
  for (let i = 1; i < headings.length; i += 1) {
    if (headings[i] > headings[i - 1] + 1) jumps.push([headings[i - 1], headings[i]]);
  }
  return jumps;
};

for (const { route, file, lang, alt } of routes) {
  if (!exists(file)) {
    fail(`missing page: ${file}`);
    continue;
  }
  const html = read(file);
  const expectedUrl = `${ORIGIN}${BASE}${route}`;
  const altUrl = `${ORIGIN}${BASE}${alt}`;

  const title = html.match(titleRe)?.[1] ?? "";
  if (!title.trim()) fail(`${route}: empty <title>`);
  if (!descRe.test(html)) fail(`${route}: no meta description`);

  const canonical = html.match(canonicalRe)?.[1];
  if (canonical !== expectedUrl) fail(`${route}: canonical ${canonical} != ${expectedUrl}`);

  const alternates = Object.fromEntries(
    [...html.matchAll(hreflangRe)].map((m) => [m[1], m[2]]),
  );
  const zhUrl = lang === "zh-CN" ? expectedUrl : altUrl;
  if (alternates["x-default"] !== zhUrl) fail(`${route}: x-default != zh url`);
  const own = alternates[lang];
  if (own !== expectedUrl) fail(`${route}: hreflang ${lang} != canonical`);
  const other = alternates[lang === "zh-CN" ? "en" : "zh-CN"];
  if (other !== altUrl) fail(`${route}: hreflang pair ${other} != ${altUrl}`);

  const h1s = [...html.matchAll(h1Re)];
  if (h1s.length !== 1) fail(`${route}: expected 1 <h1>, found ${h1s.length}`);

  const [jump] = headingJumps(html);
  if (jump) fail(`${route}: heading jumps h${jump[0]} -> h${jump[1]}`);

  if (!html.includes(`<html lang="${lang}"`)) fail(`${route}: html lang != ${lang}`);
  if (!html.includes('property="og:title"')) fail(`${route}: no og:title`);
  if (html.match(ogUrlRe)?.[1] !== expectedUrl) fail(`${route}: og:url != canonical`);

  const ogImage = html.match(ogImageRe)?.[1] ?? "";
  if (!ogImage.startsWith(`${ORIGIN}${BASE}/`)) fail(`${route}: og:image not absolute under base`);
  const ogImageFile = ogImage.slice(`${ORIGIN}${BASE}/`.length);
  if (!exists(ogImageFile)) fail(`${route}: og:image file missing: ${ogImageFile}`);

  const ld = [...html.matchAll(jsonLdRe)];
  if (ld.length === 0) fail(`${route}: no JSON-LD`);
  for (const block of ld) {
    try {
      JSON.parse(block[1]);
    } catch {
      fail(`${route}: JSON-LD is not valid JSON`);
    }
  }
}

// 404 页
if (!exists("404.html")) fail("missing 404.html");
else {
  const html = read("404.html");
  if (!html.includes('name="robots" content="noindex"')) fail("404: no noindex");
  if (!/<h1>/.test(html)) fail("404: no <h1>");
  const [jump] = headingJumps(html);
  if (jump) fail(`404: heading jumps h${jump[0]} -> h${jump[1]}`);
}

// robots.txt
if (!exists("robots.txt")) fail("missing robots.txt");
else {
  const robots = read("robots.txt");
  if (!robots.includes(`Sitemap: ${ORIGIN}${BASE}/sitemap-index.xml`)) {
    fail("robots.txt: sitemap line missing or wrong");
  }
}

// sitemap
if (!exists("sitemap-index.xml")) fail("missing sitemap-index.xml");
if (!exists("sitemap-0.xml")) fail("missing sitemap-0.xml");
else {
  const sitemap = read("sitemap-0.xml");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (locs.length !== routes.length) {
    fail(`sitemap: ${locs.length} locs, expected ${routes.length}`);
  }
  for (const { route } of routes) {
    const expected = `${ORIGIN}${BASE}${route}`;
    if (!locs.includes(expected)) fail(`sitemap: missing ${expected}`);
  }
  const alternates = [...sitemap.matchAll(/xhtml:link rel="alternate"/g)].length;
  if (alternates !== routes.length * 2) {
    fail(`sitemap: ${alternates} alternates, expected ${routes.length * 2}`);
  }
}

// 站内链接与资源
const allHtml = [path.join(DIST, "404.html"), ...routes.map((r) => path.join(DIST, r.file))];
const anchorMisses = [];
let internalLinks = 0;

const targetFile = (pathname) => {
  const rel = pathname.slice(BASE.length).replace(/^\/+/, "");
  if (rel === "" || rel.endsWith("/")) return `${rel}index.html`;
  return rel;
};

for (const file of allHtml) {
  const html = fs.readFileSync(file, "utf8");
  for (const match of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
    const raw = match[1];
    if (/^(?:https?:|mailto:|tel:|#|data:)/.test(raw)) continue;
    const candidates = raw
      .split(",")
      .map((part) => part.trim().split(/\s+/)[0])
      .filter(Boolean);
    for (const candidate of candidates) {
      if (!candidate.startsWith(BASE)) {
        fail(`link without base (relative or root) on ${path.relative(DIST, file)}: ${candidate}`);
        continue;
      }
      internalLinks += 1;
      const [pathname, hash] = candidate.split("#");
      const target = targetFile(pathname);
      if (!exists(target)) {
        fail(`broken internal link on ${path.relative(DIST, file)}: ${candidate}`);
        continue;
      }
      if (hash) {
        const targetHtml = read(target);
        const needle = `id="${decodeURIComponent(hash)}"`;
        const needleRaw = `id="${hash}"`;
        if (!targetHtml.includes(needle) && !targetHtml.includes(needleRaw)) {
          anchorMisses.push(`${path.relative(DIST, file)} -> ${candidate}`);
        }
      }
    }
  }
}

if (anchorMisses.length) {
  fail(`anchors missing: ${anchorMisses.length} (first: ${anchorMisses[0]})`);
}

const report = {
  routes: routes.length,
  htmlFiles: allHtml.length,
  internalLinks,
  anchorMisses: anchorMisses.slice(0, 20),
  anchorMissCount: anchorMisses.length,
  failures,
  ok: failures.length === 0,
};

console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);
