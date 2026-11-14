#!/usr/bin/env node
const path = require('node:path');
const { parseArgs } = require('node:util');
const pkg = require('../package.json');
const { checkKit } = require('../lib/cli/check');
const { runDoctor } = require('../lib/cli/doctor');
const { initRepo } = require('../lib/cli/init');
const { managePlugin } = require('../lib/cli/plugin');
const { resolveContext, toManifestYaml } = require('../lib/cli/resolve');
const { manageSkill } = require('../lib/cli/skill');
const { syncHarness } = require('../lib/cli/sync');
const { startServer } = require('../mcp/server');

function helpText() {
  return [
    `Pact CLI (${pkg.version}) — Unified skills, plugins, MCP hub & guardrails for AI coding agents`,
    '',
    'Usage:',
    '  pact <command> [options]',
    '',
    'Commands:',
    '  init [dir]          Bootstrap Pact into a repository (--id, --harness, --force)',
    '  sync                Compile skills & plugins into harnesses (--targets all|..., --scope project|global, --mode compiled|gateway, --profile, --exclusive)',
    '  dev                 Shortcut: sync development profile across all harnesses',
    '  sec | cyber         Shortcut: sync cybersecurity profile across all harnesses',
    '  ai                  Shortcut: sync ai-ml profile across all harnesses',
    '  prod                Shortcut: sync production profile across all harnesses',
    '  design              Shortcut: sync design profile across all harnesses',
    '  full                Shortcut: sync full suite across all harnesses',
    '  plugin <action>     Manage plugins: list | enable <name> | disable <name> | verify',
    '  skill <action>      Manage skills: list | enable <name> | disable <name> | validate',
    '  resolve "<task>"    Generate a bounded Context Manifest (--json, --write, --max-files)',
    '  doctor              Check tools, env var names, .env gitignore, stale memories (--json, --strict)',
    '  check               Verify zero-byte stubs, broken links, skill/MCP parity, and pins',
    '  mcp                 Start pact-governance MCP server (--gateway, --profile <name>)',
    '',
    'Options:',
    '  -h, --help          Show help',
    '  -v, --version       Show version'
  ].join('\n');
}

