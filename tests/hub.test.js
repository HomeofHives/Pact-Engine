const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { serializeCodexMcpToml } = require('../lib/cli/toml');
const { resolveEnabledServers, verifyPlugins, managePlugin } = require('../lib/cli/plugin');
const { listSkills, validateSkills, loadSkillPayload } = require('../lib/cli/skill');
const { syncHarness } = require('../lib/cli/sync');

function makeTemp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function seedHubRepo(root) {
  fs.mkdirSync(path.join(root, 'skills', 'repo-audit'), { recursive: true });
  fs.mkdirSync(path.join(root, 'plugins', 'pact-governance'), { recursive: true });
  fs.mkdirSync(path.join(root, 'plugins', 'alpha'), { recursive: true });
  fs.mkdirSync(path.join(root, 'plugins', 'beta'), { recursive: true });
  fs.mkdirSync(path.join(root, 'harnesses'), { recursive: true });

  fs.writeFileSync(path.join(root, 'skills', 'README.md'), '| `repo-audit/` |\n');
  fs.writeFileSync(
    path.join(root, 'skills', 'repo-audit', 'SKILL.md'),
    [
      '---',
      'name: repo-audit',
      'description: Audit repo',
      '---',
      '# Skill: Repo Audit',
      '## Trigger',
      '- audit',
      '## Scope',
      'Full repo',
      '## Procedure',
      '1. Inspect',
      '## Boundaries',
      '- No writes',
      '## Outputs',
      'Report'
    ].join('\n')
  );

  fs.writeFileSync(
    path.join(root, 'plugins', 'registry.md'),
    '- **pact-governance**: local\n- **alpha**: a\n- **beta**: b\n'
  );
  fs.writeFileSync(
    path.join(root, 'plugins', 'pact-governance', 'plugin.json'),
    JSON.stringify({
      id: 'pact-governance',
      version: '2.0.0',
      source: 'local',
      license: 'MIT',
      profiles: ['core', 'full'],
      mcp: { command: 'node', args: ['mcp/server.js'] }
    })
  );
  fs.writeFileSync(
    path.join(root, 'plugins', 'alpha', 'plugin.json'),
    JSON.stringify({
      id: 'alpha',
      version: '1.0.0',
      source: 'github.com/org/alpha',
      license: 'MIT',
      profiles: ['core', 'full'],
      mcp: { command: 'npx', args: ['-y', 'alpha@1.2.3'], env: { ALPHA_KEY: '${ALPHA_KEY}' } }
    })
  );
  fs.writeFileSync(
    path.join(root, 'plugins', 'beta', 'plugin.json'),
    JSON.stringify({
      id: 'beta',
      version: '1.0.0',
      source: 'github.com/org/beta',
      license: 'MIT',
      profiles: ['web', 'full'],
      mcp: { command: 'npx', args: ['-y', 'beta@2.0.0'] }
    })
  );

  fs.writeFileSync(
    path.join(root, 'pact.config.json'),
    JSON.stringify({
      schemaVersion: 2,
      activeProfile: 'full',
      mcpMode: 'compiled',
      enabledPlugins: ['pact-governance', 'alpha', 'beta'],
      enabledSkills: ['repo-audit']
    })
  );
}

