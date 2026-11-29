import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSite } from './helpers.mjs';

// Termes qui ne doivent apparaître nulle part : texte, alt, meta, commentaires.
export const FORBIDDEN = [
  'desjardins',
  'bibliothèque de skills',
  'gabarit',
  'brewmaster-pro',
  'memory-cortex/src',
];

test('lang fr', () => {
  assert.match(readSite(), /<html[^>]*\slang="fr"/);
});

test('aucune fuite', () => {
  const html = readSite().toLowerCase();
  for (const term of FORBIDDEN) {
    assert.ok(!html.includes(term), `terme interdit présent : ${term}`);
  }
});

test('aucune ressource externe', () => {
  const html = readSite();
  assert.ok(!/<script/i.test(html), 'balise <script> interdite');
  assert.ok(!/\ssrc="https?:/i.test(html), 'src externe interdit');
  assert.ok(!/<link[^>]+href="https?:/i.test(html), 'feuille de style ou police externe interdite');
});
