import path from 'node:path';

export function safeUploadPath(baseDir, filename) {
  if (typeof filename !== 'string' || filename.trim() === '') throw new Error('empty filename');
  if (path.isAbsolute(filename)) throw new Error('absolute filename');
  const base = path.resolve(baseDir);
  const target = path.resolve(base, filename);
  const rel = path.relative(base, target);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('filename escapes baseDir');
  return target;
}
