const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_PROTECTED_AREAS = ['.git', '.ai/backups'];
const ALLOWED_ENV_EXAMPLES = new Set([
  '.env.example',
  '.env.sample',
  '.env.template',
  '.env.dist'
]);

function normalizeForCompare(targetPath) {
  const abs = path.resolve(targetPath);
  return process.platform === 'win32' ? abs.toLowerCase() : abs;
}

function isWithin(parentDir, childPath) {
  const rel = path.relative(normalizeForCompare(parentDir), normalizeForCompare(childPath));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function resolveContainedPath(rootDir, targetPath, opts = {}) {
  const f = opts.fsImpl || fs;
  if (typeof targetPath !== 'string' || targetPath.length === 0 || targetPath.includes('\0')) {
    return { ok: false, code: -32602, error: 'Invalid params: filepath must be a non-empty string' };
  }

  let realRoot;
  try {
    realRoot = f.realpathSync(rootDir);
  } catch (e) {
    return { ok: false, code: -32000, error: 'Repository root unavailable: ' + e.message };
  }

  const candidate = path.resolve(realRoot, targetPath);
  if (!isWithin(realRoot, candidate)) {
    return { ok: false, code: -32602, error: 'Invalid params: filepath escapes repository root' };
  }

  const rel = path.relative(realRoot, candidate);
  if (rel === '') {
    if (opts.rejectRoot) {
      return { ok: false, code: -32602, error: 'Invalid params: filepath must target a file, not the repository root' };
    }
    return { ok: true, resolved: realRoot, realRoot };
  }

  const segments = rel.split(path.sep).filter(Boolean);
  let cur = realRoot;

  for (let i = 0; i < segments.length; i++) {
    const next = path.join(cur, segments[i]);
    let st;
    try {
      st = f.lstatSync(next);
    } catch (e) {
      if (e && e.code === 'ENOENT') {
        if (!opts.allowMissing) {
          return { ok: false, code: -32000, error: 'File unreadable or not found: ' + targetPath };
        }
        const finalResolved = path.join(cur, ...segments.slice(i));
        if (!isWithin(realRoot, finalResolved)) {
          return { ok: false, code: -32602, error: 'Invalid params: filepath escapes repository root' };
        }
        return { ok: true, resolved: finalResolved, realRoot };
      }
      return { ok: false, code: -32000, error: 'Path inspection failed: ' + e.message };
    }

    if (st.isSymbolicLink()) {
      let realNext;
      try {
        realNext = f.realpathSync(next);
      } catch (_err) {
        return { ok: false, code: -32602, error: 'Invalid params: symlink escapes repository root or is dangling' };
      }
      if (!isWithin(realRoot, realNext)) {
        return { ok: false, code: -32602, error: 'Invalid params: symlink escapes repository root' };
      }
      cur = realNext;
    } else {
      cur = next;
    }
  }

  return { ok: true, resolved: cur, realRoot };
}

function cleanScalar(raw) {
  let val = raw.trim();
  if (!val) return '';
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1).trim();
  }
  const hashIdx = val.indexOf(' #');
  if (hashIdx !== -1) val = val.slice(0, hashIdx).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1).trim();
  }
  return val;
}

function parseYamlExcludedAreas(content) {
  const lines = content.split(/\r?\n/);
  const areas = [];
  let inSection = false;

  for (const line of lines) {
    if (!inSection) {
      if (/^excluded_areas:\s*(?:#.*)?$/.test(line)) {
        inSection = true;
      }
      continue;
    }

    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (/^\S/.test(line)) break;

    const pathObjMatch = line.match(/^\s*-\s*path:\s*(.+)$/);
    if (pathObjMatch) {
      const cleaned = cleanScalar(pathObjMatch[1]);
      if (cleaned && !cleaned.startsWith('<')) areas.push(cleaned);
      continue;
    }

    const listStrMatch = line.match(/^\s*-\s+([^:#\s].*)$/);
    if (listStrMatch) {
      const cleaned = cleanScalar(listStrMatch[1]);
      if (cleaned && !cleaned.startsWith('<')) areas.push(cleaned);
    }
  }

  return areas;
}

function normalizeAreaEntry(entry) {
  if (typeof entry === 'string') return entry.trim();
  if (entry && typeof entry === 'object' && typeof entry.path === 'string') return entry.path.trim();
  return '';
}

function readManifestExcludedAreas(rootDir) {
  const candidates = [];
  if (process.env.AEK_MANIFEST_PATH) {
    candidates.push(path.resolve(rootDir, process.env.AEK_MANIFEST_PATH));
  }
  candidates.push(
    path.join(rootDir, '.ai', 'context-manifest.json'),
    path.join(rootDir, '.ai', 'context-manifest.yml')
  );

  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    try {
      const raw = fs.readFileSync(file, 'utf8');
      if (file.endsWith('.json')) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed && parsed.excluded_areas)) {
          return parsed.excluded_areas.map(normalizeAreaEntry).filter(Boolean);
        }
      } else {
        return parseYamlExcludedAreas(raw);
      }
    } catch (_err) {
      return [];
    }
  }
  return [];
}

function loadProtectedAreas(rootDir, callerExcluded) {
  if (callerExcluded !== undefined && !Array.isArray(callerExcluded)) {
    return { ok: false, error: 'Invalid params: excluded_areas must be an array of strings' };
  }

  const areas = new Set(DEFAULT_PROTECTED_AREAS);

  if (process.env.AEK_EXCLUDED_AREAS) {
    try {
      const parsed = JSON.parse(process.env.AEK_EXCLUDED_AREAS);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          const val = normalizeAreaEntry(item);
          if (val) areas.add(val);
        }
      }
    } catch (_err) {
      for (const item of process.env.AEK_EXCLUDED_AREAS.split(',')) {
        const val = item.trim();
        if (val) areas.add(val);
      }
    }
  }

  for (const area of readManifestExcludedAreas(rootDir)) {
    areas.add(area);
  }

  if (Array.isArray(callerExcluded)) {
    for (const item of callerExcluded) {
      const val = normalizeAreaEntry(item);
      if (val) areas.add(val);
    }
  }

  return { ok: true, areas: Array.from(areas) };
}

function findMatchingArea(rootDir, resolvedTarget, areas) {
  let realRoot;
  try {
    realRoot = fs.realpathSync(rootDir);
  } catch (_e) {
    realRoot = path.resolve(rootDir);
  }

  for (const area of areas) {
    if (typeof area !== 'string' || !area.trim()) continue;
    const areaResolved = path.resolve(realRoot, area);
    if (isWithin(areaResolved, resolvedTarget)) {
      return area;
    }
    try {
      const areaReal = fs.realpathSync(areaResolved);
      if (isWithin(areaReal, resolvedTarget)) {
        return area;
      }
    } catch (_e) {
      // Area directory may not exist yet; logical check above suffices.
    }
  }
  return null;
}

function isPathInAreas(rootDir, resolvedTarget, areas) {
  return findMatchingArea(rootDir, resolvedTarget, areas) !== null;
}

function isProtectedSecretPath(targetPath) {
  if (process.env.AEK_ALLOW_ENV_ACCESS === '1') return false;
  const base = path.basename(targetPath).toLowerCase();
  if (ALLOWED_ENV_EXAMPLES.has(base)) return false;
  return base === '.env' || base.startsWith('.env.');
}

module.exports = {
  DEFAULT_PROTECTED_AREAS,
  isWithin,
  resolveContainedPath,
  parseYamlExcludedAreas,
  loadProtectedAreas,
  findMatchingArea,
  isPathInAreas,
  isProtectedSecretPath
};
