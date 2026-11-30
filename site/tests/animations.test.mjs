import test from 'node:test';
import assert from 'node:assert/strict';
import { readCss } from './helpers.mjs';

const css = () => readCss();

test('aucune animation en boucle infinie', () => {
  assert.ok(!/infinite/.test(css()), 'boucle infinie interdite');
});

test('toute animation et transition avance par pas (steps), jamais en douceur', () => {
  const lignes = css().match(/^\s*(animation|transition)\s*:[^;]+;/gm) ?? [];
  assert.ok(lignes.length >= 5, `animations attendues, trouvé ${lignes.length}`);
  for (const l of lignes) {
    if (/animation\s*:\s*none|transition\s*:\s*none/.test(l)) continue;
    assert.match(l, /steps\(/, `mouvement doux interdit : ${l.trim()}`);
  }
});

test('prefers-reduced-motion coupe toutes les animations et transitions', () => {
  const m = css().match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?\})\s*\}/);
  assert.ok(m, 'bloc prefers-reduced-motion absent');
  assert.match(m[1], /animation:\s*none\s*!important/);
  assert.match(m[1], /transition:\s*none\s*!important/);
});

test('keyframes : seulement transform, opacity et box-shadow (pas de mise en page animée)', () => {
  const blocs = css().match(/@keyframes[^{]+\{([\s\S]*?\n\})/g) ?? [];
  assert.ok(blocs.length >= 3, 'keyframes attendus : descente, allumer, clignote');
  for (const b of blocs) {
    const props = [...b.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]);
    for (const p of props) assert.ok(['transform', 'opacity', 'box-shadow'].includes(p), `propriété animée interdite : ${p}`);
  }
});

test('le titre descend au chargement, une seule fois', () => {
  const h1 = css().match(/\nh1\s*\{[^}]*\}/)[0];
  assert.match(h1, /animation:\s*descente\s+[\d.]+s\s+steps\(\d+(,\s*[a-z-]+)?\)\s+1\b/);
});

test('cartes : enfoncement au survol et au clavier (focus-within)', () => {
  const c = css();
  assert.match(c, /article:hover[^{]*\{[^}]*transform:\s*translate\(/);
  assert.match(c, /article:focus-within/);
});

test('liens : curseur ▶ au survol et au focus clavier, texte (pas emoji)', () => {
  const c = css();
  assert.match(c, /a:hover::before/);
  assert.match(c, /a:focus-visible::before/);
  assert.match(c, /\\25B6\\FE0E/i);
});

test('niveaux de risque : barres de blocs, allumage au survol', () => {
  const c = css();
  assert.match(c, /--couleur-vide:/);
  for (const n of [1, 2, 3]) assert.match(c, new RegExp(`\\.schema li:nth-child\\(${n}\\):hover::before`));
  for (const n of [1, 2, 3]) assert.match(c, new RegExp(`@keyframes allumer-${n}\\b`));
});

test('le titre reste visible pendant toute la descente (jamais d\'opacité 0 au départ)', () => {
  const bloc = css().match(/@keyframes descente\s*\{[\s\S]*?\n\}/)[0];
  assert.ok(!/opacity/.test(bloc), 'descente ne doit pas masquer le titre');
});

test('barres de niveau : trois cases dessinées par ombres autour d\'un point (la première case incluse)', () => {
  const c = css();
  assert.match(c, /\.schema li::after\s*\{[^}]*0 0 0 0\.35rem var\(--couleur-vide\),\s*1rem 0 0 0\.35rem var\(--couleur-vide\),\s*2rem 0 0 0\.35rem var\(--couleur-vide\)/);
  assert.match(c, /\.schema li::before,\s*\.schema li::after\s*\{[^}]*width:\s*0;[^}]*height:\s*0/);
});

test('curseur ▶ : accroché au bord gauche du lien avec une marge, centré en hauteur (ne colle pas les contours)', () => {
  const bloc = css().match(/a:hover::before,\s*a:focus-visible::before\s*\{[^}]*\}/)[0];
  assert.match(bloc, /right:\s*100%/);
  assert.match(bloc, /margin-right:\s*0\.[2-9]\d*rem/);
  assert.match(bloc, /top:\s*50%/);
  assert.match(bloc, /transform:\s*translateY\(-50%\)/);
  assert.ok(!/left:\s*-/.test(bloc), 'ancien décalage à gauche encore présent');
});

test('cartes : marge intérieure gauche >= 1.4rem pour loger le curseur ▶ sans toucher le contour', () => {
  const art = css().match(/\narticle\s*\{[^}]*\}/)[0];
  const m = art.match(/padding:\s*var\(--espace\)\s+var\(--espace\)\s+var\(--espace\)\s+([\d.]+)rem/);
  assert.ok(m, 'padding gauche explicite attendu');
  assert.ok(parseFloat(m[1]) >= 1.4, `marge gauche ${m[1]}rem trop faible`);
});

test('pied de page : pas de curseur ▶ sur les liens côte à côte (il masquerait le lien voisin)', () => {
  const c = css();
  assert.match(c, /footer a:hover::before,\s*footer a:focus-visible::before\s*\{[^}]*content:\s*none/);
});
