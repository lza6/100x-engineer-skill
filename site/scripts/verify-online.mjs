// 线上验证：抓 GitHub Pages 上的真实页面，确认状态码、标题、canonical/hreflang、sitemap/robots。
// 用法：node scripts/verify-online.mjs [baseUrl]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ORIGIN = process.argv[2] ?? "https://lza6.github.io/100x-engineer-skill";

// 期望的路由数从构建期 manifest 推出来：4 个入口 + 每个文档 slug 中英各一条。
const manifestFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "generated", "manifest.json");
if (!fs.existsSync(manifestFile)) {
  console.error("verify-online: no src/generated/manifest.json — run `npm run build` first");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
const EXPECTED_ROUTES = 4 + 2 * manifest.groups.reduce((n, group) => n + group.items.length, 0);

const checks = [];
const check = (name, ok, detail = "") => {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const get = async (path) => {
  const res = await fetch(`${ORIGIN}${path}`, { redirect: "manual" });
  const text = res.status === 200 ? await res.text() : "";
  return { status: res.status, text };
};

const pages = [
  { path: "/", lang: "zh-CN", h1: "一句话进去", title: "100x 工程技能" },
  { path: "/en/", lang: "en", h1: "One line in.", title: "100x Engineer Skill" },
  { path: "/docs/", lang: "zh-CN", h1: "文档", title: "文档" },
  { path: "/en/docs/", lang: "en", h1: "Documentation", title: "Documentation" },
  { path: "/docs/install/", lang: "zh-CN", h1: "完整安装", title: "完整安装" },
  { path: "/en/docs/install/", lang: "en", h1: "Install, in full", title: "Install, in full" },
  {
    path: "/docs/examples/fix-receipt/",
    lang: "zh-CN",
    h1: "一次修复的真实回执",
    title: "一次修复的真实回执",
  },
  {
    path: "/en/docs/examples/fix-receipt/",
    lang: "en",
    h1: "A real receipt from a fix",
    title: "A real receipt from a fix",
  },
];

for (const page of pages) {
  const { status, text } = await get(page.path);
  check(`${page.path} 200`, status === 200, `status ${status}`);
  if (status !== 200) continue;
  check(`${page.path} html lang`, text.includes(`<html lang="${page.lang}"`));
  check(`${page.path} title`, text.includes(page.title));
  check(`${page.path} h1`, text.includes(page.h1));
  check(`${page.path} canonical`, text.includes(`<link rel="canonical" href="https://lza6.github.io/100x-engineer-skill${page.path}"`));
  check(`${page.path} hreflang x3`, (text.match(/rel="alternate" hreflang=/g) ?? []).length === 3);
}

const robots = await get("/robots.txt");
check("robots.txt 200", robots.status === 200);
check("robots.txt sitemap", robots.text.includes(`Sitemap: ${ORIGIN}/sitemap-index.xml`), robots.text.trim().split("\n")[0]);

const smIndex = await get("/sitemap-index.xml");
check("sitemap-index 200", smIndex.status === 200, `status ${smIndex.status}`);
const sm = await get("/sitemap-0.xml");
check("sitemap-0 200", sm.status === 200, `status ${sm.status}`);
const locs = (sm.text.match(/<loc>/g) ?? []).length;
check(`sitemap-0 ${EXPECTED_ROUTES} locs`, locs === EXPECTED_ROUTES, String(locs));
const alternates = (sm.text.match(/xhtml:link rel="alternate"/g) ?? []).length;
check(`sitemap-0 ${EXPECTED_ROUTES * 2} alternates`, alternates === EXPECTED_ROUTES * 2, String(alternates));

const og = await get("/img/brand/social-preview.png");
check("og image 200", og.status === 200);

const shot = await fetch(`${ORIGIN}/img/readme/pictures/shot-boneworks.jpg`, { method: "HEAD" });
check("built-with screenshot 200", shot.status === 200, `status ${shot.status}`);

const design = await get("/docs/design/");
check(
  "design task list rendered as text (no unlabeled <input>)",
  design.status === 200 && !design.text.includes("<input") && design.text.includes("☑"),
);
const designEn = await get("/en/docs/design/");
check(
  "en design task list rendered as text (no unlabeled <input>)",
  designEn.status === 200 && !designEn.text.includes("<input") && designEn.text.includes("☑"),
);

const missing = await get("/definitely-not-a-page/");
check("unknown path 404", missing.status === 404, `status ${missing.status}`);

const failed = checks.filter((c) => !c.ok);
console.log(JSON.stringify({ total: checks.length, passed: checks.length - failed.length, failed: failed.map((f) => f.name) }, null, 2));
process.exit(failed.length ? 1 : 0);
