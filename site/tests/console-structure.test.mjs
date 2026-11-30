import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSite, readCss } from './helpers.mjs';

const SCRIPT = '<script type="module" src="console.js"></script>';
const COMMANDES = ['haut', 'bas', 'select', 'start', 'a', 'b'];

test('le contenu est dans #ecran, dans l\'ordre header, main, footer ; les commandes viennent après', () => {
  const html = readSite();
  const ecran = html.indexOf('id="ecran"');
  const [header, main, footer] = ['<header>', '<main>', '<footer>'].map((t) => html.indexOf(t));
  assert.ok(ecran > 0, '#ecran absent');
  assert.ok(ecran < header && header < main && main < footer, 'ordre header, main, footer dans #ecran');
  assert.ok(html.indexOf('class="console-bandeau"') < ecran, 'le bandeau précède l\'écran');
  assert.ok(html.indexOf('class="commandes"') > html.indexOf('</footer>'), 'les commandes suivent l\'écran dans le DOM');
});

test('#ecran est atteignable au clavier et nommé', () => {
  const m = readSite().match(/<div class="ecran" id="ecran"([^>]*)>/);
  assert.ok(m, 'division #ecran introuvable');
  assert.match(m[1], /tabindex="0"/);
  assert.match(m[1], /role="region"/);
  assert.match(m[1], /aria-label="[^"]+"/);
});

test('six commandes : vrais boutons désactivés sans script, avec un nom en français', () => {
  const boutons = [...readSite().matchAll(/<button\b([^>]*)>/g)].map((m) => m[1]);
  const noms = boutons.map((b) => b.match(/data-commande="(\w+)"/)?.[1]);
  assert.deepEqual([...noms].sort(), [...COMMANDES].sort());
  for (const b of boutons) {
    assert.match(b, /\bdisabled\b/, `bouton actif sans script : ${b}`);
    assert.match(b, /type="button"/);
    assert.match(b, /aria-label="[^"]{3,}"/, `nom accessible manquant : ${b}`);
  }
});

test('zone d\'état annoncée aux lecteurs d\'écran, masquée visuellement', () => {
  assert.match(readSite(), /<p class="sr-only" role="status" id="etat"><\/p>/);
  assert.match(readCss(), /\.sr-only\s*\{[^}]*(clip|position:\s*absolute)/);
});

test('une seule balise script, en fin de body', () => {
  const html = readSite();
  assert.equal(html.split(SCRIPT).length - 1, 1);
  const apres = html.slice(html.indexOf(SCRIPT) + SCRIPT.length, html.indexOf('</body>'));
  assert.equal(apres.trim(), '');
});

test('marges de sécurité : viewport-fit=cover', () => {
  assert.match(readSite(), /<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/);
});
