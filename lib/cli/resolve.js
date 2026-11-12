const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { DEFAULT_IGNORED_DIRS, toPosix, walkFiles } = require('./fs-helpers');

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'when', 'need',
  'needs', 'make', 'fix', 'bug', 'add', 'update', 'check', 'file', 'files', 'code'
]);

const TASK_ROUTES = {
  Security: {
    roles: { primary: 'security', supporting: ['developer'] },
    workflow: 'workflows/code-review.md'
  },
  Bug: {
    roles: { primary: 'debugger', supporting: [] },
    workflow: 'workflows/bug-fixing.md'
  },
  Architecture: {
    roles: { primary: 'architect', supporting: [] },
    workflow: 'workflows/architecture-review.md'
  },
  Review: {
    roles: { primary: 'reviewer', supporting: [] },
    workflow: 'workflows/code-review.md'
  },
  Bootstrap: {
    roles: { primary: 'architect', supporting: [] },
    workflow: 'workflows/project-bootstrap.md'
  },
  Feature: {
    roles: { primary: 'developer', supporting: [] },
    workflow: 'workflows/feature-development.md'
  }
};

function tokenize(text) {
  const matches = String(text || '').toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  const out = [];
  for (const tok of matches) {
    if (!STOPWORDS.has(tok) && !out.includes(tok)) out.push(tok);
  }
  return out;
}

function countMatches(text, re) {
  const m = text.match(re);
  return m ? m.length : 0;
}

/**
 * Stage 1: Classify task deterministically into primary type, roles, and workflow.
 * @param {string} taskDesc
 */
function classifyTask(taskDesc) {
  const text = String(taskDesc || '');
  const securitySignal = countMatches(
    text,
    /\b(security|vuln|vulnerability|cve|xss|csrf|sqli|injection|secret|secrets|breach|incident|exploit|owasp)\b/gi
  );
  const authSurface = /\b(auth|oauth|jwt|rbac|token|session|password|permission)\b/i.test(text);
  const bugSignal = countMatches(
    text,
    /\b(bug|fix|error|fail|failing|crash|broken|regression|debug|panic|exception|trace)\b/gi
  );
  const archSignal = countMatches(
    text,
    /\b(architect|architecture|redesign|migrate|migration|boundaries|schema|adr|system design)\b/gi
  );
  const reviewSignal = countMatches(
    text,
    /\b(audit|review|inspect|debt|quality|refactor)\b/gi
  );
  const bootSignal = countMatches(
    text,
    /\b(bootstrap|onboard|init|initialize|setup|scaffold)\b/gi
  );
  const featureSignal = countMatches(
    text,
    /\b(feature|implement|add|build|create|support|extend)\b/gi
  );

  const candidates = [
    ['Bug', bugSignal],
    ['Security', securitySignal],
    ['Architecture', archSignal],
    ['Review', reviewSignal],
    ['Bootstrap', bootSignal],
    ['Feature', featureSignal]
  ];

  candidates.sort((a, b) => b[1] - a[1]);
  const top = candidates[0];

  let taskType = top[1] > 0 ? top[0] : 'Feature';
  const provisional = top[1] === 0;

  const route = TASK_ROUTES[taskType];
  const supporting = [...route.roles.supporting];
  if (taskType !== 'Security' && (securitySignal > 0 || authSurface) && !supporting.includes('security')) {
    supporting.push('security');
  }

  let workflow = route.workflow;
  if (taskType === 'Security' && /\b(incident|breach|leak)\b/i.test(text)) {
    workflow = 'workflows/security-incident-response.md';
  }

  return {
    task_type: taskType,
    task_type_provisional: provisional,
    roles: {
      primary: route.roles.primary,
      supporting
    },
    workflow
  };
}

/**
 * Stage 2: Identify project record under memories/projects/.
 * @param {string} rootDir
 */
