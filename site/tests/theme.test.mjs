import test from 'node:test';
import assert from 'node:assert/strict';
import { readCss } from './helpers.mjs';

function variables() {
  const bloc = readCss().match(/:root\s*\{([^}]*)\}/)[1];
  return Object.fromEntries([...bloc.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
function lum(hex) {
  const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contraste(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

test('thème cartouche : texte et accent restent lisibles (WCAG AA) sur fond et panneau', () => {
  const v = variables();
  for (const fond of ['--couleur-fond', '--couleur-panneau']) {
    assert.ok(v[fond], `${fond} manquant`);
    for (const texte of ['--couleur-texte', '--couleur-discret', '--couleur-accent']) {
      const r = contraste(v[texte], v[fond]);
      assert.ok(r >= 4.5, `${texte} sur ${fond} : ${r.toFixed(2)} < 4.5`);
    }
    assert.ok(contraste(v['--couleur-texte'], v[fond]) >= 7, `texte sur ${fond} sous 7`);
  }
});

test('thème cartouche : cadres nets, sans arrondi ni flou', () => {
  const css = readCss();
  assert.match(css, /border-radius:\s*0/);
  assert.ok(!/blur|gradient|border-radius:\s*[1-9]/.test(css), 'flou, dégradé ou arrondi interdit');
  assert.match(css, /box-shadow:\s*[\d.]+rem [\d.]+rem 0 var\(--couleur-accent\)/);
});

import { existsSync, statSync } from 'node:fs';

test('police pixel des titres : auto-hébergée, avec licence et repli lisible', () => {
  const css = readCss();
  assert.match(css, /@font-face\s*\{[^}]*font-family:\s*"Bitcount"/);
  assert.match(css, /src:\s*url\("fonts\/bitcount-700\.woff2"\)\s*format\("woff2"\)/);
  assert.match(css, /font-display:\s*swap/);
  assert.ok(!/url\("https?:/.test(css), 'police chargée depuis l\'extérieur');
  const police = new URL('../fonts/bitcount-700.woff2', import.meta.url);
  assert.ok(existsSync(police), 'fichier de police absent');
  assert.ok(statSync(police).size < 30000, 'police trop lourde');
  assert.ok(existsSync(new URL('../fonts/OFL.txt', import.meta.url)), 'licence OFL absente');
  assert.match(css, /--police-pixel:\s*"Bitcount",\s*ui-monospace/);
});

test('la police pixel ne sert qu\'aux titres, pas au texte courant', () => {
  const css = readCss();
  const corps = css.match(/body\s*\{[^}]*\}/)[0];
  assert.ok(!/Bitcount|--police-pixel/.test(corps), 'police pixel sur le corps du texte');
});

test('titres en police pixel : assez grands (Bitcount : h2 >= 1.8rem, h3 >= 1.45rem)', () => {
  const css = readCss();
  const taille = (sel) => parseFloat(css.match(new RegExp(`\\n${sel}\\s*\\{[^}]*font-size:\\s*([\\d.]+)rem`))[1]);
  assert.ok(taille('h2') >= 1.8, 'h2 trop petit');
  assert.ok(taille('h3') >= 1.45, 'h3 trop petit');
});

test('police pixel Bitcount sur h1, h2 et h3, poids 700 réel du fichier (pas de faux gras), mots espacés', () => {
  const css = readCss();
  assert.match(css, /h1,\s*h2,\s*h3\s*\{[^}]*font-family:\s*var\(--police-pixel\)[^}]*font-weight:\s*700[^}]*word-spacing:\s*0\.1/);
});

test('h1 : retour à la ligne équilibré (text-wrap: balance), jamais un mot orphelin', () => {
  assert.match(readCss(), /h1\s*\{[^}]*text-wrap:\s*balance/);
});
