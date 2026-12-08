const fs = require('node:fs');
const path = require('node:path');
const { normalizeText, walkFiles } = require('./fs-helpers');
const { verifyPlugins } = require('./plugin');
const { validateSkills } = require('./skill');
const { convertToAntigravityServers } = require('./sync');

const CHECK_IGNORED_DIRS = new Set(['.git', '.codegraph', '.ai', 'node_modules']);
const REPO_PREFIXES = [
  'docs/',
  'agents/',
  'workflows/',
  'prompts/',
  'templates/',
  'memories/',
  'harnesses/',
  'mcp/',
  'plugins/',
  'policies/',
  'skills/',
  '.agents/',
  'domains/',
  'capabilities/',
  'scripts/',
  'tests/',
  'bin/',
  'lib/'
];
const ROOT_FILES = new Set([
  'AGENTS.md',
  'README.md',
  'VERSION.md',
  'CHANGELOG.md',
  'LICENSE',
  'package.json',
  'start-mcp.cmd'
]);

/**
 * Check whether SKILL.md starts with YAML frontmatter containing name and description.
 * @param {string} content
 * @returns {boolean}
 */
function hasValidSkillFrontmatter(content) {
  const norm = normalizeText(content);
  const match = norm.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return false;
  const fm = match[1];
  return /^name:\s*\S+/m.test(fm) && /^description:\s*\S+/m.test(fm);
}

/**
 * Verify local repo references and markdown links inside Markdown documents.
 * @param {string} rootDir
 * @param {string[]} relFiles
 * @param {string[]} errors
 */
function checkBrokenMarkdownRefs(rootDir, relFiles, errors) {
  const codeRefRe = /`([a-zA-Z0-9_.\-/]+\.(?:md|js|json|yml|yaml|cmd)|[a-zA-Z0-9_.\-]+\/[a-zA-Z0-9_.\-/]+)`/g;
  const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;

  for (const rel of relFiles) {
    if (!rel.endsWith('.md')) continue;
    // Skip deep reference files inside imported third-party skills and subagents whose code examples cite target-app paths.
    if (rel.startsWith('skills/') || rel.startsWith('.agents/skills/') || rel.startsWith('.claude/skills/')) {
      const parts = rel.split('/');
      const skillName = (rel.startsWith('.agents/') || rel.startsWith('.claude/')) ? parts[2] : parts[1];
      if (skillName !== 'repo-audit' && skillName !== 'security-review' && skillName !== 'pr-description' && skillName !== 'vercel-frontend' && skillName !== 'fastify-backend' && skillName !== 'prisma-orm' && skillName !== 'cloudflare' && skillName !== 'production-readiness' && skillName !== 'web-animation' && skillName !== 'rederive' && skillName !== 'redrive' && skillName !== 'README.md') {
        continue;
      }
    }
    if (rel.startsWith('.agents/agents/') || rel.startsWith('.claude/agents/') || rel.startsWith('.opencode/agents/')) {
      continue;
    }
    if (rel.startsWith('plugins/egm/docs/') || rel.startsWith('plugins/egm/resources/') || rel.startsWith('plugins/spec-kit/templates/')) {
      continue;
    }
    if (rel.startsWith('agents/')) {
      const base = path.basename(rel);
      const CORE_ROLES = new Set(['architect.md', 'developer.md', 'debugger.md', 'reviewer.md', 'security.md', 'base-agent.md', 'registry.md']);
      if (!CORE_ROLES.has(base)) {
        continue;
      }
    }
    const text = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    const dir = path.dirname(rel);

    let m;
    while ((m = codeRefRe.exec(text)) !== null) {
      const ref = m[1].replace(/\/+$/, '');
      if (!ref || ref.includes('*') || ref.includes('<') || ref.startsWith('http') || ref.startsWith('github.com') || ref.startsWith('ghcr.io')) {
        continue;
      }
      if (ref === 'docs/archive' || ref.includes('example-project')) continue;

      const isKitRef = REPO_PREFIXES.some((p) => ref.startsWith(p)) || ROOT_FILES.has(ref);
      if (!isKitRef) continue;

      if (!fs.existsSync(path.join(rootDir, ref))) {
        errors.push(`Broken path reference in ${rel}: \`${ref}\``);
      }
    }

    while ((m = linkRe.exec(text)) !== null) {
      const href = m[1].split('#')[0].trim();
      if (!href || href.startsWith('http') || href.startsWith('mailto:')) continue;
      const fromDir = path.normalize(path.join(rootDir, dir, href));
      const fromRoot = path.normalize(path.join(rootDir, href));
      if (!fs.existsSync(fromDir) && !fs.existsSync(fromRoot)) {
        errors.push(`Broken markdown link in ${rel}: (${href})`);
      }
    }
  }
}

/**
 * Run integrity checks across Pact or a target Pact-enabled repository.
 * @param {string} [rootDir]
 * @returns {{ errors: string[], checkedFiles: number }}
 */
