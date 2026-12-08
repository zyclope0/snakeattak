import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validatePlayPreparation } from '../deploy/playReadiness.ts';
import type { PlayEvidence } from '../deploy/playReadiness.ts';
import { imageMetadata } from '../deploy/imageMetadata.ts';

const root = new URL('../docs/publication/', import.meta.url);
const read = (name: string) => JSON.parse(readFileSync(new URL(name, root), 'utf8'));
const version: string = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
).version;

function realEvidence(manifest: Record<string, unknown> & { assets: { file: string }[] }) {
  return {
    appVersion: version,
    buildHtmlSha256: manifest.buildHtmlSha256 as string,
    manifest,
    runtime: {
      adsSdkInstalled: false,
      billingSdkInstalled: false,
      analyticsSdkInstalled: false,
      internetPermission: false,
      nativePlugins: ['@capacitor/app', '@capacitor/filesystem', '@capacitor/share'],
    },
    files: manifest.assets.map((a) => {
      const b = readFileSync(new URL(a.file, root));
      const info = imageMetadata(b);
      assert.ok(info);
      return {
        ...info,
        file: a.file,
        bytes: b.length,
        sha256: createHash('sha256').update(b).digest('hex'),
      };
    }),
  } satisfies PlayEvidence;
}

test('Captures of another version are to be redone, not an error', () => {
  const manifest = { ...read('captures.json'), appVersion: '0.0.0' };
  const result = validatePlayPreparation(
    read('configuration.json'),
    read('fiches.json'),
    realEvidence(manifest),
  );
  assert.deepEqual(result.errors, []);
  assert.ok(result.blockers.some((i) => i.code === 'assets.stale'));
  assert.equal(result.automaticPublicationAuthorized, false);
});

test('Actual store captures match their hashes and color formats; alpha images and a different build are rejected', () => {
  // The real files, as if they had been taken from this version: their hashes, sizes and
  // formats must still hold.
  const manifest = { ...read('captures.json'), appVersion: version };
  const evidence = realEvidence(manifest);
  const config = read('configuration.json');
  const copies = read('fiches.json');
  const result = validatePlayPreparation(config, copies, evidence);
  assert.deepEqual(result.errors, []);
  assert.equal(
    result.blockers.some((i) => i.code.startsWith('assets.')),
    false,
  );
  assert.equal(
    result.blockers.some((i) => i.code === 'icon'),
    false,
  );
  // The game is played in two languages: each listing has its own pictures.
  for (const language of ['fr', 'en'])
    for (const [kind, least] of [
      ['phone', 4],
      ['tablet', 2],
      ['feature', 1],
    ] as const)
      assert.ok(
        manifest.assets.filter(
          (a: { kind: string; language?: string }) => a.kind === kind && a.language === language,
        ).length >= least,
        `${language} ${kind}`,
      );
  const first = { ...evidence.files[0] };
  Object.assign(evidence.files[0], { format: 'png', channels: 4 });
  assert.ok(
    validatePlayPreparation(config, copies, evidence).errors.some((i) => i.code === 'asset.format'),
  );
  Object.assign(evidence.files[0], first);
  // The Console only takes 16:9 tablet pictures: a 16:10 one is refused here first.
  const tablet = manifest.assets.find((a: { kind: string }) => a.kind === 'tablet');
  const tabletFile = evidence.files.find((f) => f.file === tablet.file);
  assert.ok(tabletFile);
  const height = tablet.height;
  tablet.height = tabletFile.height = 1600;
  assert.ok(
    validatePlayPreparation(config, copies, evidence).errors.some((i) => i.code === 'asset.tablet'),
  );
  tablet.height = tabletFile.height = height;
  evidence.buildHtmlSha256 = 'a-different-build';
  assert.ok(
    validatePlayPreparation(config, copies, evidence).errors.some((i) => i.code === 'assets.build'),
  );
});