test('serializeCodexMcpToml preserves user config, formats args/env, and updates managed block', () => {
  const existing = 'model = "o3"\n\n[mcp_servers.user_custom]\ncommand = "echo"\nargs = ["hi"]\n';
  const out1 = serializeCodexMcpToml(
    {
      alpha: {
        command: 'C:\\Program Files\\node.exe',
        args: ['-y', 'alpha@1'],
        env: { API_KEY: '${API_KEY}' }
      }
    },
    existing
  );
  assert.match(out1, /model = "o3"/);
  assert.match(out1, /\[mcp_servers\.user_custom\]/);
  assert.match(out1, /\[mcp_servers\.alpha\]/);
  assert.match(out1, /command = "C:\\\\Program Files\\\\node\.exe"/);
  assert.match(out1, /\[mcp_servers\.alpha\.env\]/);
  assert.match(out1, /API_KEY = "\$\{API_KEY\}"/);

  const out2 = serializeCodexMcpToml({ beta: { command: 'npx', args: ['beta@2'] } }, out1);
  assert.ok(!out2.includes('[mcp_servers.alpha]'));
  assert.ok(out2.includes('[mcp_servers.beta]'));
  assert.ok(out2.includes('[mcp_servers.user_custom]'));

  const outRemote = serializeCodexMcpToml({ vercel: { type: 'http', url: 'https://mcp.vercel.com' } }, '');
  assert.match(outRemote, /\[mcp_servers\.vercel\]/);
  assert.match(outRemote, /url = "https:\/\/mcp\.vercel\.com"/);

  const dupToml = [
    '[mcp_servers.codegraph]',
    'command = "tokless"',
    'args = ["run-mcp"]',
    '[mcp_servers.codegraph.env]',
    'FOO = "1"',
    '[mcp_servers.kit-governance]',
    'command = "node"',
    'args = ["old/mcp/server.js"]',
    '[mcp_servers.keep_me]',
    'command = "echo"',
    'args = ["ok"]'
  ].join('\n');
  const outDedup = serializeCodexMcpToml(
    {
      codegraph: { command: 'npx', args: ['-y', '@colbymchenry/codegraph@1.6.2', 'serve', '--mcp'] },
      'pact-governance': { command: 'node', args: ['/abs/mcp/server.js'] }
    },
    dupToml
  );
  assert.equal((outDedup.match(/\[mcp_servers\.codegraph\]/g) || []).length, 1);
  assert.ok(!outDedup.includes('[mcp_servers.codegraph.env]'));
  assert.ok(!outDedup.includes('[mcp_servers.kit-governance]'));
  assert.ok(outDedup.includes('[mcp_servers.keep_me]'));
  assert.ok(outDedup.includes('[mcp_servers.pact-governance]'));
});

test('plugin resolution handles compiled vs gateway mode, profile filters, and provenance checks', (t) => {
  const root = makeTemp('pact-plug-');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  seedHubRepo(root);

  const coreCompiled = resolveEnabledServers(root, { profile: 'core', mode: 'compiled' });
  assert.deepEqual(Object.keys(coreCompiled.servers).sort(), ['alpha', 'pact-governance']);

  const gw = resolveEnabledServers(root, { profile: 'core', mode: 'gateway' });
  assert.deepEqual(Object.keys(gw.servers), ['pact']);
  assert.ok(gw.servers.pact.args.includes('--gateway'));
  assert.ok(gw.servers.pact.args.includes('core'));

  managePlugin(root, 'disable', 'beta');
  const fullAfter = resolveEnabledServers(root, { mode: 'compiled' });
  assert.ok(!fullAfter.servers.beta);

  const vOk = verifyPlugins(root);
  assert.deepEqual(vOk.errors, []);

  fs.writeFileSync(
    path.join(root, 'plugins', 'alpha', 'plugin.json'),
    JSON.stringify({
      id: 'alpha',
      version: '1.0.0',
      source: 'github.com/org/alpha',
      license: 'MIT',
      mcp: { command: 'npx', args: ['alpha@latest'], env: { TOKEN: 'ghp_1234567890abcdef1234567890abcdef1234' } }
    })
  );
  const vBad = verifyPlugins(root);
  assert.ok(vBad.errors.some((e) => /@latest/i.test(e)));
  assert.ok(vBad.errors.some((e) => /secret/i.test(e)));
});

