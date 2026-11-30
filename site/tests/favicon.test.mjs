import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { readSite } from './helpers.mjs';

test('une icône est déclarée dans le head, vers un fichier local qui existe', () => {
  const head = readSite().match(/<head>[\s\S]*?<\/head>/)[0];
  const m = head.match(/<link rel="icon" href="([^"]+)"/);
  assert.ok(m, 'aucune <link rel="icon"> dans le head');
  assert.ok(!/^[a-z]+:|^\//i.test(m[1]), 'l\'icône doit être un chemin relatif (le site vit sous /portfolio/)');
  assert.ok(existsSync(new URL(`../${m[1]}`, import.meta.url)), `fichier introuvable : ${m[1]}`);
});

test('le favicon est un SVG net aux couleurs du thème, sans dégradé ni flou', () => {
  const svg = readFileSync(new URL('../favicon.svg', import.meta.url), 'utf8');
  assert.match(svg, /^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /shape-rendering="crispEdges"/);
  assert.ok(!/gradient|blur|filter|<script|<image/i.test(svg));
  for (const c of svg.match(/#[0-9a-f]{6}/gi) ?? []) {
    assert.ok(['#0f380f', '#cfe0a2', '#306230'].includes(c.toLowerCase()), `couleur hors palette : ${c}`);
  }
  assert.ok(svg.length < 2000, 'favicon trop lourd');
});
