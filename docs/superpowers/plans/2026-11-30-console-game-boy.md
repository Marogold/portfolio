# Console Game Boy autour du portfolio : plan de construction

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** Le portfolio défile dans l'écran d'une console rétro (noir charbon) avec croix, Start, Select, A et B fonctionnels, en trois dispositions (debout, couchée, sans console).

**Architecture :** `index.html` garde son contenu intact : `<header>`, `<main>` et `<footer>` passent dans un conteneur `.ecran` qui défile ; les commandes sont après l'écran dans le DOM (ordre de tabulation) et placées par CSS grid. Le CSS choisit la disposition par media queries. Un seul fichier `console.js` (module ES) contient un moteur pur, testable sans navigateur, et une fine couche qui le branche au DOM.

**Tech Stack :** HTML, CSS, JavaScript natif, `node --test` (aucune dépendance).

**Spec :** `docs/superpowers/specs/2026-11-30-console-game-boy-design.md`

## Global Constraints

- Aucun texte du site ne change ; seuls l'habillage et le comportement changent.
- Un seul fichier JavaScript local `site/console.js`, chargé par `<script type="module" src="console.js"></script>` ; aucun script intégré, externe ou tiers ; aucune librairie.
- Le CSS commence par l'unique bloc `:root` ; toute couleur de la console y est une variable `--console-*` ; aucune couleur littérale ailleurs.
- Aucun `border-radius` non nul, aucun dégradé, aucun flou : formes arrondies = `clip-path: polygon` en escalier.
- Polices : Bitcount pour les titres (déjà en place), police système pour le texte ; aucune ressource externe.
- Dispositions : debout `(min-width: 721px) and (min-height: 561px)` ; couchée `(orientation: landscape) and (min-width: 600px) and (min-height: 341px) and (max-height: 560px)` ; sinon sans console (cadre sombre, bandeau « PORTFOLIO », page verte qui défile normalement).
- Vitesses de défilement automatique : `[13, 20, 30, 45, 68, 101]` px/s, départ à l'index 2 ; flèches en continu à 320 px/s ; pas clavier de 80 px.
- Zones tactiles des commandes : au moins 44 px ; hauteurs en `dvh` ; marges de sécurité `env(safe-area-inset-*)`.
- Mouvement réduit : Start, A et B désactivés ; les sauts sont instantanés.
- Branche : `feat/console-game-boy`, un commit par tâche, PR vers `main`. `npm test` reste vert à chaque commit.

## Review Focus

1. Ombres décalées des cartes coupées à droite ou en bas dans l'écran : attendu, elles restent entières.
2. JavaScript absent ou module en échec : l'écran défile à la molette et au clavier, les boutons restent visibles mais désactivés.
3. Mouvement réduit : Start, A et B n'ont aucun effet, Select remonte quand même, rien ne s'anime.
4. Défilement automatique : s'arrête à la fin du contenu, au moindre geste du lecteur, et suit un redimensionnement ou une rotation en cours de route.
5. Clavier : l'écran est atteignable avant les commandes, son focus est visible, les flèches natives défilent.

---

### Task 1 : Moteur pur et règle des scripts

**Files:**
- Create: `site/console.js`
- Modify: `site/tests/guard.test.mjs`
- Test: `site/tests/console-moteur.test.mjs`

**Interfaces:**
- Produces (exports de `site/console.js`) :
  - `VITESSES: number[]`, `INDEX_DEPART = 2`, `VITESSE_FLECHE = 320`, `PAS_CLAVIER = 80`
  - `estALaFin(ecran: {scrollTop:number, clientHeight:number, scrollHeight:number}): boolean` (vrai à 1 px près)
  - `creerMoteur({ ecran, reduireMouvement }: { ecran: object, reduireMouvement: boolean }): Moteur`
  - `Moteur` : `basculerStart(): boolean` (nouvel état auto), `plusVite(): number`, `moinsVite(): number` (nouvel index), `maintenir(sens: -1 | 1): void`, `relacher(): void`, `interrompre(): void`, `select(): void`, `avancer(dtMs: number): void`, `etat(): { auto: boolean, index: number }`