function identifyProject(rootDir) {
  const projectsDir = path.join(rootDir, 'memories', 'projects');
  if (!fs.existsSync(projectsDir)) {
    return {
      project_id: 'unidentified (no memories/projects/ directory)',
      project_context_path: null,
      matchedDir: null
    };
  }

  const dirs = fs
    .readdirSync(projectsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();

  if (dirs.length === 0) {
    return {
      project_id: 'unidentified (no project record found)',
      project_context_path: null,
      matchedDir: null
    };
  }

  const baseNorm = path.basename(path.resolve(rootDir)).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const selected = dirs.includes(baseNorm) ? baseNorm : dirs[0];
  const relCtx = `memories/projects/${selected}/context.md`;

  return {
    project_id: selected,
    project_context_path: fs.existsSync(path.join(rootDir, relCtx)) ? relCtx : null,
    matchedDir: selected
  };
}

/**
 * Stage 3: Assess relevant runtime capabilities without mutating repository state.
 * @param {string} rootDir
 */
function assessCapabilities(rootDir) {
  const dirtyFiles = new Set();
  let gitState = 'UNAVAILABLE';

  if (fs.existsSync(path.join(rootDir, '.git'))) {
    const gitRes = spawnSync('git', ['status', '--short'], { cwd: rootDir, encoding: 'utf8' });
    if (gitRes.status === 0) {
      gitState = 'AVAILABLE';
      for (const line of String(gitRes.stdout || '').split(/\r?\n/)) {
        if (!line.trim()) continue;
        const rawPath = line.slice(3).trim().split(' -> ').pop();
        if (rawPath) dirtyFiles.add(toPosix(rawPath));
      }
    }
  }

  return {
    dirtyFiles,
    required_capabilities: [
      { capability: 'file read', state: 'AVAILABLE' },
      { capability: 'repository search', state: 'AVAILABLE' },
      { capability: 'git status', state: gitState }
    ]
  };
}

function extractRelativeImports(rootDir, relFile, allFilesSet) {
  const full = path.join(rootDir, relFile);
  let text = '';
  try {
    const st = fs.statSync(full);
    if (st.size > 65536) return [];
    text = fs.readFileSync(full, 'utf8');
  } catch (_e) {
    return [];
  }

  const neighbors = [];
  const dir = path.dirname(relFile);
  const re = /(?:require\(\s*['"](\.[^'"]+)['"]\s*\)|import\s+(?:[\s\S]*?\s+from\s+)?['"](\.[^'"]+)['"])/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const spec = m[1] || m[2];
    const base = toPosix(path.normalize(path.join(dir, spec)));
    const candidates = [
      base,
      `${base}.js`,
      `${base}.ts`,
      `${base}.mjs`,
      `${base}.cjs`,
      `${base}.jsx`,
      `${base}.tsx`,
      `${base}/index.js`,
      `${base}/index.ts`
    ];
    for (const c of candidates) {
      if (allFilesSet.has(c) && !neighbors.includes(c)) {
        neighbors.push(c);
        break;
      }
    }
  }
  return neighbors;
}

/**
 * Stages 4-6: Map source files, select overlapping memories, and estimate token budget.
 * @param {string} rootDir
 * @param {string} taskDesc
 * @param {{ maxFiles?: number, write?: boolean }} [opts]
 */
