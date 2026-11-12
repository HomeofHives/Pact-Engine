const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const BIN_PATH = path.resolve(__dirname, '..', 'bin', 'pact.js');
const { detectStack, initRepo } = require('../lib/cli/init');
const { resolveContext, toManifestYaml } = require('../lib/cli/resolve');
const { runDoctor } = require('../lib/cli/doctor');
const { syncHarness } = require('../lib/cli/sync');

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('detectStack identifies node-ts, react-vite, python, and generic repos', (t) => {
  const base = makeTempDir('pact-stack-');
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));

  const tsDir = path.join(base, 'ts-app');
  fs.mkdirSync(tsDir, { recursive: true });
  fs.writeFileSync(path.join(tsDir, 'package.json'), '{"devDependencies":{"typescript":"^5.0.0"}}');
  assert.equal(detectStack(tsDir).stack, 'node-ts');

  const viteDir = path.join(base, 'vite-app');
  fs.mkdirSync(viteDir, { recursive: true });
  fs.writeFileSync(path.join(viteDir, 'package.json'), '{"dependencies":{"react":"^19.0.0"},"devDependencies":{"vite":"^6.0.0"}}');
  assert.equal(detectStack(viteDir).stack, 'react-vite');

  const pyDir = path.join(base, 'py-app');
  fs.mkdirSync(pyDir, { recursive: true });
  fs.writeFileSync(path.join(pyDir, 'pyproject.toml'), '[project]\nname = "demo"\n');
  assert.equal(detectStack(pyDir).stack, 'python');

  const genDir = path.join(base, 'gen-app');
  fs.mkdirSync(genDir, { recursive: true });
  assert.equal(detectStack(genDir).stack, 'generic');
});

