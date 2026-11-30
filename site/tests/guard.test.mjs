import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSite, FORBIDDEN } from './helpers.mjs';

test('lang fr', () => {
  assert.match(readSite(), /<html[^>]*\slang="fr"/);
});

test('aucune fuite', () => {
  const html = readSite().toLowerCase();
  for (const term of FORBIDDEN) {
    assert.ok(!html.includes(term), `terme interdit présent : ${term}`);
  }
});

const SCRIPT_AUTORISE = '<script type="module" src="console.js"></script>';

/** Balises <script …></script> d'un fragment HTML, telles qu'écrites. */
const balisesScript = (html) => html.match(/<script\b[\s\S]*?<\/script>/gi) ?? [];

/** Vrai si le fragment n'a que la balise locale autorisée, au plus une fois. */
const scriptsConformes = (html) => {
  const balises = balisesScript(html);
  return balises.length <= 1 && balises.every((b) => b === SCRIPT_AUTORISE);
};

test('règle des scripts : seule la balise locale console.js est permise (jamais intégré ni externe)', () => {
  assert.ok(scriptsConformes(''));
  assert.ok(scriptsConformes(`<body>${SCRIPT_AUTORISE}</body>`));
  assert.ok(!scriptsConformes(`${SCRIPT_AUTORISE}${SCRIPT_AUTORISE}`), 'deux balises');
  assert.ok(!scriptsConformes('<script>alert(1)</script>'), 'script intégré');
  assert.ok(!scriptsConformes('<script type="module" src="https://exemple.test/x.js"></script>'), 'script externe');
  assert.ok(!scriptsConformes('<script src="console.js"></script>'), 'balise différente de celle du plan');
  assert.ok(scriptsConformes(readSite()), 'la page ne respecte pas la règle des scripts');
});

test('aucune ressource externe', () => {
  const html = readSite();
  assert.ok(!/\ssrc="https?:/i.test(html), 'src externe interdit');
  assert.ok(!/<link[^>]+href="https?:/i.test(html), 'feuille de style ou police externe interdite');
});
