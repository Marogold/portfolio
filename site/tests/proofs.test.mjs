import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSite } from './helpers.mjs';

const texte = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function section(id) {
  const m = readSite().match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`));
  assert.ok(m, `section #${id} introuvable`);
  return m[0];
}

const articles = () => [...section('preuves').matchAll(/<article>([\s\S]*?)<\/article>/g)].map((x) => texte(x[1]));

test('trois preuves', () => {
  assert.equal(articles().length, 3);
});

test('contenu des preuves', () => {
  const [parite, e2e, niveau3] = articles();
  assert.match(parite, /test de parité/i);
  assert.match(e2e, /E2E mockés|tests? de bout en bout mockés?/i);
  assert.match(e2e, /réel/i);
  assert.match(niveau3, /niveau 3/i);
  assert.match(niveau3, /tests/i);
});

test('limites assumées reprises du README', () => {
  const limites = texte(section('limites'));
  for (const phrase of [
    "Brewno n'a pas encore d'utilisateurs externes",
    'Le SAST est informatif et non bloquant',
    "Deux workflows sur 22 n'ont pas encore de bloc de permissions explicite",
    'Memory-Cortex est en production pour mon usage personnel',
    "non vérifiables de l'extérieur",
  ]) {
    assert.ok(limites.includes(phrase), `limite manquante : ${phrase}`);
  }
});

test('chiffres datés', () => {
  const sections = readSite().match(/<section[\s\S]*?<\/section>/g) ?? [];
  for (const s of sections) {
    const t = texte(s);
    const sansDates = t.replace(/\d{4}-\d{2}-\d{2}/g, '');
    if (/\d{3,}/.test(sansDates)) {
      assert.match(t, /\d{4}-\d{2}-\d{2}/, `nombre non daté dans : ${t.slice(0, 60)}…`);
    }
  }
});