- Rien dans le fichier ne touche `document` à l'import (il doit se charger sous Node).

- [ ] **Step 1: Écrire les tests qui échouent** dans `console-moteur.test.mjs`, avec un faux écran modifiable `{scrollTop:0, clientHeight:300, scrollHeight:1000}` :
  - `basculerStart` : premier appel renvoie `true` et `etat().auto === true` ; second appel renvoie `false`.
  - `avancer(1000)` en auto à l'index de départ : `scrollTop` passe à 30.
  - `plusVite()` deux fois puis `avancer(1000)` : `scrollTop` de 68 ; `plusVite()` six fois ne dépasse pas l'index 5 ; `moinsVite()` six fois ne passe pas sous l'index 0.
  - `maintenir(1)` puis `avancer(1000)` : `scrollTop` de 320 ; `maintenir(-1)` revient vers 0 sans passer sous 0 ; `relacher()` arrête le mouvement.
  - `interrompre()` pendant l'auto : `etat().auto === false` et `avancer(1000)` ne bouge plus.
  - Fin de contenu : avec `scrollTop` à 700 (`clientHeight` 300, `scrollHeight` 1000), `basculerStart()` renvoie `false` ; en auto, un `avancer` qui atteint la fin met `etat().auto` à `false`.
  - Redimensionnement : en auto, passer `scrollHeight` à 400 et `clientHeight` à 300 entre deux `avancer` fait s'arrêter à la nouvelle fin.
  - `select()` met `scrollTop` à 0 et arrête l'auto.
  - Mouvement réduit (`reduireMouvement: true`) : `basculerStart()` renvoie `false`, `plusVite()` et `moinsVite()` laissent l'index inchangé, `select()` fonctionne.
  - `import * as m from '../console.js'` réussit sous Node sans `document`.
- [ ] **Step 2: Lancer** `node --test site/tests/console-moteur.test.mjs`. Attendu : échec (fichier absent).
- [ ] **Step 3: Implémenter** `site/console.js` selon les signatures ci-dessus. Le moteur lit `ecran` à chaque `avancer` (jamais de valeurs en cache) et écrit seulement `ecran.scrollTop`.
- [ ] **Step 4: Assouplir `guard.test.mjs`** : remplacer le test « balise `<script>` interdite » par : toute balise `<script` de la page doit être exactement `<script type="module" src="console.js"></script>`, au plus une fois (aucun script intégré ni externe). Le test « aucune ressource externe » garde le reste (`src` externe, feuille externe).
- [ ] **Step 5: Lancer** `npm test`. Attendu : tout passe.
- [ ] **Step 6: Commit** `git add site/console.js site/tests/console-moteur.test.mjs site/tests/guard.test.mjs && git commit -m "feat(site): moteur de la console et règle des scripts assouplie"`

### Task 2 : Thème et dispositions de la console (CSS)

**Files:**
- Modify: `site/style.css` (bloc `:root`, puis nouvelles règles avant le bloc `@media (prefers-reduced-motion)`)
- Test: `site/tests/console-css.test.mjs`

**Interfaces:**
- Consumes : variables existantes (`--couleur-fond`, `--couleur-texte`, `--couleur-vide`, `--couleur-accent`, `--police-pixel`, `--espace`).
- Produces : variables `--console-fond`, `--console-corps`, `--console-bord`, `--console-cadre`, `--console-etiquette`, `--console-bouton`, `--console-croix`, `--console-pilule`, `--console-ligne-1`, `--console-ligne-2` (valeurs : `#0b0b0d`, `#2a2a30`, `#3b3b44`, `#15151a`, `#a9a9b3`, `#8b3a5c`, `#0e0e11`, `#4a4a54`, `#8b3a5c`, `#3a4fa8`) ; classes `.console`, `.console-corps`, `.console-cadre`, `.console-bandeau`, `.ecran`, `.commandes`, `.croix`, `.bouton-ab`, `.pilule`.