test('initRepo scaffolds Pact safely without clobbering existing AGENTS.md unless --force', (t) => {
  const target = makeTempDir('pact-init-');
  t.after(() => fs.rmSync(target, { recursive: true, force: true }));

  fs.writeFileSync(path.join(target, 'package.json'), '{"name":"demo-api","dependencies":{"express":"^5.0.0"}}');
  fs.writeFileSync(path.join(target, 'AGENTS.md'), '# Custom User Rules\nDo not overwrite me.\n');

  const r1 = initRepo(target, { harness: 'antigravity,claude-code' });
  assert.equal(r1.ok, true);
  assert.equal(r1.stack, 'node-js');
  assert.ok(r1.skipped.includes('AGENTS.md'));
  assert.equal(fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8'), '# Custom User Rules\nDo not overwrite me.\n');
  assert.ok(fs.existsSync(path.join(target, '.ai', 'context-manifest.yml')));
  assert.ok(fs.existsSync(path.join(target, '.agents', 'mcp_config.json')));
  assert.ok(fs.existsSync(path.join(target, '.claude', 'skills', 'repo-audit', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(target, '.mcp.json')));

  const r2 = initRepo(target, { force: true, harness: 'antigravity' });
  assert.ok(r2.overwritten.includes('AGENTS.md'));
  assert.match(fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8'), /Pact/);
});

test('syncHarness supports claude and opencode targets cleanly', (t) => {
  const dir = makeTempDir('pact-sync-');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  fs.mkdirSync(path.join(dir, 'skills', 'demo'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'harnesses'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'skills', 'README.md'), '| `demo/` |\n');
  fs.writeFileSync(path.join(dir, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: demo\n---\n# Demo\n');
  fs.writeFileSync(
    path.join(dir, 'harnesses', 'mcp_servers.json'),
    JSON.stringify({ mcpServers: { 'pact-governance': { command: 'npx', args: ['-y', 'pact-cli', 'mcp'] } } })
  );
  fs.writeFileSync(path.join(dir, 'opencode.json'), JSON.stringify({ theme: 'dark', mcp: { custom: { type: 'local' } } }));

  const res = syncHarness(dir, { targets: ['antigravity', 'claude', 'opencode'] });
  assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', 'demo', 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(dir, '.claude', 'skills', 'demo', 'SKILL.md')));
  const oc = JSON.parse(fs.readFileSync(path.join(dir, 'opencode.json'), 'utf8'));
  assert.equal(oc.theme, 'dark');
  assert.ok(oc.mcp.custom);
  assert.ok(oc.mcp['pact-governance']);
  assert.ok(res.targets.includes('opencode'));
});

test('resolveContext deterministically classifies task, bounds files via 1-hop imports, and estimates tokens', (t) => {
  const repo = makeTempDir('pact-res-');
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));

  fs.mkdirSync(path.join(repo, 'src', 'auth'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'src', 'billing'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'node_modules', 'pkg'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'memories', 'projects', 'demo', 'notes'), { recursive: true });

  fs.writeFileSync(path.join(repo, 'memories', 'projects', 'demo', 'context.md'), '# Demo\n');
  fs.writeFileSync(path.join(repo, 'memories', 'projects', 'demo', 'notes', 'jwt-rotation.md'), '# JWT Rotation\nauth middleware token check\n');
  fs.writeFileSync(path.join(repo, 'src', 'auth', 'middleware.js'), "const { verifyToken } = require('./token');\nmodule.exports = { verifyToken };\n");
  fs.writeFileSync(path.join(repo, 'src', 'auth', 'token.js'), 'exports.verifyToken = () => true;\n');
  fs.writeFileSync(path.join(repo, 'src', 'billing', 'invoice.js'), 'exports.charge = () => 1;\n');
  fs.writeFileSync(path.join(repo, 'node_modules', 'pkg', 'index.js'), 'module.exports = {};\n');

  const m1 = resolveContext(repo, 'fix auth middleware token bug');
  const m2 = resolveContext(repo, 'fix auth middleware token bug');

  assert.deepEqual(m1, m2);
  assert.equal(m1.project_id, 'demo');
  assert.equal(m1.task_type, 'Bug');
  assert.equal(m1.roles.primary, 'debugger');
  assert.equal(m1.workflow, 'workflows/bug-fixing.md');
  assert.ok(m1.relevant_source_files.includes('src/auth/middleware.js'));
  assert.ok(m1.relevant_source_files.includes('src/auth/token.js'));
  assert.ok(!m1.relevant_source_files.some((f) => f.includes('node_modules')));
  assert.ok(m1.relevant_memories.some((mem) => mem.id === 'jwt-rotation'));
  assert.ok(m1.budget.estimated_tokens > 0);

  const yaml = toManifestYaml(m1);
  assert.match(yaml, /^project_id: demo/m);
  assert.match(yaml, /excluded_areas:/);
});

test('runDoctor flags stale >90d memories, unignored .env, and never leaks secret values', (t) => {
  const repo = makeTempDir('pact-doc-');
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));

  fs.mkdirSync(path.join(repo, 'memories', 'projects', 'demo', 'notes'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'harnesses'), { recursive: true });
  fs.writeFileSync(path.join(repo, '.env'), 'FIRECRAWL_API_KEY=SUPER_SECRET_DO_NOT_PRINT\n');
  fs.writeFileSync(
    path.join(repo, 'memories', 'projects', 'demo', 'context.md'),
    '# Demo\nLast reviewed (YYYY-MM-DD): 2025-01-01\n'
  );
  fs.writeFileSync(
    path.join(repo, 'harnesses', 'mcp_servers.json'),
    JSON.stringify({ mcpServers: { firecrawl: { command: 'npx', args: ['firecrawl'], env: { FIRECRAWL_API_KEY: '${FIRECRAWL_API_KEY}' } } } })
  );

  const prev = process.env.FIRECRAWL_API_KEY;
  process.env.FIRECRAWL_API_KEY = 'SUPER_SECRET_DO_NOT_PRINT';
  t.after(() => {
    if (prev === undefined) delete process.env.FIRECRAWL_API_KEY;
    else process.env.FIRECRAWL_API_KEY = prev;
  });

  const report = runDoctor(repo, { now: new Date('2026-11-11T00:00:00Z') });
  const serialized = JSON.stringify(report);
  assert.ok(!serialized.includes('SUPER_SECRET_DO_NOT_PRINT'));
  assert.equal(report.env_vars[0].name, 'FIRECRAWL_API_KEY');
  assert.equal(report.env_vars[0].state, 'SET');
  assert.equal(report.env_gitignore.ok, false);
  assert.equal(report.stale_memories.length, 1);
  assert.equal(report.ok, false);
});

test('bin/pact.js CLI --help, --version, resolve --json, and check work over stdio', () => {
  const help = spawnSync(process.execPath, [BIN_PATH, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /pact <command>/i);

  const ver = spawnSync(process.execPath, [BIN_PATH, '--version'], { encoding: 'utf8' });
  assert.equal(ver.status, 0);
  assert.match(ver.stdout, /2\.0\.0-alpha\.0/);

  const res = spawnSync(process.execPath, [BIN_PATH, 'resolve', 'fix mcp containment bug', '--json'], {
    cwd: path.resolve(__dirname, '..'),
    encoding: 'utf8'
  });
  assert.equal(res.status, 0, res.stderr);
  const manifest = JSON.parse(res.stdout);
  assert.equal(manifest.project_id, 'pact');
  assert.equal(manifest.task_type, 'Bug');
  assert.ok(manifest.relevant_source_files.some((f) => f.includes('mcp/')));

  const chk = spawnSync(process.execPath, [BIN_PATH, 'check'], {
    cwd: path.resolve(__dirname, '..'),
    encoding: 'utf8'
  });
  assert.equal(chk.status, 0, chk.stderr);

  const mcpInit = spawnSync(process.execPath, [BIN_PATH, 'mcp'], {
    input: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n',
    encoding: 'utf8'
  });
  assert.equal(mcpInit.status, 0, mcpInit.stderr);
  const parsedMcp = JSON.parse(mcpInit.stdout.trim());
  assert.equal(parsedMcp.result.serverInfo.name, 'pact-governance');
});

test('initRepo preserves existing custom .agents/mcp_config.json entries when !force', (t) => {
  const target = makeTempDir('pact-init-preserve-');
  t.after(() => fs.rmSync(target, { recursive: true, force: true }));

  fs.mkdirSync(path.join(target, '.agents'), { recursive: true });
  fs.writeFileSync(
    path.join(target, '.agents', 'mcp_config.json'),
    JSON.stringify({ mcpServers: { custom: { command: 'echo', args: ['hi'] } } })
  );

  initRepo(target, { harness: 'antigravity' });
  const cfg = JSON.parse(fs.readFileSync(path.join(target, '.agents', 'mcp_config.json'), 'utf8'));
  assert.ok(cfg.mcpServers.custom);
  assert.ok(cfg.mcpServers['pact-governance']);
});
