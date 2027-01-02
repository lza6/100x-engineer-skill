// 取 Playwright：优先 site 自己的 devDependency；装不到时退回到 ~/.100x（100x CLI 的安装位置）。
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolveEngine } from "../../lib/engine.mjs";

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    const requireFrom100x = createRequire(
      path.join(process.env.USERPROFILE || process.env.HOME, ".100x", "package.json"),
    );
    return requireFrom100x("playwright");
  }
}

// 引擎：bloodwright-core 的启动器优先（低内存 flags、系统 Chrome/Edge 发现），Playwright 保底；与 100x CLI 共用 lib/engine.mjs。
// 返回的 chromium.launch(options) 与 Playwright 的同名调用同形。
export async function loadEngine() {
  const engine = await resolveEngine(SITE);
  if (!engine) throw new Error("没有可用的浏览器引擎。先跑 `100x browsers`：它把 Playwright、bloodwright-core 和 Chromium 装进 ~/.100x。");
  return { chromium: { launch: (options = {}) => engine.launch(options) }, kind: engine.kind, version: engine.version };
}
