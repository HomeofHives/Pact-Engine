const fs = require('node:fs');
const path = require('node:path');
const pkg = require('../package.json');
const { resolveEnabledServers } = require('../lib/cli/plugin');
const { listSkills, loadSkillPayload } = require('../lib/cli/skill');
const { createGateway } = require('./gateway');
const { readFileTool } = require('./tools/safe-reader');
const { writeFileTool } = require('./tools/safe-writer');

const KIT_ROOT = path.resolve(__dirname, '..');

function resolveHubDir(rootDir, subDir) {
  return fs.existsSync(path.join(rootDir, subDir)) ? rootDir : KIT_ROOT;
}

function inspectAuthEnvStates(def) {
  const states = {};
  if (def && def.env && typeof def.env === 'object') {
    for (const [k, v] of Object.entries(def.env)) {
      const match = typeof v === 'string' ? v.match(/^\$\{([A-Z0-9_]+)\}$/) : null;
      const varName = match ? match[1] : k;
      states[varName] =
        Object.prototype.hasOwnProperty.call(process.env, varName) && process.env[varName] !== ''
          ? 'SET'
          : 'MISSING';
    }
  }
  const args = Array.isArray(def && def.args) ? def.args : [];
  for (let i = 0; i < args.length - 1; i++) {
    if (args[i] === '-e' && /^[A-Z0-9_]+$/.test(args[i + 1])) {
      const varName = args[i + 1];
      states[varName] =
        Object.prototype.hasOwnProperty.call(process.env, varName) && process.env[varName] !== ''
          ? 'SET'
          : 'MISSING';
    }
  }
  return states;
}

function createCoreHandlers(ctx) {
  const skillsHub = resolveHubDir(ctx.rootDir, 'skills');
  const pluginsHub = resolveHubDir(ctx.rootDir, 'plugins');
  return {
    read_file: (args) => readFileTool(args, { rootDir: ctx.rootDir }),
    write_file: (args) => writeFileTool(args, { rootDir: ctx.rootDir }),
    pact_list_skills: () => {
      const skills = listSkills(skillsHub)
        .filter((s) => s.enabled)
        .map(({ name, description, enabled }) => ({ name, description, enabled }));
      return { ok: true, text: JSON.stringify(skills, null, 2) };
    },
    pact_load_skill: (args = {}) => {
      const res = loadSkillPayload(skillsHub, args.name, args.reference);
      if (!res.ok) {
        return { ok: false, code: -32602, message: res.error };
      }
      const refNote =
        res.references.length > 0 && !args.reference
          ? `\n\n<!-- available references: ${res.references.join(', ')} -->`
          : '';
      return { ok: true, text: res.content + refNote };
    },
    pact_list_plugins: () => {
      const resolved = resolveEnabledServers(pluginsHub, { profile: ctx.profile, mode: 'compiled' });
      const gwStates = ctx.gateway ? ctx.gateway.getPluginStates() : {};
      const list = resolved.plugins.map((p) => ({
        name: p.name,
        version: p.data.version || '0.0.0',
        profiles: p.data.profiles || [],
        enforcement: p.data.enforcement || '',
        envVars: inspectAuthEnvStates(p.data.mcp),
        gatewayState:
          p.name === 'pact-governance'
            ? 'AVAILABLE'
            : (gwStates[p.name] ? gwStates[p.name].gatewayState : ctx.gateway ? 'UNAVAILABLE' : 'COMPILED_ONLY')
      }));
      return { ok: true, text: JSON.stringify(list, null, 2) };
    }
  };
}

const TOOL_DEFINITIONS = [
  {
    name: 'read_file',
    description: 'Safely reads a UTF-8 file from the repository with containment and size limits.',
    inputSchema: {
      type: 'object',
      properties: {
        filepath: { type: 'string' },
        start_line: { type: 'integer', minimum: 1 },
        end_line: { type: 'integer', minimum: 1 },
        max_bytes: { type: 'integer', minimum: 1 }
      },
      required: ['filepath']
    }
  },
  {
    name: 'write_file',
    description: 'Safely writes a file, enforcing directory boundaries, protected paths, and backups.',
    inputSchema: {
      type: 'object',
      properties: {
        filepath: { type: 'string' },
        content: { type: 'string' },
        excluded_areas: {
          type: 'array',
          items: { type: 'string' }
        }
      },
      required: ['filepath', 'content']
    }
  },
  {
    name: 'pact_list_skills',
    description: 'List active Pact skills available in this workspace.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'pact_load_skill',
    description: 'Load a Pact skill SKILL.md or optional reference file by name.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        reference: { type: 'string' }
      },
      required: ['name']
    }
  },
  {
    name: 'pact_list_plugins',
    description: 'List active Pact plugins, profiles, env readiness (no values), and gateway status.',
    inputSchema: { type: 'object', properties: {} }
  }
];

