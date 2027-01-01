import fs from 'node:fs';

// The loader-hook half of startup-recorder.mjs. resolve() sees every module the process resolves, including dynamic import().
export async function resolve(specifier, context, nextResolve) {
  const resolved = await nextResolve(specifier, context);
  if (resolved.url.startsWith('file:') && process.env.X100_MODULE_LOG) fs.appendFileSync(process.env.X100_MODULE_LOG, `${resolved.url}\n`);
  return resolved;
}
