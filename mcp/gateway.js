const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { resolveEnabledServers } = require('../lib/cli/plugin');

const KIT_ROOT = path.resolve(__dirname, '..');

const DEFAULT_TIMEOUT_MS = Number.parseInt(process.env.PACT_GATEWAY_TIMEOUT_MS || '3000', 10) || 3000;

function expandEnv(envSpec) {
  if (!envSpec || typeof envSpec !== 'object') return process.env;
  const out = { ...process.env };
  for (const [key, val] of Object.entries(envSpec)) {
    if (typeof val !== 'string') continue;
    const match = val.match(/^\$\{([A-Z0-9_]+)\}$/);
    if (match) {
      if (Object.prototype.hasOwnProperty.call(process.env, match[1])) {
        out[key] = process.env[match[1]];
      }
    } else {
      out[key] = val;
    }
  }
  return out;
}

class ChildMcpClient {
  constructor(name, def, cwd, timeoutMs = DEFAULT_TIMEOUT_MS) {
    this.name = name;
    this.def = def;
    this.cwd = cwd;
    this.timeoutMs = timeoutMs;
    this.child = null;
    this.nextId = 1;
    this.pending = new Map();
    this.buffer = '';
    this.closed = false;
  }

  startProcess() {
    const command = this.def.command;
    const args = Array.isArray(this.def.args) ? this.def.args : [];
    const env = expandEnv(this.def.env);

    const isWinCmd = process.platform === 'win32' && (command === 'npx' || command === 'npm');
    const spawnCmd = isWinCmd ? (process.env.ComSpec || 'cmd.exe') : command;
    const spawnArgs = isWinCmd ? ['/d', '/c', command, ...args] : args;

    this.child = spawn(spawnCmd, spawnArgs, {
      cwd: this.cwd,
      env,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (chunk) => {
      this.buffer += chunk;
      const lines = this.buffer.split(/\r?\n/);
      this.buffer = lines.pop();
      for (const line of lines) {
        this.handleStdoutLine(line);
      }
    });

    if (this.child.stderr) {
      this.child.stderr.resume();
    }

    if (this.child.stdin) {
      this.child.stdin.on('error', () => {});
    }

    this.child.on('error', (err) => {
      this.rejectAll(err);
    });

    this.child.on('exit', (code) => {
      this.rejectAll(new Error(`Plugin '${this.name}' exited (${code})`));
    });
  }

  handleStdoutLine(line) {
    if (!line.trim()) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch (_e) {
      return;
    }
    if (msg && msg.id !== undefined && this.pending.has(msg.id)) {
      const entry = this.pending.get(msg.id);
      this.pending.delete(msg.id);
      clearTimeout(entry.timer);
      if (msg.error) {
        entry.reject(new Error(msg.error.message || 'Child MCP error'));
      } else {
        entry.resolve(msg.result);
      }
    }
  }

  rejectAll(err) {
    for (const [id, entry] of this.pending.entries()) {
      clearTimeout(entry.timer);
      entry.reject(err);
      this.pending.delete(id);
    }
  }

  request(method, params = {}) {
    if (this.closed || !this.child || !this.child.stdin) {
      return Promise.reject(new Error(`Plugin '${this.name}' is not running`));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Plugin '${this.name}' timed out on ${method}`));
      }, this.timeoutMs);

      this.pending.set(id, { resolve, reject, timer });
      try {
        this.child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
      } catch (e) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(e);
      }
    });
  }

  notify(method, params = {}) {
    if (this.closed || !this.child || !this.child.stdin) return;
    try {
      this.child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
    } catch (_e) {
      // Ignore write errors on closing stream.
    }
  }

  async connect() {
    this.startProcess();
    await this.request('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'pact-gateway', version: '2.0.0-alpha.0' }
    });
    this.notify('notifications/initialized', {});
    const listRes = await this.request('tools/list', {});
    return Array.isArray(listRes && listRes.tools) ? listRes.tools : [];
  }

  close() {
    this.closed = true;
    this.rejectAll(new Error('Gateway closed'));
    if (this.child) {
      try {
        if (this.child.stdin) this.child.stdin.end();
        this.child.kill();
      } catch (_e) {
        // Process already exited.
      }
    }
  }
}

function createGateway({ rootDir, profile, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const clients = new Map();
  const pluginStates = new Map();
  const routedTools = new Map();
  let startPromise = null;

  async function start() {
    if (startPromise) return startPromise;

    startPromise = (async () => {
      const pluginsHub = fs.existsSync(path.join(rootDir, 'plugins')) ? rootDir : KIT_ROOT;
      const resolved = resolveEnabledServers(pluginsHub, { profile, mode: 'compiled' });
      const entries = Object.entries(resolved.servers).filter(([name]) => name !== 'pact-governance');

      await Promise.all(
        entries.map(async ([name, def]) => {
          if (def.url && !def.command) {
            pluginStates.set(name, {
              gatewayState: 'REMOTE_COMPILED_ONLY',
              reason: 'Remote HTTP MCP server; use compiled harness config with OAuth',
              toolCount: 0
            });
            return;
          }
          const client = new ChildMcpClient(name, def, rootDir, timeoutMs);
          try {
            const tools = await client.connect();
            clients.set(name, client);
            pluginStates.set(name, { gatewayState: 'AVAILABLE', toolCount: tools.length });
            for (const tool of tools) {
              const namespaced = `${name}__${tool.name}`;
              routedTools.set(namespaced, {
                pluginName: name,
                rawName: tool.name,
                definition: {
                  name: namespaced,
                  description: `[${name}] ${tool.description || ''}`.trim(),
                  inputSchema: tool.inputSchema || { type: 'object', properties: {} }
                }
              });
            }
          } catch (err) {
            client.close();
            pluginStates.set(name, {
              gatewayState: 'UNAVAILABLE',
              reason: err.message || 'failed to connect',
              toolCount: 0
            });
          }
        })
      );
    })();

    return startPromise;
  }

  function listTools() {
    return Array.from(routedTools.values()).map((entry) => entry.definition);
  }

  function hasTool(namespacedName) {
    return routedTools.has(namespacedName);
  }

  async function callTool(namespacedName, args) {
    const entry = routedTools.get(namespacedName);
    if (!entry) {
      return { ok: false, message: 'Tool not found in gateway: ' + namespacedName };
    }
    const client = clients.get(entry.pluginName);
    if (!client) {
      return { ok: false, message: `Plugin '${entry.pluginName}' is UNAVAILABLE` };
    }
    try {
      const result = await client.request('tools/call', {
        name: entry.rawName,
        arguments: args || {}
      });
      return { ok: true, result };
    } catch (err) {
      return { ok: false, message: `Plugin '${entry.pluginName}' call failed: ${err.message}` };
    }
  }

  function getPluginStates() {
    const out = {};
    for (const [k, v] of pluginStates.entries()) {
      out[k] = v;
    }
    return out;
  }

  function close() {
    for (const client of clients.values()) {
      client.close();
    }
    clients.clear();
  }

  return {
    start,
    listTools,
    hasTool,
    callTool,
    getPluginStates,
    close
  };
}

module.exports = {
  createGateway
};
