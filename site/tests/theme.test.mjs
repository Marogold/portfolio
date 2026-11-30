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
