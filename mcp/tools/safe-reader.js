const fs = require('node:fs');
const path = require('node:path');
const { resolveContainedPath, isProtectedSecretPath } = require('../lib/containment');

const DEFAULT_MAX_BYTES = 65536;
const MAX_LINE_SCAN_BYTES = 10 * 1024 * 1024;

function errorResponse(id, code, message) {
  return { jsonrpc: '2.0', error: { code, message }, id: id !== undefined ? id : null };
}

function isPositiveInt(val) {
  return Number.isInteger(val) && val >= 1;
}

function truncateUtf8ToBytes(str, maxBytes) {
  const buf = Buffer.from(str, 'utf8');
  if (buf.length <= maxBytes) return { text: str, truncated: false };
  let slice = buf.subarray(0, maxBytes).toString('utf8');
  if (slice.endsWith('\uFFFD')) {
    slice = slice.slice(0, -1);
  }
  return { text: slice, truncated: true };
}

function readFileTool(params = {}, ctx = {}) {
  const filepath = params && params.filepath;
  if (typeof filepath !== 'string' || filepath.length === 0 || filepath.includes('\0')) {
    return { ok: false, code: -32602, message: 'Invalid params: filepath must be a non-empty string' };
  }

  const startLine = params.start_line;
  const endLine = params.end_line;
  const maxBytes = params.max_bytes === undefined ? DEFAULT_MAX_BYTES : params.max_bytes;

  if (startLine !== undefined && !isPositiveInt(startLine)) {
    return { ok: false, code: -32602, message: 'Invalid params: start_line must be a positive integer' };
  }
  if (endLine !== undefined && !isPositiveInt(endLine)) {
    return { ok: false, code: -32602, message: 'Invalid params: end_line must be a positive integer' };
  }
  if (startLine !== undefined && endLine !== undefined && endLine < startLine) {
    return { ok: false, code: -32602, message: 'Invalid params: end_line must be >= start_line' };
  }
  if (!isPositiveInt(maxBytes)) {
    return { ok: false, code: -32602, message: 'Invalid params: max_bytes must be a positive integer' };
  }

  const rootDir = ctx.rootDir ? path.resolve(ctx.rootDir) : process.cwd();
  const contained = resolveContainedPath(rootDir, filepath, { allowMissing: false, rejectRoot: true });
  if (!contained.ok) {
    return { ok: false, code: contained.code || -32602, message: contained.error };
  }

  if (isProtectedSecretPath(contained.resolved)) {
    return { ok: false, code: -32602, message: 'Access denied: protected secret file (.env)' };
  }

  let stat;
  try {
    stat = fs.statSync(contained.resolved);
  } catch (_e) {
    return { ok: false, code: -32000, message: 'File unreadable or not found: ' + filepath };
  }

  if (!stat.isFile()) {
    return { ok: false, code: -32602, message: 'Invalid params: filepath is not a file' };
  }

  try {
    const hasLineFilter = startLine !== undefined || endLine !== undefined;
    if (!hasLineFilter) {
      const toRead = Math.min(stat.size, maxBytes);
      const buf = Buffer.alloc(toRead);
      const fd = fs.openSync(contained.resolved, 'r');
      let bytesRead = 0;
      try {
        if (toRead > 0) {
          bytesRead = fs.readSync(fd, buf, 0, toRead, 0);
        }
      } finally {
        fs.closeSync(fd);
      }

      const slice = buf.subarray(0, bytesRead);
      const probe = slice.subarray(0, Math.min(slice.length, 8192));
      if (probe.includes(0)) {
        return { ok: false, code: -32602, message: 'Refused to read binary file: ' + filepath };
      }

      let rawText = slice.toString('utf8');
      const truncated = stat.size > maxBytes;
      if (truncated && rawText.endsWith('\uFFFD')) {
        rawText = rawText.slice(0, -1);
      }
      return { ok: true, text: rawText, truncated };
    }

    if (stat.size > MAX_LINE_SCAN_BYTES) {
      return {
        ok: false,
        code: -32602,
        message: 'File exceeds 10MB line-scan limit; use max_bytes without line range'
      };
    }

    const buf = fs.readFileSync(contained.resolved);
    if (buf.subarray(0, Math.min(buf.length, 8192)).includes(0)) {
      return { ok: false, code: -32602, message: 'Refused to read binary file: ' + filepath };
    }

    const full = buf.toString('utf8');
    const lines = full.split(/\r?\n/);
    if (full.endsWith('\n')) lines.pop();

    const from = startLine ? startLine - 1 : 0;
    const to = endLine ? endLine : lines.length;
    const slicedText = lines.slice(from, to).join('\n');
    const capped = truncateUtf8ToBytes(slicedText, maxBytes);

    return {
      ok: true,
      text: capped.text,
      truncated: capped.truncated,
      total_lines: lines.length
    };
  } catch (e) {
    return { ok: false, code: -32000, message: 'File unreadable: ' + e.message };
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

  if (req.method !== 'read_file') {
    console.log(JSON.stringify(errorResponse(id, -32601, 'Method not found: only read_file is supported')));
    return;
  }

  const res = readFileTool(req.params || {});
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
  DEFAULT_MAX_BYTES,
  readFileTool
};
