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
    },
    avancer(dtMs) {
      const secondes = dtMs / 1000;
      if (sens !== 0) {
        ecran.scrollTop = borner(ecran.scrollTop + sens * VITESSE_FLECHE * secondes, 0, defilementMax(ecran));
      } else if (auto) {
        ecran.scrollTop = borner(ecran.scrollTop + VITESSES[index] * secondes, 0, defilementMax(ecran));
        if (estALaFin(ecran)) auto = false;
      }
    },
    etat: () => ({ auto, index }),
  };
}
