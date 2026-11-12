let buf = '';
process.stdin.setEncoding('utf8');

function reply(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

process.stdin.on('data', (chunk) => {
  buf += chunk;
  const lines = buf.split(/\r?\n/);
  buf = lines.pop();
  for (const line of lines) {
    if (!line.trim()) continue;
    const req = JSON.parse(line);
    if (req.id === undefined) continue;

    if (req.method === 'initialize') {
      reply({
        jsonrpc: '2.0',
        id: req.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'mock-tool', version: '1.0.0' }
        }
      });
    } else if (req.method === 'tools/list') {
      reply({
        jsonrpc: '2.0',
        id: req.id,
        result: {
          tools: [
            {
              name: 'echo',
              description: 'Echoes text from child MCP server',
              inputSchema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] }
            }
          ]
        }
      });
    } else if (req.method === 'tools/call') {
      if (req.params && req.params.name === 'echo') {
        const text = (req.params.arguments && req.params.arguments.text) || '';
        reply({
          jsonrpc: '2.0',
          id: req.id,
          result: { content: [{ type: 'text', text: 'mock-echo:' + text }] }
        });
      } else {
        reply({
          jsonrpc: '2.0',
          id: req.id,
          result: { isError: true, content: [{ type: 'text', text: 'unknown child tool' }] }
        });
      }
    }
  }
});
process.stdin.resume();
