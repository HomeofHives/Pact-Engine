const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_IGNORED_DIRS = new Set([
  '.git',
  '.codegraph',
  '.ai',
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.venv',
  '__pycache__',
  'target'
]);

/**
 * Convert a filesystem path to forward-slash POSIX representation.
 * @param {string} p
 * @returns {string}
 */
function toPosix(p) {
  return p.replace(/\\/g, '/');
}

/**
 * Normalize line endings to LF for cross-OS text comparisons.
 * @param {string} text
 * @returns {string}
 */
function normalizeText(text) {
  return text.replace(/\r\n/g, '\n');
}

/**
 * Recursively copy directory contents, replacing any stale files at destination.
 * @param {string} srcDir
 * @param {string} dstDir
 */
function copyDirClean(srcDir, dstDir) {
  if (fs.existsSync(dstDir)) {
    fs.rmSync(dstDir, { recursive: true, force: true });
  }
  fs.mkdirSync(dstDir, { recursive: true });

  const entries = fs.readdirSync(srcDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirClean(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

/**
 * Deterministically list relative POSIX file paths below rootDir, skipping ignored directories.
 * @param {string} dir
 * @param {string} rootDir
 * @param {Set<string>} [ignoredDirs]
 * @param {string[]} [out]
 * @returns {string[]}
 */
function walkFiles(dir, rootDir, ignoredDirs = DEFAULT_IGNORED_DIRS, out = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (ignoredDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, rootDir, ignoredDirs, out);
    } else {
      out.push(toPosix(path.relative(rootDir, full)));
    }
  }
  return out;
}

/**
 * Parse JSON file safely, returning null when absent or invalid.
 * @param {string} filePath
 * @returns {any | null}
 */
function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (_e) {
    return null;
  }
}

module.exports = {
  DEFAULT_IGNORED_DIRS,
  toPosix,
  normalizeText,
  copyDirClean,
  walkFiles,
  readJsonSafe
};
