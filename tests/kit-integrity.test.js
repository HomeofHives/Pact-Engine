const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { checkKit } = require('../scripts/check-kit');

const REPO_ROOT = path.resolve(__dirname, '..');

test('repository passes checkKit with zero errors', () => {
  const report = checkKit(REPO_ROOT);
  assert.deepEqual(report.errors, [], 'Kit integrity errors:\n' + report.errors.join('\n'));
});

test('checkKit catches zero-byte files, skill drift, missing frontmatter, and @latest pins', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aek-kit-chk-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  fs.mkdirSync(path.join(tmp, 'skills', 'demo'), { recursive: true });
  fs.mkdirSync(path.join(tmp, '.agents', 'skills', 'demo'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'harnesses'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'plugins', 'demo'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'docs'), { recursive: true });

  fs.writeFileSync(path.join(tmp, 'skills', 'README.md'), '| `demo/` | x | - |\n', 'utf8');
  fs.writeFileSync(path.join(tmp, '.agents', 'skills', 'README.md'), 'DRIFTED\n', 'utf8');
  fs.writeFileSync(path.join(tmp, 'skills', 'demo', 'SKILL.md'), '# Missing Frontmatter\n', 'utf8');
  fs.writeFileSync(path.join(tmp, '.agents', 'skills', 'demo', 'SKILL.md'), '# Different\n', 'utf8');
  fs.writeFileSync(path.join(tmp, 'docs', 'empty.md'), '', 'utf8');
  fs.writeFileSync(path.join(tmp, 'plugins', 'registry.md'), '- **demo**: demo\n', 'utf8');
  fs.writeFileSync(path.join(tmp, 'plugins', 'demo', 'plugin.json'), '{"id":"demo"}', 'utf8');

  const cfg = {
    mcpServers: {
      'pact-governance': { command: 'node', args: ['mcp/server.js'] },
      demo: { command: 'npx', args: ['-y', 'demo@latest'] }
    }
  };
  fs.writeFileSync(path.join(tmp, 'harnesses', 'mcp_servers.json'), JSON.stringify(cfg), 'utf8');
  fs.writeFileSync(path.join(tmp, '.agents', 'mcp_config.json'), '{}', 'utf8');

  const report = checkKit(tmp);
  assert.ok(report.errors.some((e) => /zero-byte/i.test(e)));
  assert.ok(report.errors.some((e) => /frontmatter/i.test(e)));
  assert.ok(report.errors.some((e) => /out of sync/i.test(e)));
  assert.ok(report.errors.some((e) => /@latest/i.test(e)));
});
