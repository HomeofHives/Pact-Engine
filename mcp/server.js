const { spawnSync } = require('child_process');
const path = require('path');

function invokeTool(toolName, args, id) {
  let scriptName = null;
  if (toolName === 'read_file') {
    scriptName = 'safe-reader.js';
  } else if (toolName === 'write_file') {
    scriptName = 'safe-writer.js';
  } else {
    console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32601, message: 'Tool not found: ' + toolName }, id }));
    return;
  }

  const toolPath = path.join(__dirname, 'tools', scriptName);
  const payload = JSON.stringify({
    jsonrpc: '2.0',
    method: toolName,
    params: args || {},
    id: id
  });

  const res = spawnSync(process.execPath, [toolPath, payload], { encoding: 'utf8' });
  if (res.stdout && res.stdout.trim()) {
    console.log(res.stdout.trim());
  } else if (res.error) {
    console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Tool execution failed: ' + res.error.message }, id }));
  } else {
    console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message: 'Tool produced no output' }, id }));
  }
}

function handleLine(line) {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch (e) {
    console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32700, message: 'Parse error: invalid JSON' }, id: null }));
    return;
  }
  const id = req.id !== undefined ? req.id : null;
  if (req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32600, message: 'Invalid Request: expected JSON-RPC 2.0 with method' }, id }));
    return;
  }

  if (req.method === 'tools/list') {
    const result = {
      tools: [
        {
          name: 'read_file',
          description: 'Safely reads a file from the repository.',
          inputSchema: {
            type: 'object',
            properties: {
              filepath: { type: 'string' }
            },
            required: ['filepath']
          }
        },
        {
          name: 'write_file',
          description: 'Safely writes a file, enforcing strict directory boundaries and backups.',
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
        }
      ]
    };
    console.log(JSON.stringify({ jsonrpc: '2.0', result, id }));
    return;
  }

  if (req.method === 'tools/call') {
    const toolName = req.params && req.params.name;
    const toolArgs = (req.params && req.params.arguments) || {};
    if (!toolName) {
      console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32602, message: 'Invalid params: missing tool name' }, id }));
      return;
    }
    invokeTool(toolName, toolArgs, id);
    return;
  }

  if (req.method === 'read_file' || req.method === 'write_file') {
    invokeTool(req.method, req.params, id);
    return;
  }

  console.log(JSON.stringify({ jsonrpc: '2.0', error: { code: -32601, message: 'Method not found: ' + req.method }, id }));
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  const lines = buffer.split(/\r?\n/);
  buffer = lines.pop();
  for (const line of lines) handleLine(line);
});
process.stdin.on('end', () => {
  if (buffer.trim()) handleLine(buffer);
});
process.stdin.resume();
