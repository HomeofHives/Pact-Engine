const BEGIN_MARKER = '# BEGIN PACT MANAGED MCP';
const END_MARKER = '# END PACT MANAGED MCP';

/**
 * Escape a string as a TOML basic string literal.
 * @param {string} val
 * @returns {string}
 */
function escapeTomlString(val) {
  return String(val)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
}

function formatTomlKey(key) {
  return /^[A-Za-z0-9_-]+$/.test(key) ? key : `"${escapeTomlString(key)}"`;
}

function renderManagedBlock(servers) {
  const lines = [BEGIN_MARKER];
  const names = Object.keys(servers || {}).sort();

  for (const name of names) {
    const def = servers[name];
    if (!def || (!def.command && !def.url)) continue;
    const key = formatTomlKey(name);
    lines.push(`[mcp_servers.${key}]`);
    if (def.url && !def.command) {
      lines.push(`url = "${escapeTomlString(def.url)}"`);
    } else {
      lines.push(`command = "${escapeTomlString(def.command)}"`);
      const args = Array.isArray(def.args) ? def.args : [];
      const argsLiteral = args.map((a) => `"${escapeTomlString(a)}"`).join(', ');
      lines.push(`args = [${argsLiteral}]`);

      if (def.env && typeof def.env === 'object' && Object.keys(def.env).length > 0) {
        lines.push(`[mcp_servers.${key}.env]`);
        for (const envKey of Object.keys(def.env).sort()) {
          lines.push(`${formatTomlKey(envKey)} = "${escapeTomlString(def.env[envKey])}"`);
        }
      }
    }
    lines.push('');
  }

  lines.push(END_MARKER);
  return lines.join('\n') + '\n';
}

/**
 * Render Codex CLI .codex/config.toml preserving user entries outside Pact's managed block.
 * @param {Record<string, any>} servers
 * @param {string} [existingToml]
 * @param {{ exclusive?: boolean }} [opts]
 * @returns {string}
 */
function serializeCodexMcpToml(servers, existingToml = '', opts = {}) {
  const block = renderManagedBlock(servers);
  if (opts.exclusive || !existingToml.trim()) {
    return block;
  }

  const normalized = existingToml.replace(/\r\n/g, '\n');
  const startIdx = normalized.indexOf(BEGIN_MARKER);
  const endIdx = normalized.indexOf(END_MARKER);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = normalized.slice(0, startIdx).replace(/\n+$/, '');
    const after = normalized.slice(endIdx + END_MARKER.length).replace(/^\n+/, '');
    const parts = [before, block.trimEnd(), after].filter(Boolean);
    return parts.join('\n\n') + '\n';
  }

  return normalized.trimEnd() + '\n\n' + block;
}

module.exports = {
  BEGIN_MARKER,
  END_MARKER,
  escapeTomlString,
  serializeCodexMcpToml
};
