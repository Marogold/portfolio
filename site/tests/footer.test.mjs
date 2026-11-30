import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSite, FORBIDDEN, texte } from './helpers.mjs';

const ROLE =
  "Aujourd'hui, je pose les fondations de la gouvernance de l'IA en développement logiciel : un cadre clair pour que les équipes l'adoptent et expérimentent en confiance.";

function section(id) {
  const m = readSite().match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`));
  assert.ok(m, `section #${id} introuvable`);
  return m[0];
}

test('projets', () => {
  const s = section('projets');
  assert.match(s, /Brewno/);
  assert.match(s, /Memory-Cortex/);
  assert.match(s, /href="https:\/\/github\.com\/Marogold\/portfolio\/blob\/main\/projects\/brewno\/README\.md"/);
  assert.match(s, /href="https:\/\/github\.com\/Marogold\/portfolio\/blob\/main\/projects\/memory-cortex\/README\.md"/);
});

test('Memory-Cortex : en production, usage personnel', () => {
  const s = texte(section('projets'));
  assert.match(s, /Memory-Cortex Mémoire projet pour le travail assisté par agents\. En production, usage personnel : utilisé sur deux projets\./);
  assert.ok(!/Memory-Cortex est en développement/i.test(readSite()), 'ancien statut encore présent');
});

test('rôle verbatim, sans autre phrase sur l\'employeur', () => {
  const s = section('role');
  const sansTitre = texte(s.replace(/<h2>[\s\S]*?<\/h2>/, ''));
  assert.equal(sansTitre, ROLE);
});

test('contact', () => {
  const html = readSite();
  assert.ok(html.includes('https://www.linkedin.com/in/gauthierpascal'));
  assert.ok(html.includes('https://github.com/Marogold"') || html.includes('https://github.com/Marogold/'));
});

test('aperçu de partage', () => {
  const html = readSite();
  const meta = (attr, nom) => {
    const m = html.match(new RegExp(`<meta ${attr}="${nom}" content="([^"]+)"`));
    assert.ok(m, `balise ${nom} manquante`);
    return m[1];
  };
  const valeurs = [meta('name', 'description'), meta('property', 'og:title'), meta('property', 'og:description')];
  for (const v of valeurs) {
    for (const terme of FORBIDDEN) {
      assert.ok(!v.toLowerCase().includes(terme), `terme interdit dans une balise meta : ${terme}`);
    }
  }
});

test('lien vers la version détaillée : « le portfolio complet »', () => {
  const html = readSite();
  assert.match(html, /<a href="https:\/\/github\.com\/Marogold\/portfolio">Version détaillée : le portfolio complet<\/a>/);
  assert.ok(!/dépôt complet/.test(html), 'ancien libellé encore présent');
});