- [ ] **Step 1: Écrire les tests qui échouent** dans `console-css.test.mjs` (même style regex que `theme.test.mjs`, qui exporte déjà son calcul de contraste : le recopier) :
  - Chaque variable `--console-*` ci-dessus est dans l'unique bloc `:root`.
  - `--console-etiquette` a un contraste d'au moins 4,5 sur `--console-corps` et sur `--console-cadre`.
  - Les trois conditions de media query des Global Constraints existent à l'identique.
  - `.ecran` a `overflow-y: auto`, du `padding` et un `:focus-visible` avec `outline`.
  - Le CSS contient `clip-path: polygon` et aucun `border-radius` non nul (déjà vérifié par `theme.test.mjs`, qui doit rester vert).
  - `.commandes` est `display: none` hors des deux media queries de console.
  - Les boutons `.commandes button` ont une taille minimale de 44 px (`min-width` et `min-height`).
- [ ] **Step 2: Lancer** `node --test site/tests/console-css.test.mjs`. Attendu : échec.
- [ ] **Step 3: Implémenter** les variables et les règles. Hors media query (sans console) : `.console` plein écran en `--console-fond`, `.console-cadre` sombre avec `.console-bandeau` (« PORTFOLIO », police `--police-pixel`, lignes `--console-ligne-1/2` de part et d'autre), `.ecran` en flux normal sur `--couleur-fond` ; le contenu `header`, `main`, `footer` garde ses règles actuelles. Debout : colonne centrée de 560 px de large au maximum, hauteur `min(100dvh - 2rem, 752px)`, `.ecran` en `flex: 1` avec `min-height: 14rem`, commandes sous l'écran (croix à gauche, A et B à droite, Select et Start au centre). Couchée : trois colonnes (croix, cadre, commandes) sur toute la largeur utile, `.ecran` `flex: 1`, Select et Start sous A et B. Coins en escalier par `clip-path: polygon` sur `.console-corps` (8 px) et `.console-cadre` (6 px) ; A et B en octogone `polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)`. Couleur de barre de défilement par `scrollbar-color` avec les variables du thème. En couchée, `.console` a un `padding` en `env(safe-area-inset-left|right|top|bottom)` ; ajouter à `console-css.test.mjs` un test qui vérifie la présence de `env(safe-area-inset-left)`.
- [ ] **Step 4: Lancer** `npm test`. Attendu : tout passe.
- [ ] **Step 5: Commit** `git add site/style.css site/tests/console-css.test.mjs && git commit -m "feat(site): thème et dispositions de la console"`

### Task 3 : Structure HTML

**Files:**
- Modify: `site/index.html`
- Test: `site/tests/console-structure.test.mjs`

**Interfaces:**
- Consumes : classes de la tâche 2 ; `console.js` (tâche 1).
- Produces : `#ecran` (`<div class="ecran" id="ecran" tabindex="0" role="region" aria-label="Portfolio">`) contenant les éléments `<header>`, `<main>` et `<footer>` inchangés ; boutons `<button type="button" disabled data-commande="haut|bas|select|start|a|b" aria-label="…">` (libellés : « Défiler vers le haut », « Défiler vers le bas », « Select : retour en haut », « Start : lire ou mettre en pause le défilement », « A : défilement plus rapide », « B : défilement plus lent ») ; croix gauche et droite en `<span aria-hidden="true">` ; `<p class="sr-only" role="status" id="etat"></p>` ; la balise script de la tâche 1.

- [ ] **Step 1: Écrire les tests qui échouent** :
  - `<header>`, `<main>` et `<footer>` sont tous dans `#ecran`, dans cet ordre, et `.commandes` vient après la fin de `#ecran` dans le DOM.
  - `#ecran` a `tabindex="0"`, `role="region"` et un `aria-label`.
  - Exactement six boutons `data-commande`, tous `disabled` et avec un `aria-label` en français non vide.
  - Une seule balise script, exactement `<script type="module" src="console.js"></script>`, placée en fin de `<body>`.
  - Le texte visible de la page (sans balises ni commandes) est identique à celui d'avant : comparer à `git show HEAD:site/index.html` passé par `texte()`.
- [ ] **Step 2: Lancer** `node --test site/tests/console-structure.test.mjs`. Attendu : échec.
- [ ] **Step 3: Modifier `index.html`** : envelopper `header`, `main`, `footer` dans `.console` > `.console-corps` > `.console-cadre` (bandeau puis `#ecran`), puis ajouter `.commandes` après `.console-cadre`, la région `#etat` et la balise script. Ajouter la classe `.sr-only` (masquage visuel standard) dans `style.css`. Passer la balise `<meta name="viewport">` à `width=device-width, initial-scale=1, viewport-fit=cover` (sans quoi les marges de sécurité de la tâche 2 restent à 0), avec un test qui la vérifie dans `console-structure.test.mjs`.
- [ ] **Step 4: Lancer** `npm test`. Attendu : tout passe, y compris `hero`, `proofs`, `sprites` et `footer`.
- [ ] **Step 5: Commit** `git add site/index.html site/style.css site/tests/console-structure.test.mjs && git commit -m "feat(site): structure HTML de la console"`

### Task 4 : Branchement au DOM et vérification dans un navigateur

**Files:**
- Modify: `site/console.js`

**Interfaces:**
- Consumes : `creerMoteur`, `PAS_CLAVIER`, `estALaFin` (tâche 1) ; `#ecran`, `[data-commande]`, `#etat` (tâche 3).
- Produces : `brancher(doc: Document): void`, exportée et appelée à l'import uniquement si `typeof document !== 'undefined'`.

- [ ] **Step 1: Implémenter `brancher`** :
  - Active les boutons (retire `disabled`), sauf Start, A et B si `matchMedia('(prefers-reduced-motion: reduce)').matches`.
  - Boucle `requestAnimationFrame` qui appelle `avancer(dt)` tant que l'auto ou un maintien est actif.
  - Haut et bas : `pointerdown` → `maintenir(∓1)`, `pointerup`, `pointercancel` et `pointerleave` → `relacher()` ; activation clavier (`click` avec `detail === 0`) → décale `scrollTop` de `PAS_CLAVIER`.
  - Start → `basculerStart()` et met à jour `aria-pressed` ; Select → `select()` ; A → `plusVite()` ; B → `moinsVite()` ; chaque action écrit une courte phrase dans `#etat` (« Défilement automatique en route », « En pause », « Vitesse 3 sur 6 », « Retour en haut »).
  - `wheel`, `touchstart` et `pointerdown` sur `#ecran`, et les touches de défilement (flèches, PageHaut, PageBas, Début, Fin, Espace) dans `#ecran` → `interrompre()`.
- [ ] **Step 2: Lancer** `npm test`. Attendu : tout passe (le moteur n'a pas changé).
- [ ] **Step 3: Vérifier dans un navigateur** (Playwright via `npx`, en lançant un serveur statique sur `site/`) à 1280×800, 1366×600, 844×390 et 390×844 : une capture par taille, et pour les trois premières, cliquer Start, attendre 3 secondes, vérifier que `#ecran.scrollTop` a augmenté puis que cliquer Select le ramène à 0. À 390×844, vérifier que `.commandes` est invisible. Corriger ce qui cloche avec un test de non-régression quand il est testable.
- [ ] **Step 4: Commit** `git add site/console.js && git commit -m "feat(site): commandes de la console branchées"`

### Task 5 : Clôture

**Files:**
- Modify: `docs/superpowers/specs/2026-11-30-console-game-boy-design.md`

- [ ] **Step 1:** Remplacer la ligne « Statut : en attente d'approbation de Pascal. » par « Statut : approuvé par Pascal le 2026-11-30, construit sur `feat/console-game-boy`. »
- [ ] **Step 2: Lancer** `npm test`. Attendu : tout passe.
- [ ] **Step 3: Commit et PR** : `git add docs && git commit -m "docs: design de la console approuvé"`, pousser la branche, ouvrir la PR vers `main` avec les captures de la tâche 4.
