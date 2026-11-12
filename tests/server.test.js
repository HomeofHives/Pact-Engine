const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SERVER_PATH = path.resolve(__dirname, '..', 'mcp', 'server.js');

function runServerSession(cwd, messages) {
  const input = messages.map((m) => JSON.stringify(m)).join('\n') + '\n';
  const res = spawnSync(process.execPath, [SERVER_PATH], {
    cwd,
    input,
    encoding: 'utf8'
  });
  assert.equal(res.status, 0, 'Server exited non-zero: ' + res.stderr);
  const lines = res.stdout
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  return lines;
}

test('MCP server suppresses responses for all JSON-RPC notifications and handles tools/list', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'aek-srv-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));

  const responses = runServerSession(cwd, [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 99 } },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' }
  ]);

  assert.equal(responses.length, 2);
  assert.equal(responses[0].id, 1);
  assert.equal(responses[0].result.serverInfo.name, 'pact-governance');
  assert.equal(responses[1].id, 2);

  const readTool = responses[1].result.tools.find((tool) => tool.name === 'read_file');
  assert.ok(readTool.inputSchema.properties.start_line);
  assert.ok(readTool.inputSchema.properties.end_line);
  assert.ok(readTool.inputSchema.properties.max_bytes);
});

test('MCP server handles >100KB writes, line-sliced reads, isError failures, and legacy calls', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'aek-srv-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));

  fs.writeFileSync(path.join(cwd, '.env'), 'TOP=SECRET', 'utf8');
  fs.writeFileSync(path.join(cwd, 'notes.txt'), 'a\nb\nc\nd', 'utf8');

  const bigPayload = 'Z'.repeat(100 * 1024);
  const responses = runServerSession(cwd, [
    {
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'write_file', arguments: { filepath: 'out/big.txt', content: bigPayload } }
    },
    {
      jsonrpc: '2.0',
      id: 11,
      method: 'tools/call',
      params: { name: 'read_file', arguments: { filepath: 'notes.txt', start_line: 2, end_line: 3 } }
    },
    {
      jsonrpc: '2.0',
      id: 12,
      method: 'tools/call',
      params: { name: 'read_file', arguments: { filepath: '.env' } }
    },
    {
      jsonrpc: '2.0',
      id: 13,
      method: 'read_file',
      params: { filepath: 'notes.txt', start_line: 1, end_line: 1 }
    }
  ]);

  assert.equal(responses.length, 4);

  assert.equal(responses[0].id, 10);
  assert.ok(responses[0].result);
  assert.notEqual(responses[0].result.isError, true);
  assert.equal(fs.readFileSync(path.join(cwd, 'out/big.txt'), 'utf8').length, 100 * 1024);

  assert.equal(responses[1].id, 11);
  assert.equal(responses[1].result.content[0].text, 'b\nc');

  assert.equal(responses[2].id, 12);
  assert.equal(responses[2].result.isError, true);
  assert.match(responses[2].result.content[0].text, /protected|secret|\.env/i);

  assert.equal(responses[3].id, 13);
  assert.equal(responses[3].result.content[0].text, 'a');
});
