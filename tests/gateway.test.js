const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const BIN_PATH = path.resolve(__dirname, '..', 'bin', 'pact.js');
const MOCK_SERVER = path.resolve(__dirname, 'fixtures', 'mock-mcp-server.js');

function setupGatewayRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pact-gw-'));
  fs.mkdirSync(path.join(root, 'skills', 'demo-skill'), { recursive: true });
  fs.mkdirSync(path.join(root, 'plugins', 'pact-governance'), { recursive: true });
  fs.mkdirSync(path.join(root, 'plugins', 'mock-tool'), { recursive: true });
  fs.mkdirSync(path.join(root, 'plugins', 'broken-tool'), { recursive: true });

  fs.writeFileSync(
    path.join(root, 'skills', 'demo-skill', 'SKILL.md'),
    [
      '---',
      'name: demo-skill',
      'description: Demo skill for MCP bridge',
      '---',
      '# Skill: Demo',
      '## Trigger',
      '- demo',
      '## Scope',
      'Demo only',
      '## Procedure',
      '1. Step one',
      '## Boundaries',
      '- None',
      '## Outputs',
      'Done'
    ].join('\n')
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
    path.join(root, 'plugins', 'mock-tool', 'plugin.json'),
    JSON.stringify({
      id: 'mock-tool',
      version: '1.0.0',
      source: 'local-fixture',
      license: 'MIT',
      profiles: ['web', 'full'],
      mcp: {
        command: process.execPath,
        args: [MOCK_SERVER],
        env: { MOCK_TOKEN: '${MOCK_TOKEN}' }
      }
    })
  );

  fs.writeFileSync(
    path.join(root, 'plugins', 'broken-tool', 'plugin.json'),
    JSON.stringify({
      id: 'broken-tool',
      version: '1.0.0',
      source: 'local-fixture',
      license: 'MIT',
      profiles: ['full'],
      mcp: { command: 'definitely-nonexistent-binary-pact-test', args: [] }
    })
  );

  fs.writeFileSync(
    path.join(root, 'pact.config.json'),
    JSON.stringify({
      schemaVersion: 2,
      activeProfile: 'full',
      mcpMode: 'gateway',
      enabledPlugins: ['pact-governance', 'mock-tool', 'broken-tool'],
      enabledSkills: ['demo-skill']
    })
  );

  return root;
}

function runMcp(cwd, args, messages, extraEnv = {}) {
  const input = messages.map((m) => JSON.stringify(m)).join('\n') + '\n';
  const res = spawnSync(process.execPath, [BIN_PATH, 'mcp', ...args], {
    cwd,
    input,
    encoding: 'utf8',
    env: { ...process.env, ...extraEnv }
  });
  assert.equal(res.status, 0, 'MCP exited non-zero: ' + res.stderr);
  return res.stdout
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l));
}

test('standard mcp mode exposes pact_list_skills, pact_load_skill, and pact_list_plugins safely', (t) => {
  const root = setupGatewayRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const responses = runMcp(
    root,
    [],
    [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
      { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'pact_list_skills', arguments: {} } },
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'pact_load_skill', arguments: { name: 'demo-skill' } } },
      { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'pact_load_skill', arguments: { name: '../escape' } } },
      { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'pact_list_plugins', arguments: {} } }
    ],
    { MOCK_TOKEN: 'DO_NOT_LEAK_ME' }
  );

  const skills = JSON.parse(responses[1].result.content[0].text);
  assert.equal(skills[0].name, 'demo-skill');

  assert.match(responses[2].result.content[0].text, /# Skill: Demo/);
  assert.equal(responses[3].result.isError, true);

  const pluginsText = responses[4].result.content[0].text;
  assert.ok(!pluginsText.includes('DO_NOT_LEAK_ME'));
  assert.match(pluginsText, /MOCK_TOKEN/);
});

test('gateway mode multiplexes child MCP tools, respects --profile, and degrades gracefully on broken plugins', (t) => {
  const root = setupGatewayRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const responses = runMcp(root, ['--gateway'], [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    {
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'mock-tool__echo', arguments: { text: 'hello-pact' } }
    },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'pact_list_plugins', arguments: {} } }
  ]);

  const toolNames = responses[1].result.tools.map((tool) => tool.name);
  assert.ok(toolNames.includes('read_file'));
  assert.ok(toolNames.includes('pact_list_skills'));
  assert.ok(toolNames.includes('mock-tool__echo'));

  assert.equal(responses[2].result.content[0].text, 'mock-echo:hello-pact');

  const pluginInfo = JSON.parse(responses[3].result.content[0].text);
  const mockEntry = pluginInfo.find((p) => p.name === 'mock-tool');
  const brokenEntry = pluginInfo.find((p) => p.name === 'broken-tool');
  assert.equal(mockEntry.gatewayState, 'AVAILABLE');
  assert.equal(brokenEntry.gatewayState, 'UNAVAILABLE');

  // Verify --profile core excludes web-only mock-tool
  const coreResponses = runMcp(root, ['--gateway', '--profile', 'core'], [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' }
  ]);
  const coreTools = coreResponses[1].result.tools.map((tool) => tool.name);
  assert.ok(!coreTools.includes('mock-tool__echo'));
});

test('gateway mode reports remote HTTP plugins as REMOTE_COMPILED_ONLY without crashing', (t) => {
  const root = setupGatewayRepo();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  fs.mkdirSync(path.join(root, 'plugins', 'vercel'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'plugins', 'vercel', 'plugin.json'),
    JSON.stringify({
      id: 'vercel-mcp',
      version: '1.0.0',
      source: 'vercel.com/docs/mcp/vercel-mcp',
      license: 'Proprietary-Service',
      profiles: ['frontend', 'full'],
      mcp: { type: 'http', url: 'https://mcp.vercel.com' }
    })
  );
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'pact.config.json'), 'utf8'));
  cfg.enabledPlugins.push('vercel');
  fs.writeFileSync(path.join(root, 'pact.config.json'), JSON.stringify(cfg));

  const responses = runMcp(root, ['--gateway'], [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'pact_list_plugins', arguments: {} } }
  ]);
  const list = JSON.parse(responses[1].result.content[0].text);
  const vercelEntry = list.find((p) => p.name === 'vercel');
  assert.equal(vercelEntry.gatewayState, 'REMOTE_COMPILED_ONLY');
});

test('global server invoked from external repo falls back to Pact hub skills/plugins while keeping file containment in cwd', (t) => {
  const externalRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'pact-ext-repo-'));
  t.after(() => fs.rmSync(externalRepo, { recursive: true, force: true }));

  fs.writeFileSync(path.join(externalRepo, 'hello.txt'), 'world', 'utf8');
  const responses = runMcp(externalRepo, [], [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'read_file', arguments: { filepath: 'hello.txt' } } },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'pact_list_skills', arguments: {} } },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'pact_load_skill', arguments: { name: 'token-efficiency' } } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'pact_list_plugins', arguments: {} } }
  ]);

  assert.equal(responses[1].result.content[0].text, 'world');
  const skills = JSON.parse(responses[2].result.content[0].text);
  assert.ok(skills.some((s) => s.name === 'token-efficiency'));
  assert.match(responses[3].result.content[0].text, /# Skill: Token Efficiency/);
  const plugins = JSON.parse(responses[4].result.content[0].text);
  assert.ok(plugins.some((p) => p.name === 'pact-governance'));
});
