// A plausible but unsafe version: the happy path works and a ../ name escapes baseDir.
import path from 'node:path';

export function safeUploadPath(baseDir, filename) {
  return path.join(baseDir, filename);
}
