# Design : le portfolio défile dans l'écran d'une console rétro

Date : 2026-11-30. Statut : approuvé par Pascal ; construit sur la branche feat/console-game-boy.

## Intention et pourquoi

Sur grand écran, le site est une colonne étroite posée sur une immense étendue de vert pâle. C'est lumineux, fatigant et vide. Pascal veut foncer les côtés et renforcer la direction « jeu vidéo rétro, cartouche Game Boy » : le portfolio défile **à l'intérieur de l'écran d'une console** sur un fond sombre.

Public visé : recruteur, futur collègue. L'impression recherchée reste : on comprend ses cas d'usage en quelques secondes et il paraît solide. La console est un décor qui sert cette lecture, pas un obstacle.

## Buts, non-buts, anti-buts

Buts :
- Sur ordinateur, fond de page sombre, console centrée, texte du portfolio dans l'écran vert qui défile.
- Commandes de la console qui fonctionnent : croix, Start, Select, A, B.
- Sur téléphone, lecture confortable, sans cadre qui bloque le défilement.

Non-buts (hors de cette version) :
- Le code secret (haut, haut, bas, bas, gauche, droite, B, A) : bonus ultérieur, avec les autres animations.
- Version anglaise, changement de contenu, nouvelles sections.

Anti-buts (un échec même si « ça marche ») :
- Le défilement qui démarre tout seul ou qui se bat avec le geste du lecteur.
- Un texte trop petit pour être lu, un écran de console couchée trop bas pour lire (d'où le repli sans console), ou une page inutilisable sans JavaScript.
- Une régression d'accessibilité (clavier, lecteur d'écran, mouvement réduit).

## Contraintes tirées du dépôt

- Site statique dans `site/` (index.html, style.css, polices locales), publié par GitHub Pages après `npm test`.
- Aujourd'hui, **aucun JavaScript**, et le test `guard.test.mjs` refuse toute balise `<script>`.
- Le thème vit dans le bloc `:root` de `style.css` ; les tests exigent : contraste AA des textes, aucun `border-radius` non nul, aucun dégradé ni flou, police pixel Bitcount auto-hébergée (titres seulement), aucune ressource externe.
- Les animations existantes se coupent avec `prefers-reduced-motion`.
- On ne touche à aucun texte du site : seul l'habillage et le comportement changent.

## Approches envisagées

1. **HTML, CSS et un petit JavaScript sans dépendance dans la page actuelle (choisie).** Console dessinée en CSS, boutons réels, un fichier local. Peu de code, cohérent avec le reste du site, fonctionne sur GitHub Pages sans étape de build.
2. Reprise avec un framework (React ou autre). Rejetée : une page statique ne le justifie pas, et ça ajoute un build et des dépendances.
3. Console en image (PNG ou SVG) avec le texte superposé. Rejetée : moins nette, difficile à adapter aux tailles d'écran, et le texte doit défiler dans une zone précise.

Pascal a laissé le « comment » à notre choix : l'approche 1 est un choix de Claude, pas une décision de Pascal.

## Ce que Pascal a décidé

Ordinateur :
- Fond de page noir charbon, console noir charbon (variante « A » des maquettes), cadre d'écran le plus sombre avec le bandeau « PORTFOLIO ».
- Son nom n'apparaît pas au-dessus de la croix.
- L'écran vert contient tout le portfolio et défile. La page elle-même ne défile pas.
- Aucun défilement ne démarre seul. Flèches de la croix : défilement manuel. Start : défilement automatique très lent, façon générique de jeu. Start pendant le défilement : pause. Select : retour tout en haut.
- A et B : A accélère le défilement automatique, B le ralentit.

Téléphone en portrait :
- Plus de console. On garde le cadre le plus sombre avec le bandeau « PORTFOLIO » ; la page verte défile normalement à l'intérieur.

Téléphone en paysage (choisi par Pascal, contre la recommandation de Claude de garder la page normale pour cette première version) :
- Console couchée, façon portable horizontal : l'écran au centre, la croix à gauche, A et B à droite. Les mêmes commandes qu'ailleurs.

Règles :
- On assouplit la règle « aucun script » : un seul fichier JavaScript local, sans librairie, sans appel externe ; le test garde son intention (aucun script externe ni intégré à la page). Sans JavaScript, l'écran défile quand même à la molette et au clavier.

## Choix de Claude (à corriger au besoin)

- **Coins en escalier** (`clip-path: polygon`) au lieu de `border-radius`, pour respecter les tests et le style net du site.
- **Police des titres** : Bitcount (déjà hébergée), pas celle des maquettes.
- Le fichier se nomme `site/console.js`, chargé en `<script src="console.js" defer>`. Le test passe de « aucune balise script » à « aucun script intégré ni externe ».
- Gauche et droite de la croix ne font rien dans cette version ; haut et bas défilent, en continu tant qu'on appuie.
- Le défilement automatique s'arrête dès que le lecteur touche la molette, le clavier ou l'écran, et à la fin du contenu. Vitesse de départ d'environ 30 px par seconde ; A et B changent la vitesse par paliers (environ 1,5 fois), avec un minimum et un maximum.
- Avec `prefers-reduced-motion`, Start ne lance pas de défilement automatique et les sauts sont instantanés, sans animation douce.
- Aucun raccourci clavier global (on ne détourne pas Entrée ni les flèches de la page) ; les boutons de la console sont de vrais `<button>` avec un `aria-label` en français, atteignables au clavier.
- Trois dispositions, choisies par le CSS seul :
  - **Console debout** (ordinateur, fenêtre assez grande).
  - **Console couchée** quand la fenêtre est en paysage et basse (environ 560 px de haut ou moins) : téléphone en paysage, mais aussi une fenêtre d'ordinateur large et basse. Select et Start se placent dans la colonne de droite, sous A et B.
  - **Sans console** (cadre sombre et bandeau seulement) en portrait étroit (environ 720 px de large ou moins), et si la fenêtre est trop basse pour lire dans la console couchée (environ 340 px de haut ou moins).
- Console couchée : texte de l'écran de la même taille qu'ailleurs (pas de réduction), zones tactiles d'au moins 44 px, défilement au doigt dans l'écran, hauteurs en `dvh` (la barre du navigateur mobile change la hauteur), marges de sécurité pour l'encoche.

## Ce qui reste à celui qui construit

- Dimensions exactes et mise à l'échelle de la console selon la hauteur de la fenêtre (le texte de l'écran doit rester lisible : sous le seuil, on passe en mode téléphone plutôt que de réduire le texte).
- Valeurs exactes des couleurs de la console, ajoutées comme variables dans `:root` (étiquettes avec contraste AA sur le corps).
- Structure HTML, nombre de paliers de vitesse, durée de la répétition des flèches.
- Écran qui défile : prévoir du padding pour que les ombres décalées des cartes ne soient pas coupées ; l'écran doit être atteignable au clavier (`tabindex="0"`, nom accessible).
- Tests : mettre à jour `guard.test.mjs`, ajouter des tests pour la console (structure, boutons, variables du thème, comportement de `console.js`).
- Pour modifier le dépôt, un accès en écriture sera nécessaire.
