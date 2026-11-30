import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  VITESSES,
  INDEX_DEPART,
  VITESSE_FLECHE,
  PAS_CLAVIER,
  estALaFin,
  creerMoteur,
} from '../console.js';

const faux = (o = {}) => ({ scrollTop: 0, clientHeight: 300, scrollHeight: 1000, ...o });
const moteur = (ecran = faux(), reduireMouvement = false) => ({ ecran, m: creerMoteur({ ecran, reduireMouvement }) });

test('constantes du plan', () => {
  assert.deepEqual(VITESSES, [13, 20, 30, 45, 68, 101]);
  assert.equal(INDEX_DEPART, 2);
  assert.equal(VITESSE_FLECHE, 320);
  assert.equal(PAS_CLAVIER, 80);
});

test('le module se charge sous Node sans document', () => {
  assert.equal(typeof document, 'undefined');
});

test('estALaFin : vrai à 1 px près', () => {
  assert.equal(estALaFin(faux({ scrollTop: 0 })), false);
  assert.equal(estALaFin(faux({ scrollTop: 699 })), true);
  assert.equal(estALaFin(faux({ scrollTop: 700 })), true);
});

test('Start démarre puis met en pause', () => {
  const { m } = moteur();
  assert.equal(m.basculerStart(), true);
  assert.equal(m.etat().auto, true);
  assert.equal(m.basculerStart(), false);
  assert.equal(m.etat().auto, false);
});

test('auto à la vitesse de départ : 30 px en une seconde', () => {
  const { ecran, m } = moteur();
  m.basculerStart();
  m.avancer(1000);
  assert.equal(ecran.scrollTop, 30);
});

test('A accélère par paliers, borné à la vitesse maximale', () => {
  const { ecran, m } = moteur();
  m.basculerStart();
  m.plusVite();
  m.plusVite();
  m.avancer(1000);
  assert.equal(ecran.scrollTop, 68);
  for (let i = 0; i < 6; i++) m.plusVite();
  assert.equal(m.etat().index, VITESSES.length - 1);
});

test('B ralentit par paliers, borné à la vitesse minimale', () => {
  const { m } = moteur();
  for (let i = 0; i < 6; i++) m.moinsVite();
  assert.equal(m.etat().index, 0);
});

test('flèche bas maintenue : 320 px par seconde, jusqu\'au relâchement', () => {
  const { ecran, m } = moteur();
  m.maintenir(1);
  m.avancer(1000);
  assert.equal(ecran.scrollTop, 320);
  m.relacher();
  m.avancer(1000);
  assert.equal(ecran.scrollTop, 320);
});

test('flèche haut maintenue : ne passe jamais sous 0', () => {
  const { ecran, m } = moteur(faux({ scrollTop: 100 }));
  m.maintenir(-1);
  m.avancer(1000);
  assert.equal(ecran.scrollTop, 0);
});

test('un geste du lecteur interrompt le défilement automatique', () => {
  const { ecran, m } = moteur();
  m.basculerStart();
  m.interrompre();
  assert.equal(m.etat().auto, false);
  m.avancer(1000);
  assert.equal(ecran.scrollTop, 0);
});

test('Start déjà tout en bas : ne démarre pas', () => {
  const { m } = moteur(faux({ scrollTop: 700 }));
  assert.equal(m.basculerStart(), false);
  assert.equal(m.etat().auto, false);
});

test('l\'auto s\'arrête à la fin du contenu', () => {
  const { ecran, m } = moteur(faux({ scrollTop: 650 }));
  m.basculerStart();
  m.avancer(3000);
  assert.equal(ecran.scrollTop, 700);
  assert.equal(m.etat().auto, false);
});

test('redimensionnement en cours de route : la nouvelle fin est respectée', () => {
  const { ecran, m } = moteur(faux({ scrollTop: 50 }));
  m.basculerStart();
  m.avancer(1000);
  assert.equal(ecran.scrollTop, 80);
  ecran.scrollHeight = 400;
  m.avancer(10000);
  assert.equal(ecran.scrollTop, 100);
  assert.equal(m.etat().auto, false);
});

test('Select remonte tout en haut et arrête l\'auto', () => {
  const { ecran, m } = moteur(faux({ scrollTop: 500 }));
  m.basculerStart();
  m.select();
  assert.equal(ecran.scrollTop, 0);
  assert.equal(m.etat().auto, false);
});

test('mouvement réduit : Start, A et B sans effet, Select fonctionne', () => {
  const { ecran, m } = moteur(faux({ scrollTop: 500 }), true);
  assert.equal(m.basculerStart(), false);
  assert.equal(m.etat().auto, false);
  m.plusVite();
  m.moinsVite();
  assert.equal(m.etat().index, INDEX_DEPART);
  m.select();
  assert.equal(ecran.scrollTop, 0);
});
