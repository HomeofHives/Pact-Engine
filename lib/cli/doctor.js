const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { checkKit } = require('./check');
const { readJsonSafe, toPosix, walkFiles } = require('./fs-helpers');

const STALE_DAYS = 90;

function probeCommand(cmd, args = ['--version']) {
  const res =
    process.platform === 'win32' && cmd === 'npx'
      ? spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'npx', ...args], { encoding: 'utf8' })
      : spawnSync(cmd, args, { encoding: 'utf8' });
  if (res.error) {
    return { command: cmd, state: 'UNAVAILABLE', detail: res.error.code || res.error.message };
  }
  const versionLine = String(res.stdout || res.stderr || '').trim().split(/\r?\n/)[0] || 'ok';
  return { command: cmd, state: res.status === 0 ? 'AVAILABLE' : 'UNAVAILABLE', detail: versionLine };
}

function collectRequiredEnvNames(rootDir) {
  const candidates = [
    path.join(rootDir, 'harnesses', 'mcp_servers.json'),
    path.join(rootDir, '.agents', 'mcp_config.json')
  ];
  const names = new Set();

  for (const cfgPath of candidates) {
    const data = readJsonSafe(cfgPath);
    if (!data || typeof data.mcpServers !== 'object') continue;
    for (const def of Object.values(data.mcpServers)) {
      if (def && def.env && typeof def.env === 'object') {
        for (const [k, v] of Object.entries(def.env)) {
          if (typeof v === 'string') {
            const m = v.match(/^\$\{([A-Z0-9_]+)\}$/);
            names.add(m ? m[1] : k);
          }
        }
      }
      const args = Array.isArray(def && def.args) ? def.args : [];
      for (let i = 0; i < args.length - 1; i++) {
        if (args[i] === '-e' && /^[A-Z0-9_]+$/.test(args[i + 1])) {
          names.add(args[i + 1]);
        }
      }
    }
    break;
  }

  return Array.from(names).sort().map((name) => ({
    name,
    // Report presence only; never read or return secret values.
    state: Object.prototype.hasOwnProperty.call(process.env, name) && process.env[name] !== '' ? 'SET' : 'MISSING'
  }));
}

function checkEnvGitignore(rootDir) {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) {
    return { ok: true, detail: 'No .env file present in repository root' };
  }

  if (fs.existsSync(path.join(rootDir, '.git'))) {
    const res = spawnSync('git', ['check-ignore', '-q', '.env'], { cwd: rootDir, encoding: 'utf8' });
    if (res.status === 0) {
      return { ok: true, detail: '.env is ignored by git' };
    }
    return { ok: false, detail: '.env exists and is NOT ignored by .gitignore' };
  }

  const giPath = path.join(rootDir, '.gitignore');
  if (fs.existsSync(giPath)) {
    const lines = fs.readFileSync(giPath, 'utf8').split(/\r?\n/).map((l) => l.trim());
    if (lines.includes('.env') || lines.includes('.env*')) {
      return { ok: true, detail: '.env listed in .gitignore' };
    }
  }
  return { ok: false, detail: '.env exists and is NOT listed in .gitignore' };
}

function findStaleMemories(rootDir, nowDate) {
  const memoriesRoot = path.join(rootDir, 'memories', 'projects');
  if (!fs.existsSync(memoriesRoot)) return [];

  const files = walkFiles(memoriesRoot, rootDir);
  const stale = [];
  const nowMs = nowDate.getTime();
  const dateRe = /Last (?:verified|reviewed)[^:]*:\s*(\d{4}-\d{2}-\d{2})/i;

  for (const rel of files) {
    if (!rel.endsWith('.md')) continue;
    const text = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    const match = text.match(dateRe);
    if (!match) continue;
    const parsedMs = Date.parse(match[1] + 'T00:00:00Z');
    if (Number.isNaN(parsedMs)) continue;
    const ageDays = Math.floor((nowMs - parsedMs) / 86400000);
    if (ageDays > STALE_DAYS) {
      stale.push({ file: toPosix(rel), last_date: match[1], age_days: ageDays });
    }
  }
  return stale;
}

/**
 * Audit runtime tools, env var presence, .env safety, memory staleness, and kit integrity.
 * @param {string} [rootDir]
 * @param {{ now?: Date, strict?: boolean }} [opts]
 */
function runDoctor(rootDir = process.cwd(), opts = {}) {
  const absRoot = path.resolve(rootDir);
  const now = opts.now instanceof Date ? opts.now : new Date();

  const requiredTools = [probeCommand('node'), probeCommand('git')];
  const optionalTools = [probeCommand('npx'), probeCommand('docker'), probeCommand('uvx')];
  const envVars = collectRequiredEnvNames(absRoot);
  const envGitignore = checkEnvGitignore(absRoot);
  const staleMemories = findStaleMemories(absRoot, now);

  const hasKitLayout =
    fs.existsSync(path.join(absRoot, 'skills')) || fs.existsSync(path.join(absRoot, 'harnesses'));
  const integrity = hasKitLayout ? checkKit(absRoot) : { errors: [], checkedFiles: 0 };

  const missingRequired = requiredTools.some((t) => t.state !== 'AVAILABLE');
  const hasErrors = missingRequired || !envGitignore.ok || staleMemories.length > 0 || integrity.errors.length > 0;
  const hasWarnings =
    optionalTools.some((t) => t.state !== 'AVAILABLE') || envVars.some((e) => e.state === 'MISSING');

  const ok = opts.strict ? !hasErrors && !hasWarnings : !hasErrors;

  return {
    ok,
    status: hasErrors ? 'fail' : hasWarnings ? 'warn' : 'pass',
    runtime: { required: requiredTools, optional: optionalTools },
    env_vars: envVars,
    env_gitignore: envGitignore,
    stale_memories: staleMemories,
    integrity
  };
}

module.exports = {
  runDoctor
};