function resolveContext(rootDir = process.cwd(), taskDesc = '', opts = {}) {
  if (typeof taskDesc !== 'string' || !taskDesc.trim()) {
    throw new Error('Task description must be a non-empty string');
  }

  const absRoot = path.resolve(rootDir);
  const maxFiles = Number.isInteger(opts.maxFiles) && opts.maxFiles > 0 ? opts.maxFiles : 12;

  const classification = classifyTask(taskDesc);
  const project = identifyProject(absRoot);
  const capabilities = assessCapabilities(absRoot);
  const tokens = tokenize(taskDesc);
  const wantsTests = tokens.some((t) => t === 'test' || t === 'tests' || t === 'spec');

  const files = walkFiles(absRoot, absRoot, DEFAULT_IGNORED_DIRS);
  const fileSet = new Set(files);

  const excludedAreas = [];
  for (const ignored of Array.from(DEFAULT_IGNORED_DIRS).sort()) {
    if (fs.existsSync(path.join(absRoot, ignored))) {
      excludedAreas.push({ path: `${ignored}/`, reason: 'generated, cache, or dependency directory' });
    }
  }

  const scores = new Map();
  for (const rel of files) {
    let score = 0;
    const relLower = rel.toLowerCase();

    for (const tok of tokens) {
      if (relLower.includes(tok)) score += 5;
    }

    if (capabilities.dirtyFiles.has(rel)) {
      score += 4;
    }

    if (!rel.startsWith('memories/') && !rel.startsWith('docs/decisions/')) {
      try {
        const full = path.join(absRoot, rel);
        const st = fs.statSync(full);
        if (st.size > 0 && st.size <= 65536) {
          const head = fs.readFileSync(full, 'utf8').slice(0, 8192).toLowerCase();
          if (!head.includes('\0')) {
            for (const tok of tokens) {
              if (head.includes(tok)) score += 3;
            }
          }
        }
      } catch (_e) {
        // Ignore unreadable file during scan.
      }
    }

    if (!wantsTests && (relLower.startsWith('tests/') || relLower.includes('.test.'))) {
      score -= 0.5;
    }

    if (score > 0) scores.set(rel, score);
  }

  // 1-hop import expansion for top seed files.
  const topSeeds = Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([rel]) => rel);

  for (const seed of topSeeds) {
    for (const dep of extractRelativeImports(absRoot, seed, fileSet)) {
      scores.set(dep, (scores.get(dep) || 0) + 2);
    }
  }

  let selected = Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, maxFiles)
    .map(([rel]) => rel);

  if (selected.length === 0) {
    const fallbacks = ['AGENTS.md', 'package.json', 'README.md', 'src/index.js', 'src/index.ts', 'bin/pact.js'];
    selected = fallbacks.filter((f) => fileSet.has(f)).slice(0, maxFiles);
  }

  // Stage 5: Memory selection from notes/ and docs/decisions/.
  const memoryCandidates = files.filter((rel) => {
    if (project.matchedDir && rel.startsWith(`memories/projects/${project.matchedDir}/notes/`)) return true;
    return rel.startsWith('docs/decisions/') && rel.endsWith('.md');
  });

  const relevantMemories = [];
  for (const rel of memoryCandidates) {
    let memScore = 0;
    const relLower = rel.toLowerCase();
    let body = '';
    try {
      body = fs.readFileSync(path.join(absRoot, rel), 'utf8').slice(0, 4096).toLowerCase();
    } catch (_e) {
      body = '';
    }
    for (const tok of tokens) {
      if (relLower.includes(tok)) memScore += 3;
      if (body.includes(tok)) memScore += 2;
    }
    if (memScore > 0) {
      relevantMemories.push({
        id: path.basename(rel, '.md'),
        path: rel,
        score: memScore,
        relevance: `matches task context for ${path.basename(rel, '.md')}`
      });
    }
  }

  relevantMemories.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const boundedMemories = relevantMemories.slice(0, 5).map(({ id, relevance }) => ({ id, relevance }));

  // Stage 6: Token budget calculation.
  let totalBytes = 0;
  for (const rel of selected) {
    try {
      totalBytes += fs.statSync(path.join(absRoot, rel)).size;
    } catch (_e) {
      // Ignore missing file.
    }
  }

  const requiredContracts = ['AGENTS.md'];
  for (const c of ['docs/context-loading.md', 'docs/capability-discovery.md', 'docs/agent-execution.md']) {
    if (fileSet.has(c)) requiredContracts.push(c);
  }

  const manifest = {
    project_id: project.project_id,
    task_type: classification.task_type,
    task_type_provisional: classification.task_type_provisional,
    roles: classification.roles,
    workflow: classification.workflow,
    required_contracts: requiredContracts,
    project_context_path: project.project_context_path,
    relevant_memories: boundedMemories,
    relevant_source_files: selected,
    required_capabilities: capabilities.required_capabilities,
    excluded_areas: excludedAreas,
    budget: {
      file_count: selected.length,
      estimated_bytes: totalBytes,
      estimated_tokens: Math.ceil(totalBytes / 4)
    }
  };

  if (opts.write) {
    const outPath = path.join(absRoot, '.ai', 'context-manifest.yml');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, toManifestYaml(manifest), 'utf8');
  }

  return manifest;
}

/**
 * Serialize a resolved Context Manifest object into YAML matching templates/context-manifest.yml.
 * @param {any} m
 * @returns {string}
 */
function toManifestYaml(m) {
  const lines = [
    `project_id: ${m.project_id}`,
    `task_type: ${m.task_type}`,
    `task_type_provisional: ${Boolean(m.task_type_provisional)}`,
    'roles:',
    `  primary: ${m.roles.primary}`,
    `  supporting: [${m.roles.supporting.join(', ')}]`,
    `workflow: ${m.workflow}`,
    'required_contracts:',
    ...m.required_contracts.map((c) => `  - ${c}`),
    `project_context_path: ${m.project_context_path || 'null'}`,
    m.relevant_memories.length > 0 ? 'relevant_memories:' : 'relevant_memories: []',
    ...m.relevant_memories.flatMap((mem) => [`  - id: ${mem.id}`, `    relevance: ${mem.relevance}`]),
    m.relevant_source_files.length > 0 ? 'relevant_source_files:' : 'relevant_source_files: []',
    ...m.relevant_source_files.map((f) => `  - ${f}`),
    'required_capabilities:',
    ...m.required_capabilities.flatMap((cap) => [`  - capability: ${cap.capability}`, `    state: ${cap.state}`]),
    m.excluded_areas.length > 0 ? 'excluded_areas:' : 'excluded_areas: []',
    ...m.excluded_areas.flatMap((ex) => [`  - path: ${ex.path}`, `    reason: ${ex.reason}`]),
    `# budget: ${m.budget.file_count} files, ~${m.budget.estimated_tokens} tokens (${m.budget.estimated_bytes} bytes)`
  ];
  return lines.join('\n') + '\n';
}

module.exports = {
  classifyTask,
  resolveContext,
  toManifestYaml
};
