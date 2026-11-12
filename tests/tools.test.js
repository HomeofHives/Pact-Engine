const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { readFileTool } = require('../mcp/tools/safe-reader');
const { writeFileTool } = require('../mcp/tools/safe-writer');

function makeRepo() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'aek-tools-'));
}

test('readFileTool rejects traversal, directories, and .env secrets while allowing .env.example', (t) => {
  const root = makeRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  fs.mkdirSync(path.join(root, 'dir'), { recursive: true });
  fs.writeFileSync(path.join(root, '.env'), 'SECRET=123', 'utf8');
  fs.writeFileSync(path.join(root, '.env.example'), 'SECRET=', 'utf8');

  const esc = readFileTool({ filepath: '../outside.txt' }, { rootDir: root });
  assert.equal(esc.ok, false);

  const dirRes = readFileTool({ filepath: 'dir' }, { rootDir: root });
  assert.equal(dirRes.ok, false);

  const envRes = readFileTool({ filepath: '.env' }, { rootDir: root });
  assert.equal(envRes.ok, false);
  assert.match(envRes.message, /protected|secret|\.env/i);

  const exRes = readFileTool({ filepath: '.env.example' }, { rootDir: root });
  assert.equal(exRes.ok, true);
  assert.equal(exRes.text, 'SECRET=');
});

test('readFileTool slices line ranges and caps oversized files', (t) => {
  const root = makeRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  fs.writeFileSync(path.join(root, 'lines.txt'), 'L1\nL2\nL3\nL4\nL5', 'utf8');
  const sliced = readFileTool({ filepath: 'lines.txt', start_line: 2, end_line: 4 }, { rootDir: root });
  assert.equal(sliced.ok, true);
  assert.equal(sliced.text, 'L2\nL3\nL4');
  assert.equal(sliced.total_lines, 5);
  assert.equal(sliced.truncated, false);

  const badRange = readFileTool({ filepath: 'lines.txt', start_line: 4, end_line: 2 }, { rootDir: root });
  assert.equal(badRange.ok, false);

  const big = 'A'.repeat(200);
  fs.writeFileSync(path.join(root, 'big.txt'), big, 'utf8');
  const capped = readFileTool({ filepath: 'big.txt', max_bytes: 50 }, { rootDir: root });
  assert.equal(capped.ok, true);
  assert.equal(capped.truncated, true);
  assert.ok(Buffer.byteLength(capped.text, 'utf8') <= 50);
});

test('readFileTool rejects binary files containing null bytes', (t) => {
  const root = makeRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  fs.writeFileSync(path.join(root, 'bin.dat'), Buffer.from([0x41, 0x00, 0x42]));
  const res = readFileTool({ filepath: 'bin.dat' }, { rootDir: root });
  assert.equal(res.ok, false);
  assert.match(res.message, /binary/i);
});

test('writeFileTool enforces server-side protected paths even when excluded_areas omitted', (t) => {
  const root = makeRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const gitWrite = writeFileTool({ filepath: '.git/hooks/pre-commit', content: 'echo pwn' }, { rootDir: root });
  assert.equal(gitWrite.ok, false);

  const envWrite = writeFileTool({ filepath: '.env', content: 'KEY=1' }, { rootDir: root });
  assert.equal(envWrite.ok, false);

  const backupWrite = writeFileTool({ filepath: '.ai/backups/x.bak', content: 'x' }, { rootDir: root });
  assert.equal(backupWrite.ok, false);
});

test('writeFileTool handles >100KB payloads and creates distinct backups on rapid writes', (t) => {
  const root = makeRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const bigContent = 'x'.repeat(110 * 1024);
  const w1 = writeFileTool({ filepath: 'src/large.txt', content: bigContent }, { rootDir: root });
  assert.equal(w1.ok, true);
  assert.equal(fs.readFileSync(path.join(root, 'src/large.txt'), 'utf8').length, 110 * 1024);

  const w2 = writeFileTool({ filepath: 'src/large.txt', content: 'v2' }, { rootDir: root });
  const w3 = writeFileTool({ filepath: 'src/large.txt', content: 'v3' }, { rootDir: root });
  assert.equal(w2.ok, true);
  assert.equal(w3.ok, true);

  const backups = fs.readdirSync(path.join(root, '.ai', 'backups'));
  assert.equal(backups.length, 2);
  assert.notEqual(backups[0], backups[1]);
});
