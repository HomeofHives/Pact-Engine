const fs = require('node:fs');
const path = require('node:path');
const { copyDirClean, readJsonSafe, toPosix } = require('./fs-helpers');
const { syncHarness, normalizeTargets } = require('./sync');

const KIT_ROOT = path.resolve(__dirname, '..', '..');

/**
 * Convert arbitrary directory or project name into stable lowercase kebab-case ID.
 * @param {string} raw
 * @returns {string}
 */
function toKebabId(raw) {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'project';
}

/**
 * Detect project technology stack and return sensible exclusions and test hint.
 * @param {string} targetDir
 * @returns {{ stack: string, excludedAreas: string[], validationHint: string }}
 */
function detectStack(targetDir) {
  const pkg = readJsonSafe(path.join(targetDir, 'package.json'));
  if (pkg) {
    const allDeps = {
      ...(pkg.dependencies || {}),
      ...(pkg.devDependencies || {})
    };
    if (allDeps.vite || allDeps.react) {
      return {
        stack: 'react-vite',
        excludedAreas: ['node_modules/', 'dist/', 'coverage/'],
        validationHint: 'npm run build && npm test'
      };
    }
    if (allDeps.typescript || fs.existsSync(path.join(targetDir, 'tsconfig.json'))) {
      return {
        stack: 'node-ts',
        excludedAreas: ['node_modules/', 'dist/', 'coverage/'],
        validationHint: 'npx tsc --noEmit && npm test'
      };
    }
    return {
      stack: 'node-js',
      excludedAreas: ['node_modules/', 'coverage/'],
      validationHint: 'npm test'
    };
  }

  if (
    fs.existsSync(path.join(targetDir, 'pyproject.toml')) ||
    fs.existsSync(path.join(targetDir, 'requirements.txt'))
  ) {
    return {
      stack: 'python',
      excludedAreas: ['.venv/', '__pycache__/', '.pytest_cache/'],
      validationHint: 'pytest'
    };
  }

  if (fs.existsSync(path.join(targetDir, 'go.mod'))) {
    return {
      stack: 'go',
      excludedAreas: ['vendor/', 'bin/'],
      validationHint: 'go test ./...'
    };
  }

  if (
    fs.existsSync(path.join(targetDir, 'pom.xml')) ||
    fs.existsSync(path.join(targetDir, 'build.gradle')) ||
    fs.existsSync(path.join(targetDir, 'build.gradle.kts'))
  ) {
    return {
      stack: 'java',
      excludedAreas: ['target/', 'build/'],
      validationHint: 'mvn test'
    };
  }

  return {
    stack: 'generic',
    excludedAreas: ['dist/', 'build/'],
    validationHint: 'run project verification checks'
  };
}

function buildProjectContext(projectId, stackInfo, today) {
  return [
    `# ${projectId} — Project Context`,
    '',
    'Stable contract between this project and any AI agent working on it.',
    '',
    '---',
    '',
    '## 1. Project Identity [STABLE]',
    '',
    `- Project: ${projectId}`,
    `- Project ID (\`memories/projects/<project-id>/\`): \`memories/projects/${projectId}/\``,
    '',
    '## 2. Lifecycle / Current Status [CURRENT]',
    '',
    '- Phase: active',
    `- Last reviewed (YYYY-MM-DD): ${today}`,
    '',
    '## 3. Technology Stack [STABLE]',
    '',
    `- Detected Stack: ${stackInfo.stack}`,
    `- Primary Validation Command: \`${stackInfo.validationHint}\``,
    '',
    '## 4. Excluded Areas [STABLE]',
    '',
    ...stackInfo.excludedAreas.map((area) => `- \`${area}\``),
    ''
  ].join('\n');
}