function runCli(argv = process.argv.slice(2), io = { stdout: process.stdout, stderr: process.stderr }) {
  const { values, positionals } = parseArgs({
    args: argv,
    strict: false,
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
      json: { type: 'boolean' },
      write: { type: 'boolean' },
      force: { type: 'boolean' },
      strict: { type: 'boolean' },
      gateway: { type: 'boolean' },
      exclusive: { type: 'boolean' },
      id: { type: 'string' },
      harness: { type: 'string' },
      targets: { type: 'string' },
      scope: { type: 'string' },
      mode: { type: 'string' },
      profile: { type: 'string' },
      'max-files': { type: 'string' }
    }
  });

  if (values.version) {
    io.stdout.write(`${pkg.version}\n`);
    return 0;
  }

  const cmd = positionals[0];
  if (!cmd || values.help) {
    io.stdout.write(helpText() + '\n');
    return 0;
  }

  const cwd = process.cwd();

  if (cmd === 'init') {
    const target = positionals[1] ? path.resolve(cwd, positionals[1]) : cwd;
    const res = initRepo(target, {
      id: values.id,
      harness: values.harness,
      force: Boolean(values.force)
    });
    if (values.json) {
      io.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else {
      io.stdout.write(`Initialized Pact (${res.stack}) for '${res.projectId}'.\n`);
      io.stdout.write(`Created: ${res.created.length}, Overwritten: ${res.overwritten.length}, Skipped: ${res.skipped.length}\n`);
    }
    return 0;
  }

  const SHORTCUT_PROFILES = {
    dev: 'development',
    sec: 'cybersecurity',
    cyber: 'cybersecurity',
    ai: 'ai-ml',
    prod: 'production',
    design: 'design',
    full: 'full'
  };

  if (SHORTCUT_PROFILES[cmd]) {
    const profile = SHORTCUT_PROFILES[cmd];
    const targets = values.targets || 'all';
    const res = syncHarness(cwd, {
      targets,
      scope: values.scope,
      mode: values.mode,
      profile,
      exclusive: values.exclusive
    });
    if (values.json) {
      io.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else {
      io.stdout.write(`Synced Pact domain profile '${profile}' targets (${res.targets.join(', ')}): ${res.written.join(', ')}\n`);
    }
    return 0;
  }

  if (cmd === 'sync') {
    const res = syncHarness(cwd, {
      targets: values.targets,
      scope: values.scope,
      mode: values.mode,
      profile: values.profile,
      exclusive: values.exclusive
    });
    if (values.json) {
      io.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else {
      io.stdout.write(`Synced Pact (${res.scope}, ${res.mode}, profile=${res.profile}) targets (${res.targets.join(', ')}): ${res.written.join(', ')}\n`);
    }
    return 0;
  }

  if (cmd === 'plugin') {
    const action = positionals[1] || 'list';
    const targetName = positionals[2];
    const res = managePlugin(cwd, action, targetName);
    if (action === 'verify') {
      if (values.json) io.stdout.write(JSON.stringify(res, null, 2) + '\n');
      else if (res.errors.length === 0) io.stdout.write(`Plugin verification passed (${res.pluginsChecked} plugins).\n`);
      else io.stderr.write('Plugin verification failed:\n- ' + res.errors.join('\n- ') + '\n');
      return res.errors.length === 0 ? 0 : 1;
    }
    if (values.json) {
      io.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else if (Array.isArray(res)) {
      for (const p of res) {
        io.stdout.write(`${p.enabled ? '[on]' : '[off]'} ${p.name} (${p.version}) profiles=[${p.profiles.join(',')}]\n`);
      }
    } else {
      io.stdout.write(`Updated enabled plugins: ${res.enabledPlugins.join(', ')}\n`);
    }
    return 0;
  }

  if (cmd === 'skill') {
    const action = positionals[1] || 'list';
    const targetName = positionals[2];
    const res = manageSkill(cwd, action, targetName);
    if (action === 'validate') {
      if (values.json) io.stdout.write(JSON.stringify(res, null, 2) + '\n');
      else if (res.errors.length === 0) io.stdout.write(`Skill validation passed (${res.skillsChecked} skills).\n`);
      else io.stderr.write('Skill validation failed:\n- ' + res.errors.join('\n- ') + '\n');
      return res.errors.length === 0 ? 0 : 1;
    }
    if (values.json) {
      io.stdout.write(JSON.stringify(res, null, 2) + '\n');
    } else if (Array.isArray(res)) {
      for (const s of res) {
        io.stdout.write(`${s.enabled ? '[on]' : '[off]'} ${s.name}: ${s.description}\n`);
      }
    } else {
      io.stdout.write(`Updated enabled skills: ${res.enabledSkills.join(', ')}\n`);
    }
    return 0;
  }

  if (cmd === 'resolve') {
    const taskDesc = positionals.slice(1).join(' ').trim();
    if (!taskDesc) {
      io.stderr.write('Error: pact resolve requires a task description.\n');
      return 2;
    }
    const maxFiles = values['max-files'] ? Number.parseInt(String(values['max-files']), 10) : undefined;
    const manifest = resolveContext(cwd, taskDesc, {
      maxFiles,
      write: Boolean(values.write)
    });
    if (values.json) {
      io.stdout.write(JSON.stringify(manifest, null, 2) + '\n');
    } else {
      io.stdout.write(toManifestYaml(manifest));
    }
    return 0;
  }

  if (cmd === 'doctor') {
    const report = runDoctor(cwd, { strict: Boolean(values.strict) });
    if (values.json) {
      io.stdout.write(JSON.stringify(report, null, 2) + '\n');
    } else {
      io.stdout.write(`Pact Doctor status: ${report.status.toUpperCase()}\n`);
      io.stdout.write(`Tools: ${[...report.runtime.required, ...report.runtime.optional].map((t) => `${t.command}=${t.state}`).join(', ')}\n`);
      if (report.env_vars.length > 0) {
        io.stdout.write(`Env vars: ${report.env_vars.map((e) => `${e.name}=${e.state}`).join(', ')}\n`);
      }
      io.stdout.write(`.env safety: ${report.env_gitignore.detail}\n`);
      io.stdout.write(`Stale memories (>90d): ${report.stale_memories.length}\n`);
      io.stdout.write(`Integrity errors: ${report.integrity.errors.length}\n`);
    }
    return report.ok ? 0 : 1;
  }

  if (cmd === 'check') {
    const report = checkKit(cwd);
    if (report.errors.length > 0) {
      io.stderr.write('Pact integrity check failed:\n- ' + report.errors.join('\n- ') + '\n');
      return 1;
    }
    io.stdout.write(`Pact integrity check passed (${report.checkedFiles} files verified).\n`);
    return 0;
  }

  if (cmd === 'mcp') {
    startServer({
      gateway: Boolean(values.gateway),
      profile: values.profile ? String(values.profile) : undefined,
      rootDir: cwd
    });
    return null;
  }

  io.stderr.write(`Unknown command: ${cmd}\n` + helpText() + '\n');
  return 2;
}

if (require.main === module) {
  const code = runCli();
  if (typeof code === 'number') process.exit(code);
}

module.exports = {
  runCli
};
