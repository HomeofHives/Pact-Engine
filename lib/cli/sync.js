const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readJsonSafe } = require('./fs-helpers');
const { loadHubConfig, resolveEnabledServers } = require('./plugin');
const { listSkills } = require('./skill');
const { serializeCodexMcpToml } = require('./toml');

const VALID_TARGETS = new Set(['antigravity', 'claude', 'codex', 'opencode']);

/**
 * Parse target harness list from array, `'all'`, or comma-separated string.
 * @param {string | string[] | undefined} rawTargets
 * @returns {string[]}
 */
function normalizeTargets(rawTargets) {
  if (!rawTargets) return ['antigravity'];
  if (String(rawTargets).trim().toLowerCase() === 'all') {
    return ['antigravity', 'claude', 'codex', 'opencode'];
  }
  const list = Array.isArray(rawTargets) ? rawTargets : String(rawTargets).split(',');
  const out = [];
  for (const item of list) {
    const t = item.trim().toLowerCase();
    const mapped =
      t === 'claude-code' ? 'claude' :
      t === 'antigravity-cli' ? 'antigravity' :
      t === 'codex-cli' ? 'codex' :
      t === 'opencode-cli' ? 'opencode' : t;
    if (VALID_TARGETS.has(mapped) && !out.includes(mapped)) {
      out.push(mapped);
    }
  }
  return out.length > 0 ? out : ['antigravity'];
}

