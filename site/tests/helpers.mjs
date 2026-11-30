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
  'brewmaster-pro',
  'memory-cortex/src',
];

/** Texte visible d'un fragment HTML : sans balises, « &amp; » décodé, espaces réduits. */
export const texte = (html) =>
  html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