function writeMsg(payload) {
  process.stdout.write(JSON.stringify(payload) + '\n');
}

function createDispatcher(opts = {}) {
  const rootDir = opts.rootDir ? path.resolve(opts.rootDir) : process.cwd();
  const gateway = opts.gateway ? createGateway({ rootDir, profile: opts.profile }) : null;
  const ctx = { rootDir, profile: opts.profile, gateway };
  const coreHandlers = createCoreHandlers(ctx);

  async function invokeTool(toolName, args, id, isMcpCall) {
    const handler = coreHandlers[toolName];
    if (handler) {
      const res = handler(args || {});
      if (!res.ok) {
        if (isMcpCall) {
          writeMsg({
            jsonrpc: '2.0',
            result: { isError: true, content: [{ type: 'text', text: res.message }] },
            id
          });
        } else {
          writeMsg({ jsonrpc: '2.0', error: { code: res.code, message: res.message }, id });
        }
        return;
      }
      const text = res.truncated ? res.text + '\n[truncated at max_bytes]' : res.text;
      writeMsg({ jsonrpc: '2.0', result: { content: [{ type: 'text', text }] }, id });
      return;
    }

    if (gateway) {
      await gateway.start();
      if (gateway.hasTool(toolName)) {
        const gwRes = await gateway.callTool(toolName, args || {});
        if (gwRes.ok) {
          writeMsg({ jsonrpc: '2.0', result: gwRes.result, id });
        } else {
          writeMsg({
            jsonrpc: '2.0',
            result: { isError: true, content: [{ type: 'text', text: gwRes.message }] },
            id
          });
        }
        return;
      }
    }

    writeMsg({ jsonrpc: '2.0', error: { code: -32601, message: 'Tool not found: ' + toolName }, id });
  }

  async function handleLine(line) {
    const clean = line.replace(/^\uFEFF/, '');
    if (!clean.trim()) return;

    let req;
    try {
      req = JSON.parse(clean);
    } catch (_e) {
      writeMsg({ jsonrpc: '2.0', error: { code: -32700, message: 'Parse error: invalid JSON' }, id: null });
      return;
    }

    const hasId = req && Object.prototype.hasOwnProperty.call(req, 'id') && req.id !== undefined;
    const id = hasId ? req.id : null;

    if (!req || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
      writeMsg({ jsonrpc: '2.0', error: { code: -32600, message: 'Invalid Request: expected JSON-RPC 2.0 with method' }, id });
      return;
    }

    // Per JSON-RPC 2.0, notifications have no id and must never receive a response.
    if (!hasId) {
      return;
    }

    if (req.method === 'initialize') {
      if (gateway) await gateway.start();
      const protocolVersion = (req.params && req.params.protocolVersion) || '2024-11-05';
      writeMsg({
        jsonrpc: '2.0',
        result: {
          protocolVersion,
          capabilities: { tools: {} },
          serverInfo: { name: 'pact-governance', version: pkg.version }
        },
        id
      });
      return;
    }

    if (req.method === 'ping') {
      writeMsg({ jsonrpc: '2.0', result: {}, id });
      return;
    }

    if (req.method === 'tools/list') {
      if (gateway) await gateway.start();
      const tools = gateway ? [...TOOL_DEFINITIONS, ...gateway.listTools()] : TOOL_DEFINITIONS;
      writeMsg({ jsonrpc: '2.0', result: { tools }, id });
      return;
    }

    if (req.method === 'tools/call') {
      const toolName = req.params && req.params.name;
      const toolArgs = (req.params && req.params.arguments) || {};
      if (!toolName) {
        writeMsg({ jsonrpc: '2.0', error: { code: -32602, message: 'Invalid params: missing tool name' }, id });
        return;
      }
      await invokeTool(toolName, toolArgs, id, true);
      return;
    }

    if (Object.prototype.hasOwnProperty.call(coreHandlers, req.method)) {
      await invokeTool(req.method, req.params, id, false);
      return;
    }

    writeMsg({ jsonrpc: '2.0', error: { code: -32601, message: 'Method not found: ' + req.method }, id });
  }

  function close() {
    if (gateway) gateway.close();
  }

  return { handleLine, close };
}

function startServer(opts = {}) {
  const dispatcher = createDispatcher(opts);
  let buffer = '';
  let queue = Promise.resolve();

  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop();
    for (const line of lines) {
      queue = queue.then(() => dispatcher.handleLine(line));
    }
  });
  process.stdin.on('end', () => {
    if (buffer.trim()) {
      queue = queue.then(() => dispatcher.handleLine(buffer));
    }
    queue.finally(() => dispatcher.close());
  });
  process.stdin.resume();
}

if (require.main === module) {
  startServer();
}

module.exports = {
  createDispatcher,
  startServer,
  TOOL_DEFINITIONS
};
