import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSite, texte } from './helpers.mjs';

const CAPACITES = [
  "Plus de 25 ans à diriger la qualité, du jeu vidéo AAA jusqu'à Desjardins.",
  "Ancien Scrum Master et Product Owner : une pratique ne vaut que si l'équipe se l'approprie. Je bâtis la qualité avec elle, dès le début.",
  "Je reste proche du technique et j'utilise une IA encadrée : ce portfolio en est la preuve.",
];

function liste() {
  const m = readSite().match(/<section id="capacites"[\s\S]*?<\/section>/);
  assert.ok(m, 'section #capacites introuvable');
  return [...m[0].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => texte(x[1]));
}

test('trois capacités verbatim', () => {
  assert.deepEqual(liste(), CAPACITES);
});

test('la première nomme l\'employeur', () => {
  assert.match(liste()[0], /Desjardins/);
});
