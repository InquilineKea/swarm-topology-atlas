// Release-level tests: the HTML editions are generated artifacts, not independent sources.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const python = process.env.PYTHON || 'python3';
function run(cwd, ...args) {
  const result = spawnSync(python, ['build.py', ...args], { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}
const listing = run(root, '--manifest');
assert.equal(listing.status, 0, listing.stderr);
const manifest = JSON.parse(listing.stdout);
function fixture() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'swarm-bundles-'));
  for (const f of new Set(['build.py', ...manifest.flatMap(x => [x.source, x.output, ...x.scripts, ...x.css])])) {
    fs.copyFileSync(path.join(root, f), path.join(d, f));
  }
  return d;
}

test('all seven offline bundles match their exact source dependency manifest', () => {
  assert.equal(manifest.length, 7);
  assert.equal(new Set(manifest.map(x => x.output)).size, 7);
  const result = run(root, '--check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /All 7 offline bundles are consistent/);
});

test('changed harness source is detected by read-only check and repaired by rebuild', () => {
  const d = fixture();
  try {
    const harness = manifest.find(x => x.source === 'harness.html');
    assert.ok(harness);
    const output = path.join(d, harness.output);
    const before = fs.readFileSync(output);
    fs.appendFileSync(path.join(d, harness.source), '\n<!-- test-only source change -->\n');
    const stale = run(d, '--check');
    assert.equal(stale.status, 1, stale.stdout + stale.stderr);
    assert.match(stale.stderr, /STALE\s+swarm-visual-harness\.html/);
    assert.deepEqual(fs.readFileSync(output), before, 'check must not mutate output');
    assert.equal(run(d).status, 0);
    assert.match(fs.readFileSync(output, 'utf8'), /test-only source change/);
    assert.equal(run(d, '--check').status, 0);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});

test('missing generated edition is reported without being created in check mode', () => {
  const d = fixture();
  try {
    const out = path.join(d, manifest[0].output);
    fs.unlinkSync(out);
    const result = run(d, '--check');
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /missing ->/);
    assert.equal(fs.existsSync(out), false);
    assert.equal(run(d).status, 0);
    assert.equal(run(d, '--check').status, 0);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});

test('missing stylesheet reference fails before any output is overwritten', () => {
  const d = fixture();
  try {
    const first = manifest[0];
    fs.appendFileSync(path.join(d, first.source), '\n<!-- would change first output -->\n');
    const firstOutput = path.join(d, first.output);
    const before = fs.readFileSync(firstOutput);
    const harness = manifest.find(x => x.source === 'harness.html');
    const source = path.join(d, harness.source);
    fs.writeFileSync(source, fs.readFileSync(source, 'utf8').replace('<link rel="stylesheet" href="harness.css">', ''));
    const result = run(d);
    assert.equal(result.status, 2, result.stdout + result.stderr);
    assert.match(result.stderr, /harness\.html: expected exactly one/);
    assert.deepEqual(fs.readFileSync(firstOutput), before);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
