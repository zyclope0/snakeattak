import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// Reports handed over as they were: their text is never edited, broken links included.
const ORIGINALS = /audit-source-2026-11[\\/]originaux/;

test('every relative link between the documents leads to a file', () => {
  const documents = [
    ...readdirSync(root).filter((name) => name.endsWith('.md')),
    ...readdirSync(join(root, 'docs'), { recursive: true, encoding: 'utf8' })
      .filter((name) => name.endsWith('.md') && !ORIGINALS.test(name))
      .map((name) => join('docs', name)),
  ];
  const broken: string[] = [];
  let checked = 0;
  for (const document of documents) {
    const text = readFileSync(join(root, document), 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const [, link] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      // Addresses, anchors of the same page and paths of another machine are not files here.
      if (/^(?:[a-z]+:|[#</])/.test(link)) continue;
      checked++;
      const target = resolve(root, dirname(document), decodeURI(link.split('#')[0]));
      if (!existsSync(target)) broken.push(`${document} -> ${link}`);
    }
  }
  assert.ok(checked > 100, `Only ${checked} links read`);
  assert.deepEqual(broken, []);
});
