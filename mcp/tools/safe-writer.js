const fs = require('fs');
const path = require('path');

function errorResponse(id, code, message) {
  return { jsonrpc: '2.0', error: { code, message }, id: id !== undefined ? id : null };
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
  } catch (e) {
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

  const params = req.params || {};
  const filepath = params.filepath;
  const content = params.content;
  const excludedAreas = params.excluded_areas;
  if (typeof filepath !== 'string' || filepath.length === 0) {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: filepath must be a non-empty string')));
    return;
  }
  if (typeof content !== 'string') {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: content must be a string')));
    return;
  }
  if (excludedAreas !== undefined && !Array.isArray(excludedAreas)) {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: excluded_areas must be an array of strings')));
    return;
  }

  // Contain all writes to the invoking working directory (repository root).
  const root = path.resolve(process.cwd());
  const resolved = path.resolve(root, filepath);
  const contained = resolved === root || resolved.startsWith(root + path.sep);
  if (!contained) {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: filepath escapes repository root')));
    return;
  }
  if (resolved === root) {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: filepath must target a file, not the repository root')));
    return;
  }

  if (Array.isArray(excludedAreas)) {
    for (const area of excludedAreas) {
      if (typeof area !== 'string' || area.length === 0) continue;
      const excludedResolved = path.resolve(root, area);
      if (resolved === excludedResolved || resolved.startsWith(excludedResolved + path.sep)) {
        console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: filepath blocked by excluded area: ' + area)));
        return;
      }
    }
  }

  try {
    if (fs.existsSync(resolved)) {
      try {
        const backupDir = path.join(root, '.ai', 'backups');
        fs.mkdirSync(backupDir, { recursive: true });
        // Flat-map relative path to prevent collisions (e.g., sub_dir_file.js_<ts>.bak).
        const flat = path.relative(root, resolved).replace(/[\\/]/g, '_');
        fs.copyFileSync(resolved, path.join(backupDir, flat + '_' + Date.now() + '.bak'));
      } catch (e) {
        console.log(JSON.stringify(errorResponse(id, -32001, 'Backup failed, write aborted: ' + e.message)));
        return;
      }
    }
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, content, 'utf8');
    console.log(JSON.stringify({ jsonrpc: '2.0', result: 'File written successfully: ' + filepath, id }));
  } catch (e) {
    console.log(JSON.stringify(errorResponse(id, -32000, 'File write failed: ' + e.message)));
  }
}

main();
