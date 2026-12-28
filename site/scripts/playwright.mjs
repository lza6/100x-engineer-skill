// 取 Playwright：优先 site 自己的 devDependency；装不到时退回到 ~/.100x（100x CLI 的安装位置）。
import path from "node:path";
import { createRequire } from "node:module";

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
