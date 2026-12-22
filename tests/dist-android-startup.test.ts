import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFile, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

const chunk = (name: string) => `${name}-12345678.js`;
const startup = ['bootstrap', 'profileAccess', 'english', 'screenAwake'];
const androidImport = `import './${chunk('native')}';`;

async function androidFixture(t: TestContext, omitted?: string) {
  const root = await mkdtemp(join(tmpdir(), 'serpents-dist-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const assets = join(root, 'assets');
  await mkdir(assets);
  await mkdir(join(root, 'confidentialite'));
  const imports = startup.filter((name) => name !== omitted).map((name) => chunk(name));
  await Promise.all([
    writeFile(
      join(root, 'index.html'),
      `<script type="module" src="./assets/${chunk('index')}"></script>`,
    ),
    writeFile(join(root, 'build-info.json'), '{"target":"android"}'),
    writeFile(
      join(root, 'confidentialite', 'index.html'),
      '<article id="fr"></article><article id="en" lang="en"></article>',
    ),
    ...Object.entries({
      index: [
        `'start-dialog';`,
        `Promise.all([${imports.map((file) => `import ( './${file}' )`).join(',')}])`,
        `.then(() => import('./${chunk('backButton')}'));`,
        `export const rescue = () => import('./${chunk('adultGate')}');`,
      ].join('\n'),
      bootstrap: `'relaunchedAfterFailure'; export const openBattle = () => import('./${chunk('battle')}');`,
      profileAccess: '',
      battle: `import './${chunk('phaser')}';`,
      english: '',
      screenAwake: `'wakeLock';`,
      phaser: '/* Permission is hereby granted */',
      native: `'androidBridge';`,
      adultGate: `'adult-gate-answer'; ${androidImport}`,
      backButton: androidImport,
    }).map(([name, source]) => writeFile(join(assets, chunk(name)), source)),
  ]);
  return { root, assets };
}

function check(root: string) {
  const script = fileURLToPath(new URL('../scripts/check-dist.mjs', import.meta.url));
  return spawnSync(process.execPath, [script, root], { encoding: 'utf8' });
}

test('Android allows Capacitor for the later return button and independent rescue', async (t) => {
  const { root } = await androidFixture(t);
  const result = check(root);
  assert.equal(result.status, 0, result.stderr);
});

for (const name of startup) {
  test(`Android refuses a static Capacitor dependency in ${name}`, async (t) => {
    const { root, assets } = await androidFixture(t);
    await appendFile(join(assets, chunk(name)), `\n${androidImport}`);
    const result = check(root);
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, /Capacitor is not loaded with Android startup modules/);
  });
}

test('Phaser without its licence is refused', async (t) => {
  const { root, assets } = await androidFixture(t);
  await writeFile(join(assets, chunk('phaser')), '');
  const result = check(root);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Phaser must keep its MIT licence/);
});

test('Android keeps Phaser out of the home even through a transitive dependency', async (t) => {
  const { root, assets } = await androidFixture(t);
  await appendFile(join(assets, chunk('bootstrap')), `\nexport * from './${chunk('display')}';`);
  await writeFile(join(assets, chunk('display')), `import './${chunk('phaser')}';`);
  const result = check(root);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Phaser and the battle are loaded on demand/);
});

test('Android requires the battle import to originate from the bootstrap', async (t) => {
  const { root, assets } = await androidFixture(t);
  await writeFile(join(assets, chunk('bootstrap')), "'relaunchedAfterFailure';");
  const result = check(root);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /bootstrap must import exactly one battle chunk/);
});

test('Android follows transitive static dependencies of the deferred battle', async (t) => {
  const { root, assets } = await androidFixture(t);
  await appendFile(join(assets, chunk('battle')), `\nexport * from './${chunk('renderer')}';`);
  await writeFile(join(assets, chunk('renderer')), androidImport);
  const result = check(root);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Capacitor is not loaded with Android startup modules or the battle/);
});

test('Android rejects a startup chunk that exists but is missing from the entry imports', async (t) => {
  const { root } = await androidFixture(t, 'profileAccess');
  const result = check(root);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Entry must import exactly one profileAccess chunk/);
});