function buildStarterManifest(projectId, stackInfo) {
  const excludedLines = stackInfo.excludedAreas
    .map((area) => `  - path: ${area}\n    reason: generated or dependency directory`)
    .join('\n');

  return [
    `project_id: ${projectId}`,
    'task_type: Bootstrap',
    'roles:',
    '  primary: architect',
    '  supporting: []',
    'workflow: workflows/project-bootstrap.md',
    'required_contracts:',
    '  - AGENTS.md',
    `project_context_path: memories/projects/${projectId}/context.md`,
    'relevant_memories: []',
    'relevant_source_files: []',
    'required_capabilities:',
    '  - capability: file read',
    '    state: AVAILABLE',
    'excluded_areas:',
    excludedLines || '  - path: .git/\n    reason: version control internals',
    ''
  ].join('\n');
}

/**
 * Bootstrap Pact governance contracts, memory, manifest, and harness configs into targetDir.
 * Never overwrites existing files unless opts.force is true.
 * @param {string} [targetDir]
 * @param {{ id?: string, harness?: string, force?: boolean }} [opts]
 * @returns {{ ok: boolean, projectId: string, stack: string, created: string[], overwritten: string[], skipped: string[], syncedTargets: string[] }}
 */
function initRepo(targetDir = process.cwd(), opts = {}) {
  const absDir = path.resolve(targetDir);
  fs.mkdirSync(absDir, { recursive: true });

  const stackInfo = detectStack(absDir);
  const projectId = toKebabId(opts.id || path.basename(absDir));
  const today = new Date().toISOString().slice(0, 10);
  const force = Boolean(opts.force);

  const created = [];
  const overwritten = [];
  const skipped = [];

  function writeGuarded(relPath, content) {
    const dest = path.join(absDir, relPath);
    const normRel = toPosix(relPath);
    const existed = fs.existsSync(dest);
    if (existed && !force) {
      skipped.push(normRel);
      return;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content, 'utf8');
    if (existed) overwritten.push(normRel);
    else created.push(normRel);
  }

  const kitAgents = fs.readFileSync(path.join(KIT_ROOT, 'AGENTS.md'), 'utf8');
  writeGuarded('AGENTS.md', kitAgents);
  writeGuarded(
    path.join('memories', 'projects', projectId, 'context.md'),
    buildProjectContext(projectId, stackInfo, today)
  );
  writeGuarded(
    path.join('.ai', 'context-manifest.yml'),
    buildStarterManifest(projectId, stackInfo)
  );

  const kitSkillsDir = path.join(KIT_ROOT, 'skills');
  const targetSkillsDir = path.join(absDir, 'skills');
  if (fs.existsSync(kitSkillsDir)) {
    if (!fs.existsSync(targetSkillsDir) || force) {
      const existed = fs.existsSync(targetSkillsDir);
      copyDirClean(kitSkillsDir, targetSkillsDir);
      if (existed) overwritten.push('skills/');
      else created.push('skills/');
    } else {
      skipped.push('skills/');
    }
  }

  const starterMcp = {
    mcpServers: {
      'pact-governance': {
        command: 'npx',
        args: ['-y', 'pact-cli', 'mcp']
      }
    }
  };
  writeGuarded(
    path.join('harnesses', 'mcp_servers.json'),
    JSON.stringify(starterMcp, null, 2) + '\n'
  );

  const existingAgentsMcp = !force
    ? readJsonSafe(path.join(absDir, '.agents', 'mcp_config.json'))
    : null;

  const targets = normalizeTargets(opts.harness || 'antigravity,claude-code');
  const syncRes = syncHarness(absDir, { targets });

  if (existingAgentsMcp && existingAgentsMcp.mcpServers && targets.includes('antigravity')) {
    const mergedAgents = {
      ...existingAgentsMcp,
      mcpServers: {
        ...existingAgentsMcp.mcpServers,
        ...starterMcp.mcpServers
      }
    };
    fs.writeFileSync(
      path.join(absDir, '.agents', 'mcp_config.json'),
      JSON.stringify(mergedAgents, null, 2) + '\n',
      'utf8'
    );
  }

  return {
    ok: true,
    projectId,
    stack: stackInfo.stack,
    created,
    overwritten,
    skipped,
    syncedTargets: syncRes.targets
  };
}

module.exports = {
  toKebabId,
  detectStack,
  initRepo
};
