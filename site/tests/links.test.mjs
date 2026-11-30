import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readSite } from './helpers.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const BLOB = 'https://github.com/Marogold/portfolio/blob/main/';

const hrefs = () => [...readSite().matchAll(/<a\s[^>]*href="([^"]+)"/g)].map((m) => m[1]);

test('aucun lien relatif : GitHub Pages ne publie que site/', () => {
  for (const h of hrefs()) {
    assert.ok(h.startsWith('https://') || h.startsWith('#'), `lien relatif interdit : ${h}`);
  }
});

test('liens absolus bien formés en https', () => {
  for (const h of hrefs().filter((x) => !x.startsWith('#'))) {
    const u = new URL(h);
    assert.equal(u.protocol, 'https:', h);
  }
});

test('chaque lien vers le dépôt pointe vers un fichier qui existe', () => {
  const internes = hrefs().filter((h) => h.startsWith(BLOB));
  assert.ok(internes.length >= 4, 'au moins 4 liens vers le dépôt attendus');
  for (const h of internes) {
    const chemin = decodeURIComponent(h.slice(BLOB.length).split('#')[0]);
    assert.ok(existsSync(`${repoRoot}${chemin}`), `fichier introuvable pour ${h}`);
  }
});
