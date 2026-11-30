import test from 'node:test';
import assert from 'node:assert/strict';
import { readSite, readCss, texte } from './helpers.mjs';

const html = () => readSite();
const bande = () => html().match(/<section id="hors-clavier"[\s\S]*?<\/section>/)?.[0] ?? '';

test('bande « Hors clavier » : juste après « Rôle actuel », avant le pied de page', () => {
  const h = html();
  assert.ok(bande(), 'section #hors-clavier absente');
  assert.ok(h.indexOf('id="role"') < h.indexOf('id="hors-clavier"'));
  assert.ok(h.indexOf('id="hors-clavier"') < h.indexOf('<footer'));
  assert.match(bande(), /<h2[^>]*>Hors clavier<\/h2>/);
});

test('six sprites étiquetés : Gaming, Vélo, Snowboard, Métal, Techno, Hockey', () => {
  const items = bande().match(/<li>[\s\S]*?<\/li>/g) ?? [];
  assert.equal(items.length, 6);
  const noms = items.map((li) => texte(li));
  assert.deepEqual(noms, ['Gaming', 'Vélo', 'Snowboard', 'Métal', 'Techno', 'Hockey']);
});

test('chaque sprite : SVG décoratif inline, deux images (f1, f2), cases nettes, couleurs par classes', () => {
  for (const li of bande().match(/<li>[\s\S]*?<\/li>/g)) {
    assert.match(li, /<svg[^>]*viewBox="0 0 16 16"[^>]*aria-hidden="true"[^>]*focusable="false"[^>]*shape-rendering="crispEdges"/);
    assert.match(li, /<g class="f1">/);
    assert.match(li, /<g class="f2">/);
    assert.ok(!/fill="#|stroke="#|style=/.test(li), 'couleur littérale dans le SVG');
  }
});

test('aucune image, aucune marque : pas de logo d\'équipe', () => {
  assert.ok(!/<img/.test(bande()));
  assert.ok(!/canadiens|habs|nhl|logo/i.test(bande()), 'référence de marque interdite');
});

test('CSS : image 2 cachée au repos, bascule f1/f2 en trois cycles au survol, par pas', () => {
  const c = readCss();
  assert.match(c, /\.f2\s*\{[^}]*opacity:\s*0/);
  assert.match(c, /@keyframes bascule-1/);
  assert.match(c, /@keyframes bascule-2/);
  assert.match(c, /\.sprites li:hover \.f1\s*\{[^}]*animation:\s*bascule-1\s+[\d.]+s\s+steps\(1,\s*end\)\s+3\b/);
  assert.match(c, /\.sprites li:hover \.f2\s*\{[^}]*animation:\s*bascule-2\s+[\d.]+s\s+steps\(1,\s*end\)\s+3\b/);
  assert.match(c, /\.c1\s*\{[^}]*fill:\s*var\(--couleur-texte\)/);
});