function checkKit(rootDir = path.resolve(__dirname, '..', '..')) {
  const errors = [];
  const files = walkFiles(rootDir, rootDir, CHECK_IGNORED_DIRS);

  for (const rel of files) {
    const st = fs.statSync(path.join(rootDir, rel));
    if (st.size === 0) {
      errors.push(`Zero-byte file: ${rel}`);
    }
  }

  const archPath = path.join(rootDir, 'docs', 'architecture.md');
  if (fs.existsSync(archPath)) {
    const arch = fs.readFileSync(archPath, 'utf8');
    if (/\\#|&#x20;/.test(arch)) {
      errors.push('docs/architecture.md contains escaped markdown entities');
    }
  }

  const skillsReadmePath = path.join(rootDir, 'skills', 'README.md');
  const skillsReadme = fs.existsSync(skillsReadmePath) ? fs.readFileSync(skillsReadmePath, 'utf8') : '';
  const canonicalSkillFiles = files.filter((f) => f.startsWith('skills/')).sort();
  const mirrorSkillFiles = files.filter((f) => f.startsWith('.agents/skills/')).sort();

  if (canonicalSkillFiles.length > 0 || mirrorSkillFiles.length > 0) {
    const expectedMirrors = canonicalSkillFiles.map((f) => '.agents/' + f);
    if (JSON.stringify(expectedMirrors) !== JSON.stringify(mirrorSkillFiles)) {
      errors.push('Skills mirror (.agents/skills/) file list is out of sync with skills/');
    }
  }

  for (const rel of canonicalSkillFiles) {
    const srcText = normalizeText(fs.readFileSync(path.join(rootDir, rel), 'utf8'));
    const mirrorRel = '.agents/' + rel;
    const mirrorPath = path.join(rootDir, mirrorRel);

    if (fs.existsSync(mirrorPath)) {
      const mirrorText = normalizeText(fs.readFileSync(mirrorPath, 'utf8'));
      if (srcText !== mirrorText) {
        errors.push(`Mirror out of sync: ${mirrorRel} differs from ${rel}`);
      }
    }

    if (rel.endsWith('/SKILL.md')) {
      const skillName = rel.split('/')[1];
      if (!hasValidSkillFrontmatter(srcText)) {
        errors.push(`Skill missing YAML frontmatter (name, description): ${rel}`);
      }
      if (skillsReadme && !skillsReadme.includes(skillName)) {
        errors.push(`Skill ${skillName} missing from skills/README.md`);
      }
    }
  }

  const mcpCanonicalPath = path.join(rootDir, 'harnesses', 'mcp_servers.json');
  const mcpMirrorPath = path.join(rootDir, '.agents', 'mcp_config.json');
  const registryPath = path.join(rootDir, 'plugins', 'registry.md');
  const registryText = fs.existsSync(registryPath) ? fs.readFileSync(registryPath, 'utf8') : '';

  if (fs.existsSync(mcpCanonicalPath)) {
    const rawMcp = fs.readFileSync(mcpCanonicalPath, 'utf8');
    let parsedCanonical = null;
    try {
      parsedCanonical = JSON.parse(rawMcp);
    } catch (e) {
      errors.push('Invalid JSON in harnesses/mcp_servers.json: ' + e.message);
    }

    if (fs.existsSync(mcpMirrorPath)) {
      const rawMirror = fs.readFileSync(mcpMirrorPath, 'utf8');
      if (parsedCanonical && parsedCanonical.mcpServers) {
        try {
          const parsedMirror = JSON.parse(rawMirror);
          const expectedMirror = { mcpServers: convertToAntigravityServers(parsedCanonical.mcpServers) };
          if (JSON.stringify(parsedMirror) !== JSON.stringify(expectedMirror)) {
            errors.push('Mirror out of sync: .agents/mcp_config.json differs from harnesses/mcp_servers.json');
          }
        } catch (_e) {
          errors.push('Invalid JSON in .agents/mcp_config.json');
        }
      } else if (normalizeText(rawMcp) !== normalizeText(rawMirror)) {
        errors.push('Mirror out of sync: .agents/mcp_config.json differs from harnesses/mcp_servers.json');
      }
    } else {
      errors.push('Missing MCP mirror: .agents/mcp_config.json');
    }

    if (parsedCanonical) {
      const servers = parsedCanonical.mcpServers || {};
      for (const [name, def] of Object.entries(servers)) {
        const args = Array.isArray(def && def.args) ? def.args : [];
        if (args.some((arg) => typeof arg === 'string' && arg.includes('@latest'))) {
          errors.push(`Unpinned @latest MCP package in harnesses/mcp_servers.json (${name})`);
        }
        if (name !== 'pact-governance' && name !== 'kit-governance') {
          const pluginJson = path.join(rootDir, 'plugins', name, 'plugin.json');
          if (!fs.existsSync(pluginJson)) {
            errors.push(`Missing plugin manifest for MCP server '${name}': plugins/${name}/plugin.json`);
          }
          if (registryText && !registryText.includes(name)) {
            errors.push(`MCP server '${name}' missing from plugins/registry.md`);
          }
        }
      }
    }
  }

  checkBrokenMarkdownRefs(rootDir, files, errors);

  if (fs.existsSync(path.join(rootDir, 'plugins'))) {
    const plugRes = verifyPlugins(rootDir);
    errors.push(...plugRes.errors);
  }
  if (fs.existsSync(path.join(rootDir, 'skills'))) {
    const skillRes = validateSkills(rootDir);
    errors.push(...skillRes.errors);
  }

  return { errors, checkedFiles: files.length };
}

module.exports = {
  checkKit,
  hasValidSkillFrontmatter
};
