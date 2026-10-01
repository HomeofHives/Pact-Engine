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

  if (req.method !== 'read_file') {
    console.log(JSON.stringify(errorResponse(id, -32601, 'Method not found: only read_file is supported')));
    return;
  }

  const filepath = req.params && req.params.filepath;
  if (typeof filepath !== 'string' || filepath.length === 0) {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: filepath must be a non-empty string')));
    return;
  }

  // Contain all reads to the invoking working directory (repository root).
  const root = path.resolve(process.cwd());
  const resolved = path.resolve(root, filepath);
  const contained = resolved === root || resolved.startsWith(root + path.sep);
  if (!contained) {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: filepath escapes repository root')));
    return;
  }

  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch (e) {
    console.log(JSON.stringify(errorResponse(id, -32000, 'File unreadable or not found: ' + filepath)));
    return;
  }

  if (!stat.isFile()) {
    console.log(JSON.stringify(errorResponse(id, -32602, 'Invalid params: filepath is not a file')));
    return;
  }

  try {
    const contents = fs.readFileSync(resolved, 'utf8');
    console.log(JSON.stringify({ jsonrpc: '2.0', result: contents, id }));
  } catch (e) {
    console.log(JSON.stringify(errorResponse(id, -32000, 'File unreadable: ' + e.message)));
  }
}

main();
