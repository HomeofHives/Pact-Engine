const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {
  resolveContainedPath,
  loadProtectedAreas,
  findMatchingArea,
  isProtectedSecretPath
} = require('../lib/containment');

function errorResponse(id, code, message) {
  return { jsonrpc: '2.0', error: { code, message }, id: id !== undefined ? id : null };
}

function writeFileTool(params = {}, ctx = {}) {
  const filepath = params && params.filepath;
  const content = params && params.content;
  const excludedAreas = params && params.excluded_areas;

  if (typeof filepath !== 'string' || filepath.length === 0 || filepath.includes('\0')) {
    return { ok: false, code: -32602, message: 'Invalid params: filepath must be a non-empty string' };
  }
  if (typeof content !== 'string') {
    return { ok: false, code: -32602, message: 'Invalid params: content must be a string' };
  }

  const rootDir = ctx.rootDir ? path.resolve(ctx.rootDir) : process.cwd();
  const protectedRes = loadProtectedAreas(rootDir, excludedAreas);
  if (!protectedRes.ok) {
    return { ok: false, code: -32602, message: protectedRes.error };
  }

  const contained = resolveContainedPath(rootDir, filepath, { allowMissing: true, rejectRoot: true });
  if (!contained.ok) {
    return { ok: false, code: contained.code || -32602, message: contained.error };
  }

  if (isProtectedSecretPath(contained.resolved)) {
    return { ok: false, code: -32602, message: 'Access denied: protected secret file (.env)' };
  }

  const blockedBy = findMatchingArea(contained.realRoot, contained.resolved, protectedRes.areas);
  if (blockedBy) {
    return { ok: false, code: -32602, message: 'Invalid params: filepath blocked by excluded area: ' + blockedBy };
  }

  let backupPath;
  try {
    if (fs.existsSync(contained.resolved)) {
      if (fs.lstatSync(contained.resolved).isDirectory()) {
        return { ok: false, code: -32602, message: 'Invalid params: filepath is a directory' };
      }
      try {
        const backupDir = path.join(contained.realRoot, '.ai', 'backups');
        fs.mkdirSync(backupDir, { recursive: true });
        // Flat-map relative path and add random suffix to avoid 1ms overwrite collisions.
        const flat = path.relative(contained.realRoot, contained.resolved).replace(/[\\/]/g, '_');
        const suffix = `${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
        backupPath = path.join(backupDir, `${flat}_${suffix}.bak`);
        fs.copyFileSync(contained.resolved, backupPath);
      } catch (e) {
        return { ok: false, code: -32001, message: 'Backup failed, write aborted: ' + e.message };
      }
    }

    fs.mkdirSync(path.dirname(contained.resolved), { recursive: true });
    fs.writeFileSync(contained.resolved, content, 'utf8');
    return { ok: true, text: 'File written successfully: ' + filepath, backupPath };
  } catch (e) {
    return { ok: false, code: -32000, message: 'File write failed: ' + e.message };
  }
}

function main() {
  const input = process.argv[2];
  if (!input) {
    console.log(JSON.stringify(errorResponse(null, -32600, 'Missing JSON-RPC request argument')));
    process.exit(0);
  }

  let req;
  try {
    req = JSON.parse(input);
  } catch (_e) {
    console.log(JSON.stringify(errorResponse(null, -32700, 'Parse error: invalid JSON')));
    return;
  }

  const id = req.id !== undefined ? req.id : null;
  if (req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    console.log(JSON.stringify(errorResponse(id, -32600, 'Invalid Request: expected JSON-RPC 2.0 with method')));
    return;
  }

  if (req.method !== 'write_file') {
    console.log(JSON.stringify(errorResponse(id, -32601, 'Method not found: only write_file is supported')));
    return;
  }

  const res = writeFileTool(req.params || {});
  if (!res.ok) {
    console.log(JSON.stringify(errorResponse(id, res.code, res.message)));
    return;
  }
  console.log(JSON.stringify({ jsonrpc: '2.0', result: { content: [{ type: 'text', text: res.text }] }, id }));
}

if (require.main === module) {
  main();
}

module.exports = {
  writeFileTool
};