function copyFilteredSkills(srcSkillsDir, dstSkillsDir, enabledSkillNames) {
  if (fs.existsSync(dstSkillsDir)) {
    fs.rmSync(dstSkillsDir, { recursive: true, force: true });
  }
  fs.mkdirSync(dstSkillsDir, { recursive: true });

  const entries = fs.readdirSync(srcSkillsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const srcPath = path.join(srcSkillsDir, entry.name);
    const dstPath = path.join(dstSkillsDir, entry.name);
    if (entry.isDirectory()) {
      if (enabledSkillNames && !enabledSkillNames.has(entry.name)) continue;
      copyFilteredSkills(srcPath, dstPath, null);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function backupIfGlobal(scope, homeDir, targetPath) {
  if (scope !== 'global' || !fs.existsSync(targetPath)) return;
  const backupDir = path.join(homeDir, '.pact', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const flat = path.basename(targetPath).replace(/[^a-zA-Z0-9._-]/g, '_');
  const suffix = `${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  fs.copyFileSync(targetPath, path.join(backupDir, `${flat}_${suffix}.bak`));
}

function mergeServersJson(filePath, rootKey, servers, prevManagedKeys, opts) {
  backupIfGlobal(opts.scope, opts.homeDir, filePath);
  const existing = readJsonSafe(filePath) || {};
  const nextSection = opts.exclusive ? {} : { ...(existing[rootKey] || {}) };
  if (!opts.exclusive) {
    for (const oldKey of prevManagedKeys) {
      delete nextSection[oldKey];
    }
    for (const key of Object.keys(servers)) {
      delete nextSection[key];
    }
    if (opts.scope === 'global' && (servers['pact-governance'] || servers.pact)) {
      delete nextSection['kit-governance'];
    }
  }
  Object.assign(nextSection, servers);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify({ ...existing, [rootKey]: nextSection }, null, 2) + '\n', 'utf8');
}

function convertToOpenCodeServers(servers) {
  const converted = {};
  for (const [name, def] of Object.entries(servers)) {
    if (def.url && !def.command) {
      const entry = { type: 'remote', url: def.url, enabled: true };
      if (def.headers && typeof def.headers === 'object') entry.headers = def.headers;
      converted[name] = entry;
      continue;
    }
    const cmd = [def.command, ...(Array.isArray(def.args) ? def.args : [])].filter(Boolean);
    const entry = { type: 'local', command: cmd, enabled: true };
    if (def.env && typeof def.env === 'object') {
      entry.environment = def.env;
    }
    converted[name] = entry;
  }
  return converted;
}

function convertToClaudeServers(servers) {
  const converted = {};
  for (const [name, def] of Object.entries(servers)) {
    if (def.url && !def.command) {
      const entry = { type: 'http', url: def.url };
      if (def.headers && typeof def.headers === 'object') entry.headers = def.headers;
      converted[name] = entry;
    } else {
      converted[name] = def;
    }
  }
  return converted;
}

function convertToAntigravityServers(servers) {
  const converted = {};
  for (const [name, def] of Object.entries(servers)) {
    if (def.url && !def.command) {
      const entry = { serverUrl: def.url };
      if (def.headers && typeof def.headers === 'object') entry.headers = def.headers;
      converted[name] = entry;
    } else {
      converted[name] = def;
    }
  }
  return converted;
}

function renderCodexSkillsIndex(rootDir, enabledSkillNames) {
  const skills = listSkills(rootDir).filter((s) => !enabledSkillNames || enabledSkillNames.has(s.name));
  const lines = [
    '# Pact Skills Index for Codex',
    '',
    'Invoke Pact skills via `.agents/skills/<name>/SKILL.md` or MCP tool `pact_load_skill`.',
    ''
  ];
  for (const s of skills) {
    lines.push(`- **${s.name}**: ${s.description || 'See SKILL.md'} (\`skills/${s.name}/SKILL.md\`)`);
  }
  lines.push('');

  const agentsDir = path.join(rootDir, 'agents');
  if (fs.existsSync(agentsDir)) {
    const agentFiles = fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort();
    if (agentFiles.length > 0) {
      lines.push('## Specialized Sub-Agents', '');
      lines.push('Invoke specialist personas via `.agents/agents/<name>.md`:');
      lines.push('');
      for (const f of agentFiles) {
        const name = f.replace(/\.md$/, '');
        lines.push(`- **${name}**: (\`.agents/agents/${f}\`)`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

/**
 * Compile canonical skills/, plugins/, and pact.config.json into native harness configs.
 * Supports project and global scopes, compiled and gateway MCP modes, and lockfile cleanup.
 * @param {string} [rootDir]
 * @param {{ targets?: string | string[], scope?: string, mode?: string, profile?: string, exclusive?: boolean, homeDir?: string }} [opts]
 */
function syncHarness(rootDir = path.resolve(__dirname, '..', '..'), opts = {}) {
  const absRoot = path.resolve(rootDir);
  const config = loadHubConfig(absRoot);
  const scope = opts.scope || config.scope || 'project';
  const mode = opts.mode || config.mcpMode || 'compiled';
  const profile = opts.profile || config.activeProfile || 'full';
  const exclusive = opts.exclusive !== undefined ? Boolean(opts.exclusive) : Boolean(config.exclusive);
  const homeDir = opts.homeDir ? path.resolve(opts.homeDir) : os.homedir();
  const targets = normalizeTargets(opts.targets);

  const skillsSrc = path.join(absRoot, 'skills');
  if (!fs.existsSync(skillsSrc)) {
    throw new Error('Missing canonical skills directory: ' + skillsSrc);
  }

  const enabledSkillNames = Array.isArray(config.enabledSkills) ? new Set(config.enabledSkills) : null;
  let effectiveSkills = enabledSkillNames;
  if (profile !== 'full' && config.profiles && config.profiles[profile] && Array.isArray(config.profiles[profile].skills)) {
    const profileSkillSet = new Set(config.profiles[profile].skills);
    effectiveSkills = enabledSkillNames
      ? new Set([...enabledSkillNames].filter((s) => profileSkillSet.has(s)))
      : profileSkillSet;
  }
  const resolved = resolveEnabledServers(absRoot, { profile, mode, scope });
  const servers = resolved.servers;

  // Keep harnesses/mcp_servers.json derived when compiling full project profile from plugins/.
  if (scope === 'project' && mode === 'compiled' && profile === 'full' && resolved.plugins.length > 0) {
    const derivedPath = path.join(absRoot, 'harnesses', 'mcp_servers.json');
    if (fs.existsSync(path.join(absRoot, 'harnesses'))) {
      fs.writeFileSync(derivedPath, JSON.stringify({ mcpServers: servers }, null, 2) + '\n', 'utf8');
    }
  }

  const lockPath =
    scope === 'global'
      ? path.join(homeDir, '.pact', '.pact-lock.json')
      : path.join(absRoot, '.pact-lock.json');
  const prevLock = readJsonSafe(lockPath) || { managedServers: [] };
  const prevManaged = Array.isArray(prevLock.managedServers) ? prevLock.managedServers : [];

  const written = [];
  const mergeOpts = { scope, homeDir, exclusive };

  if (targets.includes('antigravity')) {
    const skillsDst =
      scope === 'global'
        ? path.join(homeDir, '.gemini', 'skills')
        : path.join(absRoot, '.agents', 'skills');
    const mcpDst =
      scope === 'global'
        ? path.join(homeDir, '.gemini', 'config', 'mcp_config.json')
        : path.join(absRoot, '.agents', 'mcp_config.json');

    const antigravityServers = convertToAntigravityServers(servers);
    copyFilteredSkills(skillsSrc, skillsDst, effectiveSkills);
    const canonicalAgentsSrc = path.join(absRoot, 'agents');
    if (fs.existsSync(canonicalAgentsSrc)) {
      const agentsDst =
        scope === 'global'
          ? path.join(homeDir, '.gemini', 'config', 'plugins', 'ecc', 'agents')
          : path.join(absRoot, '.agents', 'agents');
      fs.mkdirSync(agentsDst, { recursive: true });
      for (const f of fs.readdirSync(canonicalAgentsSrc)) {
        if (f.endsWith('.md')) {
          fs.copyFileSync(path.join(canonicalAgentsSrc, f), path.join(agentsDst, f));
        }
      }
    }
    mergeServersJson(mcpDst, 'mcpServers', antigravityServers, prevManaged, mergeOpts);
    if (scope === 'global') {
      const legacyMcpDst = path.join(homeDir, '.gemini', 'antigravity', 'config', 'mcp_config.json');
      if (fs.existsSync(legacyMcpDst)) {
        mergeServersJson(legacyMcpDst, 'mcpServers', antigravityServers, prevManaged, mergeOpts);
      }
    }
    written.push(
      scope === 'global' ? '~/.gemini/skills' : '.agents/skills',
      scope === 'global' ? '~/.gemini/config/mcp_config.json' : '.agents/mcp_config.json'
    );
  }

  if (targets.includes('claude')) {
    const skillsDst =
      scope === 'global'
        ? path.join(homeDir, '.claude', 'skills')
        : path.join(absRoot, '.claude', 'skills');
    const mcpDst =
      scope === 'global'
        ? path.join(homeDir, '.claude.json')
        : path.join(absRoot, '.mcp.json');

    copyFilteredSkills(skillsSrc, skillsDst, effectiveSkills);
    const canonicalAgentsSrc = path.join(absRoot, 'agents');
    if (fs.existsSync(canonicalAgentsSrc)) {
      const agentsDst =
        scope === 'global'
          ? path.join(homeDir, '.claude', 'agents')
          : path.join(absRoot, '.claude', 'agents');
      fs.mkdirSync(agentsDst, { recursive: true });
      for (const f of fs.readdirSync(canonicalAgentsSrc)) {
        if (f.endsWith('.md')) {
          fs.copyFileSync(path.join(canonicalAgentsSrc, f), path.join(agentsDst, f));
        }
      }
    }
    mergeServersJson(mcpDst, 'mcpServers', convertToClaudeServers(servers), prevManaged, mergeOpts);
    written.push(
      scope === 'global' ? '~/.claude/skills' : '.claude/skills',
      scope === 'global' ? '~/.claude.json' : '.mcp.json'
    );
  }

  if (targets.includes('codex')) {
    const codexDir =
      scope === 'global'
        ? path.join(homeDir, '.codex')
        : path.join(absRoot, '.codex');
    const tomlPath = path.join(codexDir, 'config.toml');
    const skillsIndexPath = path.join(codexDir, 'skills.md');

    backupIfGlobal(scope, homeDir, tomlPath);
    const existingToml = fs.existsSync(tomlPath) ? fs.readFileSync(tomlPath, 'utf8') : '';
    const nextToml = serializeCodexMcpToml(servers, existingToml, { exclusive });
    fs.mkdirSync(codexDir, { recursive: true });
    fs.writeFileSync(tomlPath, nextToml, 'utf8');
    fs.writeFileSync(skillsIndexPath, renderCodexSkillsIndex(absRoot, effectiveSkills), 'utf8');

    if (scope === 'project' && !targets.includes('antigravity')) {
      copyFilteredSkills(skillsSrc, path.join(absRoot, '.agents', 'skills'), effectiveSkills);
    }

    written.push(
      scope === 'global' ? '~/.codex/config.toml' : '.codex/config.toml',
      scope === 'global' ? '~/.codex/skills.md' : '.codex/skills.md'
    );
  }

  if (targets.includes('opencode')) {
    const openCodeDst =
      scope === 'global'
        ? path.join(homeDir, '.config', 'opencode', 'opencode.json')
        : path.join(absRoot, 'opencode.json');

    const openCodeServers = convertToOpenCodeServers(servers);
    mergeServersJson(openCodeDst, 'mcp', openCodeServers, prevManaged, mergeOpts);
    const canonicalAgentsSrc = path.join(absRoot, 'agents');
    if (fs.existsSync(canonicalAgentsSrc)) {
      const openCodeAgentsDst =
        scope === 'global'
          ? path.join(homeDir, '.config', 'opencode', 'agents')
          : path.join(absRoot, '.opencode', 'agents');
      fs.mkdirSync(openCodeAgentsDst, { recursive: true });
      for (const f of fs.readdirSync(canonicalAgentsSrc)) {
        if (f.endsWith('.md')) {
          fs.copyFileSync(path.join(canonicalAgentsSrc, f), path.join(openCodeAgentsDst, f));
        }
      }
    }
    written.push(scope === 'global' ? '~/.config/opencode/opencode.json' : 'opencode.json');
  }

  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  fs.writeFileSync(
    lockPath,
    JSON.stringify({ updatedAt: new Date().toISOString(), mode, profile, managedServers: Object.keys(servers).sort() }, null, 2) + '\n',
    'utf8'
  );

  return { targets, scope, mode, profile, written };
}

module.exports = {
  normalizeTargets,
  convertToAntigravityServers,
  syncHarness
};
