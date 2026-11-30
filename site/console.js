// Moteur de la console : défilement automatique et manuel de l'écran.
// Aucune dépendance ; le moteur ne touche jamais au DOM.

export const VITESSES = [13, 20, 30, 45, 68, 101]; // px par seconde
export const INDEX_DEPART = 2;
export const VITESSE_FLECHE = 320; // px par seconde, flèche maintenue
export const PAS_CLAVIER = 80; // px, activation d'une flèche au clavier

const defilementMax = (ecran) => Math.max(0, ecran.scrollHeight - ecran.clientHeight);
const borner = (valeur, min, max) => Math.min(max, Math.max(min, valeur));

export function estALaFin(ecran) {
  return ecran.scrollTop + ecran.clientHeight >= ecran.scrollHeight - 1;
}

export function creerMoteur({ ecran, reduireMouvement }) {
  let auto = false;
  let index = INDEX_DEPART;
  let sens = 0;
  // Le navigateur arrondit scrollTop à l'entier : on garde la position exacte nous-mêmes
  // et on ne la relit que si le lecteur a déplacé l'écran.
  let position = 0;
  let ecrit = 0;

  const deplacer = (delta) => {
    if (Math.abs(ecran.scrollTop - ecrit) > 1.5) position = ecran.scrollTop;
    position = borner(position + delta, 0, defilementMax(ecran));
    ecran.scrollTop = position;
    ecrit = ecran.scrollTop;
  };

  const changerVitesse = (pas) => {
    if (reduireMouvement) return index;
    index = borner(index + pas, 0, VITESSES.length - 1);
    return index;
  };

  return {
    basculerStart() {
      if (reduireMouvement) return false;
      if (auto) {
        auto = false;
        return false;
      }
      if (estALaFin(ecran)) return false;
      auto = true;
      return true;
    },
    plusVite: () => changerVitesse(1),
    moinsVite: () => changerVitesse(-1),
    maintenir(nouveauSens) {
      auto = false;
      sens = nouveauSens;
    },
    relacher() {
      sens = 0;
    },
    interrompre() {
      auto = false;
      sens = 0;
    },
    select() {
      auto = false;
      sens = 0;
      ecran.scrollTop = 0;
      position = 0;
      ecrit = ecran.scrollTop;
    },
    avancer(dtMs) {
      const secondes = dtMs / 1000;
      if (sens !== 0) {
        deplacer(sens * VITESSE_FLECHE * secondes);
      } else if (auto) {
        deplacer(VITESSES[index] * secondes);
        if (estALaFin(ecran)) auto = false;
      }
    },
    etat: () => ({ auto, index }),
  };
}

// Colle au DOM : seule partie qui touche au document. Sans script, les boutons restent désactivés.
export function brancher(doc) {
  const ecran = doc.getElementById('ecran');
  const etat = doc.getElementById('etat');
  if (!ecran) return;
  const fenetre = doc.defaultView;
  // Tout défilement est lancé par le lecteur et s'arrête à son moindre geste : on ne désactive
  // pas Start/A/B sous « réduire les animations » (ils auraient l'air cassés).
  const moteur = creerMoteur({ ecran, reduireMouvement: false });
  const bouton = (nom) => doc.querySelector(`[data-commande="${nom}"]`);
  const start = bouton('start');
  let tenu = false;
  let boucle = 0;
  let dernier = 0;

  const dire = (texte) => {
    etat.textContent = texte;
  };
  const synchroStart = () => start.setAttribute('aria-pressed', String(moteur.etat().auto));

  const pas = (maintenant) => {
    moteur.avancer(maintenant - dernier);
    dernier = maintenant;
    if (moteur.etat().auto || tenu) {
      boucle = fenetre.requestAnimationFrame(pas);
      return;
    }
    boucle = 0;
    synchroStart();
    if (estALaFin(ecran)) dire('Fin du portfolio');
  };
  const lancer = () => {
    if (boucle) return;
    dernier = fenetre.performance.now();
    boucle = fenetre.requestAnimationFrame(pas);
  };
  const interrompre = () => {
    moteur.interrompre();
    tenu = false;
    synchroStart();
  };

  for (const b of doc.querySelectorAll('[data-commande]')) {
    const nom = b.dataset.commande;
    b.disabled = false;
  }

  for (const [nom, sens] of [['haut', -1], ['bas', 1]]) {
    const b = bouton(nom);
    b.addEventListener('pointerdown', (e) => {
      b.setPointerCapture?.(e.pointerId);
      tenu = true;
      moteur.maintenir(sens);
      synchroStart();
      lancer();
    });
    const fin = () => {
      tenu = false;
      moteur.relacher();
    };
    b.addEventListener('pointerup', fin);
    b.addEventListener('pointercancel', fin);
    b.addEventListener('click', (e) => {
      if (e.detail === 0) ecran.scrollTop += sens * PAS_CLAVIER; // clavier : un pas
    });
  }

  start.addEventListener('click', () => {
    const marche = moteur.basculerStart();
    synchroStart();
    dire(marche ? 'Défilement en cours' : estALaFin(ecran) ? 'Fin du portfolio : Select pour remonter' : 'Défilement en pause');
    if (marche) lancer();
  });
  // Téléphone (pointeur tactile) avec plein écran possible : le premier Select y passe aussi.
  let pleinEcranTente = false;
  const select = bouton('select');
  const pleinEcranPossible =
    Boolean(doc.fullscreenEnabled) && fenetre.matchMedia('(pointer: coarse)').matches;
  if (pleinEcranPossible) select.setAttribute('aria-label', 'Select : plein écran et retour en haut');
  select.addEventListener('click', () => {
    let message = 'Retour en haut';
    if (pleinEcranPossible && !pleinEcranTente && !doc.fullscreenElement) {
      pleinEcranTente = true;
      doc.documentElement.requestFullscreen().catch(() => {});
      message = 'Plein écran, retour en haut';
    }
    moteur.select();
    synchroStart();
    dire(message);
  });
  bouton('a').addEventListener('click', () => {
    dire(`Vitesse ${moteur.plusVite() + 1} sur ${VITESSES.length}`);
  });
  bouton('b').addEventListener('click', () => {
    dire(`Vitesse ${moteur.moinsVite() + 1} sur ${VITESSES.length}`);
  });

  // Toute intervention du lecteur sur l'écran arrête le défilement automatique.
  for (const type of ['wheel', 'touchstart', 'pointerdown']) {
    ecran.addEventListener(type, interrompre, { passive: true });
  }
  ecran.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) interrompre();
  });
}

if (typeof document !== 'undefined') brancher(document);
