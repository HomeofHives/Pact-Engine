const { spawnSync } = require('child_process');
const path = require('path');

function handleLine(line) {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch (e) {
    console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32700, message: 'Parse error: invalid JSON' }, id: null }));
    return;
  }
  const id = req.id !== undefined ? req.id : null;
  if (req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32600, message: 'Invalid Request: expected JSON-RPC 2.0 with method' }, id }));
    return;
  }
  if (req.method === 'read_file') {
    const toolPath = path.join(__dirname, 'tools', 'safe-reader.js');
    const res = spawnSync(process.execPath, [toolPath, line], { encoding: 'utf8' });
    if (res.stdout && res.stdout.trim()) {
      console.log(res.stdout.trim());
    } else if (res.error) {
      console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Tool execution failed: ' + res.error.message }, id }));
    } else {
      console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Tool produced no output' }, id }));
    }
    return;
  }
  if (req.method === 'write_file') {
    const toolPath = path.join(__dirname, 'tools', 'safe-writer.js');
    const res = spawnSync(process.execPath, [toolPath, line], { encoding: 'utf8' });
    if (res.stdout && res.stdout.trim()) {
      console.log(res.stdout.trim());
    } else if (res.error) {
      console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Tool execution failed: ' + res.error.message }, id }));
    } else {
      console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Tool produced no output' }, id }));
    }
    return;
  }
  console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32601, message: 'Method not found: ' + req.method }, id }));
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  const lines = buffer.split(/\r?\n/);
  buffer = lines.pop();
  for (const line of lines) handleLine(line);
});
process.stdin.on('end', () => {
  if (buffer.trim()) handleLine(buffer);
});
process.stdin.resume();
