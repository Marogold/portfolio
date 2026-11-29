import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSite, readCss } from './helpers.mjs';

const FIL_CONDUCTEUR =
  "Des garde-fous qui rendent l'expérimentation sûre. Chez Brewno, l'IA propose et l'application décide, donc je peux la laisser agir vite sans risquer mes données. À plus grande échelle, le principe est le même : un périmètre clair et des protections explicites, donc les équipes osent essayer.";

const texte = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function niveaux() {
  const m = readSite().match(/<ol class="schema">([\s\S]*?)<\/ol>/);
  assert.ok(m, '<ol class="schema"> introuvable');
  return [...m[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => texte(x[1]));
}

test('h1', () => {
  const m = readSite().match(/<h1>([\s\S]*?)<\/h1>/);
  assert.ok(m, '<h1> introuvable');
  assert.ok(texte(m[1]).includes("Des garde-fous qui rendent l'expérimentation sûre"));
});

test('fil conducteur verbatim', () => {
  assert.ok(texte(readSite()).includes(FIL_CONDUCTEUR));
});

test('schéma à trois niveaux', () => {
  const li = niveaux();
  assert.equal(li.length, 3);
  assert.match(li[0], /^1\b/);
  assert.match(li[1], /^2\b/);
  assert.match(li[2], /^3\b/);
  assert.match(li[0], /lecture/i);
  assert.match(li[1], /réversible/i);
  assert.match(li[2], /destructif/i);
});

test('niveau 3', () => {
  assert.ok(niveaux()[2].includes("geste explicite à l'écran"));
});

test('module Contrôle', () => {
  assert.ok(readSite().includes('Module Contrôle'));
});

test('étapes avant et après le schéma', () => {
  const html = texte(readSite());
  assert.ok(html.includes("L'IA propose une action"));
  assert.ok(html.includes('Service métier : exécute'));
});

test("pas d'image pour le schéma", () => {
  const m = readSite().match(/<section class="schema-bloc"[\s\S]*?<\/section>/);
  assert.ok(m, 'section du schéma introuvable');
  assert.ok(!/<img/i.test(m[0]));
});

test('étroit', () => {
  const m = readCss().match(/\.schema\s*\{([^}]*)\}/);
  assert.ok(m, 'règle .schema introuvable');
  assert.match(m[1], /overflow-wrap|max-width:\s*100%/);
  for (const w of m[1].matchAll(/(?:min-|max-)?width:\s*(\d+)px/g)) {
    assert.ok(Number(w[1]) <= 320, `largeur fixe trop grande sur .schema : ${w[1]}px`);
  }
});

test('variables de thème', () => {
  const css = readCss().replace(/\/\*[\s\S]*?\*\//g, '').trim();
  assert.ok(css.startsWith(':root'), 'le CSS doit commencer par :root');
  const blocs = css.match(/:root\s*\{[^}]*\}/g) ?? [];
  assert.equal(blocs.length, 1, 'un seul bloc :root');
  for (const v of ['--couleur-fond', '--couleur-texte', '--couleur-accent', '--police-texte', '--espace']) {
    assert.ok(blocs[0].includes(`${v}:`), `variable manquante : ${v}`);
  }
  const horsRoot = css.replace(blocs[0], '');
  assert.ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(horsRoot), 'couleur littérale hors du bloc :root');
});