test('skill helper validates required sections and loads skill payload safely', (t) => {
  const root = makeTemp('pact-sk-');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  seedHubRepo(root);

  const skills = listSkills(root);
  assert.equal(skills.length, 1);
  assert.equal(skills[0].name, 'repo-audit');

  const val = validateSkills(root);
  assert.deepEqual(val.errors, []);

  const payload = loadSkillPayload(root, 'repo-audit');
  assert.equal(payload.ok, true);
  assert.match(payload.content, /## Procedure/);

  const bad = loadSkillPayload(root, '../secrets');
  assert.equal(bad.ok, false);
});

test('syncHarness compiles all 4 harnesses in compiled & gateway modes with lock cleanup and global backups', (t) => {
  const root = makeTemp('pact-sync-all-');
  const fakeHome = makeTemp('pact-home-');
  t.after(() => {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(fakeHome, { recursive: true, force: true });
  });
  seedHubRepo(root);

  fs.writeFileSync(path.join(root, '.mcp.json'), JSON.stringify({ mcpServers: { user_own: { command: 'echo' } } }));

  const r1 = syncHarness(root, { targets: 'all', mode: 'compiled' });
  assert.deepEqual(r1.targets.sort(), ['antigravity', 'claude', 'codex', 'opencode']);
  assert.ok(fs.existsSync(path.join(root, '.codex', 'config.toml')));
  assert.ok(fs.existsSync(path.join(root, '.codex', 'skills.md')));
  assert.ok(fs.existsSync(path.join(root, '.pact-lock.json')));

  const claude1 = JSON.parse(fs.readFileSync(path.join(root, '.mcp.json'), 'utf8'));
  assert.ok(claude1.mcpServers.user_own);
  assert.ok(claude1.mcpServers.alpha);
  assert.ok(claude1.mcpServers.beta);

  // Disable beta and re-sync -> lockfile cleans beta while preserving user_own
  managePlugin(root, 'disable', 'beta');
  syncHarness(root, { targets: 'all', mode: 'compiled' });
  const claude2 = JSON.parse(fs.readFileSync(path.join(root, '.mcp.json'), 'utf8'));
  assert.ok(claude2.mcpServers.user_own);
  assert.ok(claude2.mcpServers.alpha);
  assert.equal(claude2.mcpServers.beta, undefined);

  // Gateway mode sync
  syncHarness(root, { targets: 'all', mode: 'gateway' });
  const codexToml = fs.readFileSync(path.join(root, '.codex', 'config.toml'), 'utf8');
  assert.match(codexToml, /\[mcp_servers\.pact\]/);
  assert.match(codexToml, /--gateway/);

  // Global scope sync with pre-existing file backup
  const globalCodex = path.join(fakeHome, '.codex', 'config.toml');
  fs.mkdirSync(path.dirname(globalCodex), { recursive: true });
  fs.writeFileSync(globalCodex, 'model = "gpt-5"\n', 'utf8');

  syncHarness(root, { targets: 'all', scope: 'global', mode: 'gateway', homeDir: fakeHome });
  assert.match(fs.readFileSync(globalCodex, 'utf8'), /model = "gpt-5"/);
  assert.match(fs.readFileSync(globalCodex, 'utf8'), /\[mcp_servers\.pact\]/);
  const backupFiles = fs.readdirSync(path.join(fakeHome, '.pact', 'backups'));
  assert.ok(backupFiles.length >= 1);
  assert.ok(fs.existsSync(path.join(fakeHome, '.gemini', 'config', 'mcp_config.json')));
  assert.ok(fs.existsSync(path.join(fakeHome, '.claude.json')));
  assert.ok(fs.existsSync(path.join(fakeHome, '.config', 'opencode', 'opencode.json')));

  const globalClaudeGw = JSON.parse(fs.readFileSync(path.join(fakeHome, '.claude.json'), 'utf8'));
  assert.equal(path.isAbsolute(globalClaudeGw.mcpServers.pact.args[0]), true);

  // Global compiled mode must use absolute path to mcp/server.js for pact-governance
  syncHarness(root, { targets: 'claude', scope: 'global', mode: 'compiled', homeDir: fakeHome });
  const globalClaudeCompiled = JSON.parse(fs.readFileSync(path.join(fakeHome, '.claude.json'), 'utf8'));
  assert.equal(path.isAbsolute(globalClaudeCompiled.mcpServers['pact-governance'].args[0]), true);
});
