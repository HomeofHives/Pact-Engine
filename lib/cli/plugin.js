const fs = require('node:fs');
const path = require('node:path');
const { readJsonSafe } = require('./fs-helpers');

const KIT_ROOT = path.resolve(__dirname, '..', '..');

const SECRET_VALUE_RE = /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{16,}|fc-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})\b/;

const DEFAULT_HUB_CONFIG = {
  schemaVersion: 2,
  scope: 'project',
  activeProfile: 'full',
  mcpMode: 'compiled',
  exclusive: false
};

/**
 * Load pact.config.json with defaults when absent.
 * @param {string} rootDir
 */
function loadHubConfig(rootDir) {
  const cfgPath = path.join(rootDir, 'pact.config.json');
  const parsed = readJsonSafe(cfgPath);
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_HUB_CONFIG, exists: false, path: cfgPath };
  }
  return { ...DEFAULT_HUB_CONFIG, ...parsed, exists: true, path: cfgPath };
}

/**
 * Discover all plugin manifests under plugins/<name>/plugin.json.
 * @param {string} rootDir
 */
function loadPlugins(rootDir) {
  const pluginsDir = path.join(rootDir, 'plugins');
  if (!fs.existsSync(pluginsDir)) return [];

  const entries = fs.readdirSync(pluginsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const out = [];
  for (const entry of entries) {
    const manifestPath = path.join(pluginsDir, entry.name, 'plugin.json');
    const data = readJsonSafe(manifestPath);
    if (!data) continue;
    out.push({
      name: entry.name,
      manifestPath,
      data
    });
  }
  return out;
}

/**
 * Resolve enabled MCP server definitions from plugins/ + pact.config.json.
 * Supports both `compiled` (per-plugin servers) and `gateway` (single `pact` gateway entry).
 * @param {string} rootDir
 * @param {{ profile?: string, mode?: string }} [opts]
 */
function resolveEnabledServers(rootDir, opts = {}) {
  const config = loadHubConfig(rootDir);
  const profile = opts.profile || config.activeProfile || 'full';
  const mode = opts.mode || config.mcpMode || 'compiled';
  const isGlobal = opts.scope === 'global';
  const plugins = loadPlugins(rootDir);

  const enabledList = Array.isArray(config.enabledPlugins) ? new Set(config.enabledPlugins) : null;
  const selected = plugins.filter((p) => {
    if (enabledList && !enabledList.has(p.name)) return false;
    if (profile === 'full') return true;
    const profiles = Array.isArray(p.data.profiles) ? p.data.profiles : ['full'];
    return profiles.includes(profile) || p.name === 'pact-governance';
  });

  if (mode === 'gateway') {
    const localBin = path.join(rootDir, 'bin', 'pact.js');
    const kitBin = path.join(KIT_ROOT, 'bin', 'pact.js');
    const hasLocalBin = fs.existsSync(localBin);
    let gatewayDef;
    if (isGlobal) {
      const absBin = hasLocalBin ? localBin : kitBin;
      gatewayDef = fs.existsSync(absBin)
        ? { command: 'node', args: [absBin, 'mcp', '--gateway', '--profile', profile] }
        : { command: 'npx', args: ['-y', 'pact-cli', 'mcp', '--gateway', '--profile', profile] };
    } else {
      gatewayDef = hasLocalBin
        ? { command: 'node', args: ['bin/pact.js', 'mcp', '--gateway', '--profile', profile] }
        : { command: 'npx', args: ['-y', 'pact-cli', 'mcp', '--gateway', '--profile', profile] };
    }
    return {
      mode: 'gateway',
      profile,
      plugins: selected,
      servers: { pact: gatewayDef }
    };
  }

  const servers = {};
  for (const p of selected) {
    if (p.data.mcp && (p.data.mcp.command || p.data.mcp.url)) {
      if (p.name === 'pact-governance' && isGlobal) {
        const localServer = path.join(rootDir, 'mcp', 'server.js');
        const absServer = fs.existsSync(localServer) ? localServer : path.join(KIT_ROOT, 'mcp', 'server.js');
        servers[p.name] = { ...p.data.mcp, args: [absServer] };
      } else {
        servers[p.name] = p.data.mcp;
      }
    }
  }

  if (Object.keys(servers).length === 0) {
    const legacy = readJsonSafe(path.join(rootDir, 'harnesses', 'mcp_servers.json'));
    if (legacy && legacy.mcpServers) {
      Object.assign(servers, legacy.mcpServers);
    }
  }

  return {
    mode: 'compiled',
    profile,
    plugins: selected,
    servers
  };
}

/**
 * Verify provenance, pinned versions, and secret absence across plugins and pact.config.json.
 * @param {string} rootDir
 * @returns {{ errors: string[], pluginsChecked: number }}
 */
function verifyPlugins(rootDir) {
  const errors = [];
  const plugins = loadPlugins(rootDir);

  for (const p of plugins) {
    const d = p.data;
    if (!d.source) errors.push(`Plugin '${p.name}' missing source provenance field`);
    if (!d.license) errors.push(`Plugin '${p.name}' missing license field`);
    if (d.mcp && d.mcp.url) {
      const url = String(d.mcp.url);
      if (!/^https:\/\//.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(url)) {
        errors.push(`Plugin '${p.name}' remote MCP url must use https:// (got ${url})`);
      }
    }
    const args = Array.isArray(d.mcp && d.mcp.args) ? d.mcp.args : [];
    for (const arg of args) {
      if (typeof arg === 'string' && arg.includes('@latest')) {
        errors.push(`Plugin '${p.name}' uses unpinned @latest tag in mcp.args`);
      }
      if (typeof arg === 'string' && SECRET_VALUE_RE.test(arg)) {
        errors.push(`Plugin '${p.name}' contains possible literal secret in mcp.args`);
      }
    }
    const env = (d.mcp && d.mcp.env) || {};
    for (const [k, v] of Object.entries(env)) {
      if (typeof v === 'string' && !/^\$\{[A-Z0-9_]+\}$/.test(v) && SECRET_VALUE_RE.test(v)) {
        errors.push(`Plugin '${p.name}' contains possible literal secret in mcp.env.${k}`);
      }
    }
    const headers = (d.mcp && d.mcp.headers) || {};
    for (const [k, v] of Object.entries(headers)) {
      if (typeof v === 'string' && !/^\$\{[A-Z0-9_]+\}$/.test(v) && SECRET_VALUE_RE.test(v)) {
        errors.push(`Plugin '${p.name}' contains possible literal secret in mcp.headers.${k}`);
      }
    }
  }

  const cfgPath = path.join(rootDir, 'pact.config.json');
  if (fs.existsSync(cfgPath)) {
    const raw = fs.readFileSync(cfgPath, 'utf8');
    if (SECRET_VALUE_RE.test(raw)) {
      errors.push('pact.config.json contains possible literal secret');
    }
  }

  return { errors, pluginsChecked: plugins.length };
}

/**
 * List, enable, or disable plugins inside pact.config.json.
 * @param {string} rootDir
 * @param {'list'|'enable'|'disable'|'verify'} action
 * @param {string} [name]
 */
function managePlugin(rootDir, action, name) {
  const plugins = loadPlugins(rootDir);
  const config = loadHubConfig(rootDir);

  if (action === 'list') {
    const enabledSet = Array.isArray(config.enabledPlugins)
      ? new Set(config.enabledPlugins)
      : new Set(plugins.map((p) => p.name));
    return plugins.map((p) => ({
      name: p.name,
      version: p.data.version || '0.0.0',
      enabled: enabledSet.has(p.name),
      profiles: p.data.profiles || []
    }));
  }

  if (action === 'verify') {
    return verifyPlugins(rootDir);
  }

  if (!name) throw new Error(`pact plugin ${action} requires a plugin name`);
  const exists = plugins.some((p) => p.name === name);
  if (!exists) throw new Error(`Unknown plugin: ${name}`);

  const current = Array.isArray(config.enabledPlugins)
    ? [...config.enabledPlugins]
    : plugins.map((p) => p.name);

  if (action === 'enable' && !current.includes(name)) {
    current.push(name);
  } else if (action === 'disable') {
    const idx = current.indexOf(name);
    if (idx !== -1) current.splice(idx, 1);
  }

  const next = {
    schemaVersion: config.schemaVersion || 2,
    scope: config.scope || 'project',
    activeProfile: config.activeProfile || 'full',
    mcpMode: config.mcpMode || 'compiled',
    exclusive: Boolean(config.exclusive),
    enabledPlugins: current,
    enabledSkills: Array.isArray(config.enabledSkills) ? config.enabledSkills : undefined
  };

  fs.writeFileSync(config.path, JSON.stringify(next, null, 2) + '\n', 'utf8');
  return { ok: true, enabledPlugins: current };
}

module.exports = {
  SECRET_VALUE_RE,
  loadHubConfig,
  loadPlugins,
  resolveEnabledServers,
  verifyPlugins,
  managePlugin
};
