const fs = require('node:fs');
const path = require('node:path');
const { resolveContainedPath } = require('../../mcp/lib/containment');
const { readJsonSafe, normalizeText } = require('./fs-helpers');
const { loadHubConfig } = require('./plugin');

const REQUIRED_SKILL_SECTIONS = ['## Trigger', '## Scope', '## Procedure', '## Boundaries', '## Outputs'];

function loadImportedSkillNames(rootDir) {
  const lock = readJsonSafe(path.join(rootDir, 'skills-lock.json'));
  if (!lock || typeof lock.skills !== 'object') return new Set();
  return new Set(Object.keys(lock.skills));
}

function parseFrontmatter(content) {
  const norm = normalizeText(content);
  const match = norm.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return null;
  const fm = match[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const descSingle = fm.match(/^description:\s*(.+)$/m);
  let desc = descSingle ? descSingle[1].trim() : '';
  if ((desc === '|' || desc === '>') || (!desc && /^description:\s*[|>]/m.test(fm))) {
    const multiMatch = fm.match(/^description:\s*[|>]-?\n((?:[ \t]+.*\n?)+)/m);
    if (multiMatch) {
      desc = multiMatch[1].split('\n').map((l) => l.trim()).filter(Boolean).join(' ');
    }
  }
  return {
    name: nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : '',
    description: desc.replace(/^["']|["']$/g, '')
  };
}

/**
 * Discover skills under skills/<name>/SKILL.md along with enabled state in pact.config.json.
 * @param {string} rootDir
 */
function listSkills(rootDir) {
  const skillsDir = path.join(rootDir, 'skills');
  if (!fs.existsSync(skillsDir)) return [];

  const config = loadHubConfig(rootDir);
  const enabledSet = Array.isArray(config.enabledSkills) ? new Set(config.enabledSkills) : null;

  const entries = fs.readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const out = [];
  for (const entry of entries) {
    const skillFile = path.join(skillsDir, entry.name, 'SKILL.md');
    if (!fs.existsSync(skillFile)) continue;
    const raw = fs.readFileSync(skillFile, 'utf8');
    const fm = parseFrontmatter(raw) || { name: entry.name, description: '' };
    out.push({
      name: entry.name,
      frontmatterName: fm.name,
      description: fm.description,
      enabled: enabledSet ? enabledSet.has(entry.name) : true,
      path: skillFile
    });
  }
  return out;
}

/**
 * Validate YAML frontmatter and required Skills Contract v1 sections.
 * @param {string} rootDir
 */
function validateSkills(rootDir) {
  const skills = listSkills(rootDir);
  const imported = loadImportedSkillNames(rootDir);
  const errors = [];

  for (const s of skills) {
    const raw = normalizeText(fs.readFileSync(s.path, 'utf8'));
    const fm = parseFrontmatter(raw);
    if (!fm || !fm.name || !fm.description) {
      errors.push(`Skill '${s.name}' missing required YAML frontmatter (name, description)`);
    }
    if (!imported.has(s.name)) {
      for (const sec of REQUIRED_SKILL_SECTIONS) {
        if (!raw.includes(sec)) {
          errors.push(`Skill '${s.name}' missing required section '${sec}'`);
        }
      }
    }
  }

  return { errors, skillsChecked: skills.length };
}

/**
 * Load a skill's SKILL.md (or optional reference file) safely using path containment.
 * @param {string} rootDir
 * @param {string} skillName
 * @param {string} [referenceFile]
 */
function loadSkillPayload(rootDir, skillName, referenceFile) {
  if (typeof skillName !== 'string' || !/^[a-z0-9-]+$/i.test(skillName)) {
    return { ok: false, error: 'Invalid skill name: must be alphanumeric kebab-case' };
  }

  const skills = listSkills(rootDir);
  const found = skills.find((s) => s.name === skillName);
  if (!found) {
    return { ok: false, error: `Skill not found: ${skillName}` };
  }
  if (!found.enabled) {
    return { ok: false, error: `Skill is disabled in pact.config.json: ${skillName}` };
  }

  const skillBase = path.join(rootDir, 'skills', skillName);
  const relTarget = referenceFile ? path.join('reference', referenceFile) : 'SKILL.md';
  const contained = resolveContainedPath(skillBase, relTarget, { allowMissing: false, rejectRoot: true });
  if (!contained.ok) {
    return { ok: false, error: contained.error };
  }

  const content = fs.readFileSync(contained.resolved, 'utf8');
  const refDir = path.join(skillBase, 'reference');
  const references = fs.existsSync(refDir)
    ? fs.readdirSync(refDir).filter((f) => fs.statSync(path.join(refDir, f)).isFile()).sort()
    : [];

  return {
    ok: true,
    name: skillName,
    description: found.description,
    content,
    references
  };
}

function manageSkill(rootDir, action, name) {
  const skills = listSkills(rootDir);
  const config = loadHubConfig(rootDir);

  if (action === 'list') return skills;
  if (action === 'validate') return validateSkills(rootDir);

  if (!name) throw new Error(`pact skill ${action} requires a skill name`);
  if (!skills.some((s) => s.name === name)) throw new Error(`Unknown skill: ${name}`);

  const current = Array.isArray(config.enabledSkills)
    ? [...config.enabledSkills]
    : skills.map((s) => s.name);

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
    enabledPlugins: Array.isArray(config.enabledPlugins) ? config.enabledPlugins : undefined,
    enabledSkills: current
  };

  fs.writeFileSync(config.path, JSON.stringify(next, null, 2) + '\n', 'utf8');
  return { ok: true, enabledSkills: current };
}

module.exports = {
  listSkills,
  validateSkills,
  loadSkillPayload,
  manageSkill
};
