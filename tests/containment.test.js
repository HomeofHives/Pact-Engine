const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  resolveContainedPath,
  loadProtectedAreas,
  isPathInAreas,
  isProtectedSecretPath
} = require('../mcp/lib/containment');

function makeTempPair() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'aek-contain-'));
  const root = path.join(base, 'repo');
  const outside = path.join(base, 'outside');
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(outside, { recursive: true });
  fs.writeFileSync(path.join(outside, 'secret.txt'), 'top-secret', 'utf8');
  return { base, root, outside };
}

test('rejects directory traversal and sibling prefix trick outside repository root', (t) => {
  const { base, root } = makeTempPair();
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));

  const res = resolveContainedPath(root, '../outside/secret.txt', { allowMissing: true });
  assert.equal(res.ok, false);
  assert.match(res.error, /escapes/i);

  const sib = resolveContainedPath(root, '../repo2/file.txt', { allowMissing: true });
  assert.equal(sib.ok, false);
  assert.match(sib.error, /escapes/i);
});

test('rejects symlink pointing outside repository root (deterministic fsImpl)', () => {
  const root = path.resolve('/fake/repo');
  const outside = path.resolve('/fake/outside');
  const escapeLink = path.join(root, 'escape-dir');

  const fakeFs = {
    realpathSync(p) {
      if (p === root) return root;
      if (p === escapeLink) return outside;
      return p;
    },
    lstatSync(p) {
      if (p === escapeLink) return { isSymbolicLink: () => true };
      const err = new Error('ENOENT');
      err.code = 'ENOENT';
      throw err;
    }
  };

  const res = resolveContainedPath(root, 'escape-dir/secret.txt', { fsImpl: fakeFs });
  assert.equal(res.ok, false);
  assert.match(res.error, /symlink|escapes/i);
});

test('rejects dangling symlink pointing outside repository root on write (deterministic fsImpl)', () => {
  const root = path.resolve('/fake/repo');
  const danglingLink = path.join(root, 'dangling-dir');

  const fakeFs = {
    realpathSync(p) {
      if (p === root) return root;
      const err = new Error('ENOENT');
      err.code = 'ENOENT';
      throw err;
    },
    lstatSync(p) {
      if (p === danglingLink) return { isSymbolicLink: () => true };
      const err = new Error('ENOENT');
      err.code = 'ENOENT';
      throw err;
    }
  };

  const res = resolveContainedPath(root, 'dangling-dir/new.txt', { allowMissing: true, fsImpl: fakeFs });
  assert.equal(res.ok, false);
  assert.match(res.error, /dangling|escapes/i);
});

test('rejects real OS symlink escape when host permits symlinks', (t) => {
  const { base, root, outside } = makeTempPair();
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));

  const linkPath = path.join(root, 'escape-dir');
  try {
    fs.symlinkSync(outside, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
  } catch (e) {
    if (e && (e.code === 'EPERM' || e.code === 'EACCES')) {
      t.skip('Host/sandbox forbids symlink creation (' + e.code + ')');
      return;
    }
    throw e;
  }

  const res = resolveContainedPath(root, 'escape-dir/secret.txt');
  assert.equal(res.ok, false);
  assert.match(res.error, /symlink|escapes/i);
});

test('allows missing nested file under valid directory when allowMissing is true', (t) => {
  const { base, root } = makeTempPair();
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));

  fs.mkdirSync(path.join(root, 'src'), { recursive: true });
  const res = resolveContainedPath(root, 'src/nested/new-file.js', { allowMissing: true });
  assert.equal(res.ok, true);
  assert.equal(
    res.resolved.toLowerCase(),
    path.join(fs.realpathSync(root), 'src', 'nested', 'new-file.js').toLowerCase()
  );
});

test('matches excluded areas case-insensitively on Windows and exact elsewhere', (t) => {
  const { base, root } = makeTempPair();
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));

  fs.mkdirSync(path.join(root, 'src'), { recursive: true });
  const target = path.join(fs.realpathSync(root), 'src', 'secret.js');
  const areas = ['SRC'];

  if (process.platform === 'win32') {
    assert.equal(isPathInAreas(root, target, areas), true);
  } else {
    assert.equal(isPathInAreas(root, target, areas), false);
    assert.equal(isPathInAreas(root, target, ['src']), true);
  }
});

test('loadProtectedAreas enforces defaults and parses manifest YAML/JSON', (t) => {
  const { base, root } = makeTempPair();
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));

  fs.mkdirSync(path.join(root, '.ai'), { recursive: true });
  fs.writeFileSync(
    path.join(root, '.ai', 'context-manifest.yml'),
    [
      'project_id: demo',
      'excluded_areas:',
      '  - path: src/billing/',
      '    reason: out of scope',
      '  - docs/archive/'
    ].join('\n'),
    'utf8'
  );

  const loaded = loadProtectedAreas(root, undefined);
  assert.equal(loaded.ok, true);
  assert.ok(loaded.areas.includes('.git'));
  assert.ok(loaded.areas.includes('.ai/backups'));
  assert.ok(loaded.areas.includes('src/billing/'));
  assert.ok(loaded.areas.includes('docs/archive/'));
});

test('isProtectedSecretPath blocks .env files but allows .env.example', () => {
  assert.equal(isProtectedSecretPath('/repo/.env'), true);
  assert.equal(isProtectedSecretPath('/repo/config/.env.local'), true);
  assert.equal(isProtectedSecretPath('/repo/.env.production'), true);
  assert.equal(isProtectedSecretPath('/repo/.env.example'), false);
  assert.equal(isProtectedSecretPath('/repo/.env.template'), false);
});
