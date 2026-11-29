import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const siteDir = fileURLToPath(new URL('..', import.meta.url));

/** Contenu de site/index.html, en texte. */
export function readSite() {
  return readFileSync(`${siteDir}index.html`, 'utf8');
}

/** Contenu de site/style.css, en texte. */
export function readCss() {
  return readFileSync(`${siteDir}style.css`, 'utf8');
}

// Termes qui ne doivent apparaître nulle part : texte, alt, meta, commentaires.
export const FORBIDDEN = [
  'desjardins',
  'bibliothèque de skills',
  'gabarit',
  'brewmaster-pro',
  'memory-cortex/src',
];
