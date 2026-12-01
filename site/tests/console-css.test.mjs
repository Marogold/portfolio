import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCss } from './helpers.mjs';

const VARIABLES = [
  '--console-fond',
  '--console-corps',
  '--console-bord',
  '--console-cadre',
  '--console-etiquette',
  '--console-bouton',
  '--console-croix',
  '--console-pilule',
  '--console-ligne-1',
  '--console-ligne-2',
];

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

test('console : les couleurs sont des variables du bloc :root', () => {
  const v = variables();
  for (const nom of VARIABLES) assert.match(v[nom] ?? '', /^#[0-9a-f]{6}$/i, `${nom} manquante ou mal formée`);
});

test('console : étiquettes lisibles (contraste AA) sur le corps et sur le cadre', () => {
  const v = variables();
  for (const fond of ['--console-corps', '--console-cadre']) {
    const r = contraste(v['--console-etiquette'], v[fond]);
    assert.ok(r >= 4.5, `étiquette sur ${fond} : ${r.toFixed(2)} < 4.5`);
  }
});

test('console : lettres A et B lisibles sur leur bouton (contraste AA)', () => {
  const v = variables();
  const r = contraste(v['--couleur-panneau'], v['--console-bouton']);
  assert.ok(r >= 4.5, `lettre sur bouton : ${r.toFixed(2)} < 4.5`);
});

test('console : les deux dispositions de console ont leur condition exacte', () => {
  const css = readCss();
  assert.ok(css.includes('@media (min-width: 721px) and (min-height: 561px)'), 'disposition debout');
  assert.ok(
    css.includes('@media (orientation: landscape) and (min-width: 600px) and (min-height: 240px) and (max-height: 560px)'),
    'disposition couchée',
  );
});

test('console : l\'écran défile, a de la marge et un focus visible', () => {
  const css = readCss();
  assert.match(css, /\.ecran\s*\{[^}]*overflow-y:\s*auto/);
  assert.match(css, /\.ecran\s*\{[^}]*padding:/);
  assert.match(css, /\.ecran:focus-visible\s*\{[^}]*outline:/);
});

test('console : coins en escalier par clip-path, sans arrondi', () => {
  const css = readCss();
  assert.match(css, /clip-path:\s*polygon\(/);
  assert.ok(!/border-radius:\s*[1-9]/.test(css), 'border-radius non nul interdit');
});

test('console : les commandes sont cachées hors des deux dispositions de console', () => {
  assert.match(readCss(), /^\.commandes\s*\{[^}]*display:\s*none/m);
});

test('console : zones tactiles d\'au moins 44 px', () => {
  const css = readCss();
  assert.match(css, /\.commandes button\s*\{[^}]*min-width:\s*44px[^}]*min-height:\s*44px/);
});

test('console : marges de sécurité et hauteurs dynamiques', () => {
  const css = readCss();
  assert.ok(css.includes('env(safe-area-inset-left)'), 'marge de sécurité absente');
  assert.ok(css.includes('100dvh'), 'hauteur en dvh absente');
});
