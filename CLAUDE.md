# CLAUDE.md — PL-screen’

Ce fichier guide Claude Code pour travailler sur ce dépôt. Il complète la charte commune `../CLAUDE.md` (v2.2) et déclare les écarts de ce projet. Langue du projet : **français** (interface, commentaires, commits, README). Réponds et commente en français.

## Vue d'ensemble

**PL-screen’** est un outil de classe à projeter, inspiré de Classroomscreen, qui garde la spécificité du déroulé de PL-planif’ : un **écran projeté composé de widgets** posés sur une grille aimantée 12 × 8, **un écran par étape** du déroulé (minuté avec passage automatique, ou pas à pas), des widgets gardés d'une étape à l'autre, un accueil par classes (liste d'élèves, modèles de screens), des réglages (menus Widgets / Fond / Déroulé / Élèves) et une projection épurée avec une pastille de commandes qui se cache.

- Page web unique, sans serveur, sans compte, sans build.
- Dépôt : GitHub `7nel/PL-screen` (créé par Pauline, premier push le 2026-12-04, sur son ordre). Chaque `git push` suivant reste **sur ordre de Pauline**.
- Licence : CC BY-NC 4.0.
- **PL-planif’ reste intact** : aucun fichier de PL-planif’ n'est modifié depuis ce projet, et il n'y a pas d'import des déroulés de PL-planif’.
- Plan de construction et décisions : `../direction-artistique/pl-screen/PLAN-PL-SCREEN.md` (validé le 2026-12-03). Maquette validée : `../direction-artistique/pl-screen/maquette-locale.html` (à servir avec `python3 -m http.server`).
- Confidentialité : **aucune donnée ne quitte le navigateur**, sauf la lecture des vidéos YouTube que l'enseignant·e choisit d'afficher (voir « Écarts assumés »). Les prénoms d'élèves restent sur l'ordinateur et dans le fichier de sauvegarde. Pas de télémétrie, d'analytics ni de service tiers de données.

## État

- Phase 0 (socle du dépôt) faite le 2026-12-03 : `index.html` n'affiche que le bloc d'identité et « En construction ».
- Phase 1 (données) faite le 2026-12-03 : module `Donnees` dans `index.html` (format versionné, lecture et écriture protégées, présents du jour), sans interface. Tests : `tests/donnees.mjs`.
- Phase 2 (accueil) faite le 2026-12-03 : classes et élèves (doublons signalés, affichage prénoms ou initiales), screens (Régler et Projeter affichent un message en attendant les phases 3 et 4 ; Dupliquer, Copier vers, Archiver, Supprimer sous « Plus »), cinq modèles fournis (`MODELES_FOURNIS`, sept depuis le 2026-12-04) et « Mes modèles », tri (usage ou nom, mémorisé dans `pl-screen-tri`), archives, recherche sans accents. Suppression en deux clics, Échap annule ou ferme. Tests : `tests/accueil.mjs`.
- Phase 3 (réglages) faite le 2026-12-03 : vue `#reglages/<id>` (l'adresse garde l'écran ouvert au rechargement ; Retour du navigateur → accueil). Menus Widgets (ajouter, aspect et couleur de l'étape), Fond (sable, sauge, profond, animé en aperçu fixe ; appliquer à toutes les étapes), Déroulé (titre, minuté ou pas à pas, nom et durée d'étape, déplacer, dupliquer, retirer, enregistrer comme modèle), Élèves (présents du jour, prénoms ou initiales). Grille aimantée 12 × 8 (glisser, coin, flèches, Maj + flèches, Suppr, Échap), plans par `z`, « Garder sur toutes les étapes ». Les widgets n'affichent qu'un aperçu fixe : contenu et fonctionnement en phase 5. Tests : `tests/reglages.mjs`.
- Phase 4 (projection) faite le 2026-12-03 : vue `#projection/<id>`, plein écran demandé pendant le clic sur « Projeter » (accueil ou réglages ; au rechargement, pas de plein écran, la pastille propose un bouton). Pastille (réglages, annoter, plein écran, ←, lecture/pause, →) cachée après 2,5 s avec le curseur ; flèches et PageUp/PageDown changent d'étape sans la montrer ; Échap hors plein écran → réglages, à l'étape projetée. Minuté : passage automatique, arrêt à la dernière étape ; pas à pas : lecture/pause fait tourner les minuteurs. Minuteurs (étape ou durée propre) et horloge déjà vivants en projection. Annotation (4 crayons, effacer), non enregistrée, effacée au changement d'étape. Widgets gardés jamais reconstruits ni déplacés dans le DOM. Tests : `tests/projection.mjs` (Chrome sans fenêtre refuse le plein écran : le test vérifie seulement que la demande part pendant le clic).
- Phase 5 (widgets) faite le 2026-12-04 : contenu réglé dans le panneau (fieldset « Contenu », saisie redessinant le seul widget concerné) et fonctionnement en projection. Consigne (titre, une étape par ligne), minuteur (durée de l'étape ou propre, anneau ou chiffres, « Recommencer », « Temps écoulé », pas de sonnerie), horloge (heure, date, les deux), mode de travail (texte libre ou six choix), feu (clic ou Entrée : vert → orange → rouge, non enregistré), groupes (présents du jour, taille 2 à 6, reste d'un élève rattaché au groupe précédent ; seule une graine est enregistrée, jamais de prénoms), tirage au sort (sans répétition par défaut, non enregistré), autocollant (11 images, 23 depuis l'ajout de la série « Examen »), planche de dessin (canevas, encre, « Effacer », non enregistrée), vidéo YouTube (lecteur chargé au clic sur « Lire la vidéo » seulement ; message en `file://` et hors ligne ; gardée, elle n'est jamais rechargée). Texte ajusté à la taille du widget (`ajuster()`, facteur `--k`). Contrastes des aspects calculés (voir « Écarts assumés »). Tests : `tests/widgets.mjs`.
- Phase 6 (fonds) faite le 2026-12-04 : six couleurs (sable, sauge, chaud = `--warn-soft`, pierre = `--surface-2`, profond, animé doux), fond animé qui dérive lentement (transform, 40 et 52 s) avec « Figer » (onglet Fond et pastille de projection, préférence `pl-screen-fond-fige`), arrêté par `prefers-reduced-motion`. Bibliothèque d'images commune à toutes les classes : module `Images`, base IndexedDB `pl-screen-images` (magasin `images`), image réduite à 2560 px et réenregistrée en JPEG (sans EXIF), clarté moyenne → texte clair ou foncé pour les aspects flou et transparent. Retirer une image remet au sable toutes les étapes qui l'utilisent (screens et modèles), après confirmation. Image introuvable → fond sable et message. Tests : `tests/fonds.mjs`.
- Phase 7 (sauvegarde) faite le 2026-12-04 : section « Sauvegarde » en bas de l'accueil (module `Sauvegarde`). Exporter : fichier `pl-screen-sauvegarde-AAAA-MM-JJ.json` avec données et images de la bibliothèque (base64). Importer : bilan du fichier, puis « Ajouter à mes données » (nouveaux identifiants, classe homonyme suffixée « (importée) ») ou « Remplacer mes données » (deux clics ; données d'avant gardées dans `pl-screen-data-v1-avant-import`, bouton « Revenir aux données d'avant l'import »). Les images ne sont jamais effacées par un import. Fichier illisible, d'un autre outil ou d'une version plus récente : refusé avec un message. Rappel en haut de l'accueil si des changements n'ont pas été exportés depuis plus de 7 jours (ou jamais) ; date du dernier export dans `pl-screen-derniere-sauvegarde`. Présents du jour et préférences hors du fichier. Tests : `tests/sauvegarde.mjs`.
- Phase 8 (finitions) faite le 2026-12-04 : aide intégrée (bouton « Aide » de l'en-tête, `<dialog id="aide">` natif, six parties ; ouverte depuis les réglages, elle montre « Régler un screen »). Contrôle de la charte : typographie française du texte visible (guillemets avec espace fine corrigés, meta description et manifeste), badge « gardé » passé de 12 à 16 px, polices réellement chargées, aucune requête externe, mouvement doublé de `prefers-reduced-motion`. README à jour avec une liste de vérification au vrai beamer. Tests : `tests/finitions.mjs`.
- Publication : premier push le 2026-12-04 avec `CACHE` = `plscreen-v1` ; `plscreen-v2` pour le bouton d'apparence ; GitHub Pages (`main`, racine) à activer par Pauline, adresse prévue `https://7nel.github.io/PL-screen/`. Désormais, incrémenter `CACHE` à chaque publication qui modifie un fichier mis en cache.
- Reste : le test au vrai beamer par Pauline.
- Débordements (2026-12-04) : taille minimale par type (`Donnees.MINI`, appliquée à la lecture et au redimensionnement) ; texte qui ne tient pas même à `--k` = 0,3 → classe `trop` (pointillé `--warn` et « Texte trop long » dans les réglages, note `#p-trop` dans le panneau) ; redimensionner réajuste le texte ; widget de moins de 130 px (`serre`) : minuteur et groupes retirent leur bouton. Tests dans `tests/widgets.mjs`.
- Texte des widgets (2026-12-04) : fieldset « Texte » du panneau (consigne, mode, horloge, minuteur, groupes, tirage) : `reglages.encreTexte` (auto, fonce = `--photo-fonce`, clair = `--photo-clair`, sauge, profond, orange = `--warn`) et `reglages.tailleTexte` (auto, grand, moyen, petit = plafond de `--k` à 85, 65, 45 % du maximum du type). Champs facultatifs, valeur inconnue = auto, format inchangé. Contraste calculé sur les couleurs affichées (`contrasteW`, formule WCAG ; fond animé : pire cas aux cœurs des taches ; image : non calculé ; flou d'arrière-plan ignoré), « Peu lisible » sous 4,5:1, sans blocage. Édition en projection : consigne et mode (double-clic ou Entrée ; `editer` / `terminer` dans `Projection`), mêmes bornes que le panneau, enregistrée ; changement d'étape ou sortie de la projection → validée ; flèches ignorées pendant la saisie. Limite : en plein écran, Échap quitte aussi le plein écran (navigateur). Tests : `tests/texte.mjs`.
- Ajouts du 2026-12-04 (soir) : série d'autocollants « Examen » (`s12`–`s23`, renommés selon la charte depuis les fichiers de Pauline) ; photos proposées en fond (`PHOTOS` dans `Reglages`, fond `photo:<id>`, ton fixé par le même calcul que `tonDe` : les trois sont sombres → texte clair) ; vidéo sans `autoplay` (le lecteur s'affiche, on appuie sur sa touche Lecture : Pauline restait bloquée sur une publicité qui ne démarrait pas ; cause non reproduite ici, Chromium sans publicité) et lien « Ouvrir sur YouTube » ; boutons des widgets cachés avec la pastille aussi inactifs (`pointer-events:none`). `CACHE` = `plscreen-v3`.
- Import par une IA (2026-12-04) : `IMPORT.md` (spécification version 1) et skill `skill/pl-screen-deroule/`. Le screen est livré dans `donnees.modeles` (classes vides) : « Ajouter à mes données » le met dans « Mes modèles », sans classe en double ; message d'import adapté. **Contrat** : tout changement du format, d'un type de widget, d'une valeur permise (fonds, autocollants, modes…) ou des tailles minimales se reporte dans `IMPORT.md`, puis `cp IMPORT.md skill/pl-screen-deroule/`, `verifier.py` si besoin, et l'archive (`cd skill && rm pl-screen-deroule.zip && zip -X -q -r pl-screen-deroule.zip pl-screen-deroule`) ; incrémenter la version de la spécification. `tests/import.mjs` échoue si la copie ou l'archive ne suivent pas. Au passage : la projection réajuste le texte de tous les widgets à chaque étape (un widget gardé change d'aspect sans être reconstruit).
- Outils et modèles (2026-12-04, nuit) : 7 types de widget de plus, format inchangé (un type inconnu d'une ancienne version deviendrait une consigne). `des` (1 à 3 dés, résultat écrit), `chrono` (compte le temps, démarré et arrêté dans le widget, indépendant du déroulé), `liste` (12 tâches, coches non enregistrées), `sondage` (météo intérieure ou choix A–D, mains levées comptées, Maj + clic ou clic droit = −1), `image` (photo proposée ou image de la bibliothèque, `cadrage`, `description`), `score` (1 à 6 équipes, + et −, plancher 0), `son` (jauge du micro, voir « Écarts assumés »). État de projection dans `Projection.etat` (`des`, `chronos`, `coches`, `votes`, `points`), gardé le temps de la projection, jamais enregistré ; `restaurer(el, w)` le remet sur un widget reconstruit. Boutons + et − des points et bouton du micro jamais cachés avec la pastille. Modèles fournis « Examen » et « Compétences sociales » (`MODELES_FOURNIS`, 7 modèles). Au passage : réajustement du texte quand une police finit de charger (`document.fonts` `loadingdone`), sinon le feu débordait au premier affichage. Spécification d'import version 2. `CACHE` = `plscreen-v4`. Tests : `tests/outils.mjs` (le micro y est remplacé par un oscillateur : Chrome sans fenêtre ne répond jamais à getUserMedia sous macOS).
- Widget PDF (2026-12-04, nuit) : type `pdf` (`reglages.doc` = id dans la bibliothèque, `page` de départ). Module `Documents` (base IndexedDB `pl-screen-documents`, magasin `documents` : `{ id, nom, blob, taille, pages, ajoute }`, 50 Mo par fichier), placé avant `Sauvegarde`. PDF.js 6.5.438 (paquet npm `pdfjs-dist`, empreinte sha512 vérifiée) copié dans `lib/pdfjs/` : `pdf.min.mjs`, `pdf.worker.min.mjs`, `LICENSE` ; chargé par `import()` au premier PDF, donc pas en `file://`. Rendu hors écran puis copié dans le canevas (`Documents.dessiner`), refait seulement si la taille ou la page change (`dessinerPdf`, appelé par `ajuster`). Page affichée en projection dans `Projection.etat.pages`, non enregistrée. Sauvegarde : champ `documents` (base64, doit commencer par `JVBER`), absent = aucun ; `fichier` reste 1 (une ancienne version ignore le champ). Retirer un PDF vide les widgets qui l'utilisent (`oublierDoc`). Spécification d'import version 3. `CACHE` = `plscreen-v5`. Tests : `tests/pdf.mjs` (PDF de 2 pages fabriqué dans la page).
- Suites de la critique Impeccable (2026-12-04, `.impeccable/critique/`) : en projection, repère des étapes en bas à gauche (`#repere`, un segment par étape, rempli au fil du temps en minuté ; préférence de l'ordinateur `pl-screen-repere`, case « Repère des étapes en projection » du menu Déroulé), position dans la pastille (`#pos-etape`), Espace = lecture/pause quand le focus est sur l'écran, fin du déroulé (`etat.fin` : repère terminé, pastille réaffichée, « Relancer la dernière étape ») ; l'ouverture en pause d'un screen minuté est gardée (choix de Pauline). Réglages : « Annuler le retrait » (en-tête, 12 s) et Cmd/Ctrl + Z après le retrait d'un widget ; « + Ajouter un widget » ouvre un menu en 4 familles (`FAMILLES`) ; panneau collant ; menu Déroulé en deux lignes (screen, étape) ; puces de teinte des fonds (`.teinte[data-teinte]`). Accueil : vignettes schématiques des modèles (`vignette()`), rappel d'export seulement s'il y a un vrai travail à perdre, « Screen vide », titres plus contrastés. Modèle « Travail en groupes » : consigne « La situation », mode 6 × 4. Zéro barré d'Atkinson gardé (lisibilité voulue par la charte). `CACHE` = `plscreen-v6`.
- Suites de la 2e critique Impeccable (2026-12-07, 26/40) : champ `ecran` du screen (`"clair"` défaut | `"sombre"`), posé en `data-ecran` sur `.stage`, `.vign` et `.teinte` ; les tokens y sont redéclarés (les dérivés aussi : calculés sur `:root`, ils ne suivraient pas), donc l'écran projeté ne suit plus le thème de l'ordinateur ; crayons lus sur la scène ; spécification d'import version 4. Bandeau d'étape `#bandeau` en projection (3 s au changement d'étape, 4 s « Fin du déroulé », suit la préférence du repère, `montrerBandeau`) ; à la fin, repère plein + « Fini » et roue crantée mise en avant (« Retour aux réglages », classe `propose`). « Projeter » part toujours de l'étape 1 ; `#projeter-etape` (« Projeter cette étape ») invisible mais à sa place à l'étape 1 (`garde-place`). `#statut-reglages` à largeur fixe, 2 lignes au plus (la barre ne bouge plus) ; message de l'accueil effacé au retour. Nouvelle étape nommée « Nouvelle étape » ; le titre du panneau suit le renommage ; boutons d'étape avec `aria-label` « Étape n sur N » ; familles du menu d'ajout en h3. `CACHE` = `plscreen-v7`.
- Suites de la 3e critique Impeccable (2026-12-07, 27/40) : `etat.lance` ; un minuté ouvert en pause garde la pastille (lecture `propose`) jusqu'au premier lancement ; `finirDeroule()` (fin du temps en minuté, ou → sur la dernière étape dans tout mode, libellé « Terminer le déroulé ») : bandeau « Fin du déroulé » gardé jusqu'au prochain geste (`montrerBandeau(html, 0)`), pastille gardée. Repère plus épais ; `libre(rangée, c0, c1)` place le repère (`data-place` g, c, d ; à droite, il monte au-dessus de la pastille) et le bandeau (haut, bas, ou `compact`). Couleur de widget « clair » affichée « Neutre », pastilles en `data-ecran` ; couleur en un seul `select#w-couleur` ; Dupliquer et Retirer l'étape sous « Plus » (`etat.plusEtape`). Aide : lignes en `max-width:34em` (le `ch` laissait ~90 signes), dialogue 680 px. `CACHE` = `plscreen-v8`.
- Suites de la 3e critique, points secondaires (2026-12-07) : en projection, Début et Fin (première, dernière étape) ; Espace lance ou met en pause partout sauf sur un bouton, un lien, un `summary` ou un `[role=button]` ; consigne et mode projetés en `role="group"` + `aria-roledescription="widget"` ; étape sans widget : son nom au milieu (`#etape-nue`) ; horloge sur deux chiffres (« 09:30 ») ; panneau des réglages remis en haut quand le widget ou l’étape change (`clePanneau`). Un screen créé depuis un modèle s’ouvre dans les réglages (`#reglages/<id>`) ; Bilan du modèle « Séance minutée » sur fond Chaud opaque (le fond animé distrayait). `CACHE` = `plscreen-v10`.
- Suites de la 4e critique Impeccable (2026-12-07, 29/40) : fin du déroulé = écran de clôture `#cloture` (voile + « C’est fini », sous le calque d’annotation et le repère, suit `etat.fin` et la préférence du repère ; plus de bandeau de fin) ; screen créé depuis un modèle : `Reglages.accueillir(id, nom)` → onglet Déroulé, `#d-titre` sélectionné, « Créé depuis le modèle … Donne-lui un nom. » ; accueil : recherche et tri dès 2 classes ou 6 screens, Archives seulement s’il y en a, « + Nouvelle classe » du haut caché sans classe ; onglets Widgets et Fond en deux `.ligne` comme Déroulé, `#onglet` à 127 px au moins (la scène ne bouge plus) ; `#aide-grille` dans un `details` ; widget gardé = contour pointillé (`.badge`), mot « gardé » au survol ; sous 900 px, `#statut-reglages` passe sous le titre. Contraste des widgets au beamer : en attente du test en classe (choix de Pauline). `CACHE` = `plscreen-v11`.
- Après la 4e critique (2026-12-07) : durée totale d’un minuté (`Commun.dureeTotale`, « 45 min », « 1 h 20 ») dans `metaScreen` (accueil) et sous le titre des réglages (`rendreEntete`, appelé par `rendreEtapes`) ; tous les widgets projetés ont `role="group"` + `aria-roledescription="widget"` et leur `aria-label`. « Remettre à zéro » était déjà caché au repos (`.repos .w .act`). `CACHE` = `plscreen-v12`.
- Écarts connus, non corrigés : dans l'aperçu des réglages à 500 px, les petites mentions des widgets (« Consigne », « Minuteur · durée propre ») tombent sous 16 px, car l'aperçu est une réduction de l'écran projeté ; en projection elles sont masquées.

## Modèle de données (format 1)

Décrit en tête du module `Donnees` dans `index.html` ; c'est la référence. En bref :

- `pl-screen-data-v1` : `{ version, modifie, classes, modeles }`. Classe → prénoms, affichage (prénoms ou initiales), screens. Screen → `minute` (passage automatique), `gardes` (widgets gardés sur toutes les étapes), `etapes`. Étape → nom, durée, fond, style et couleur de widget, widgets. Widget → `type`, `x`, `y`, `w`, `h` (grille 12 × 8), `z` (plan), `reglages`.
- `pl-screen-presents-v1` : présents du jour par classe, oubliés quand la date change.
- `pl-screen-data-v1-secours` : copie d'une donnée illisible, faite avant de repartir à vide.
- `pl-screen-data-v1-avant-import` : données d'avant un import « Remplacer », pour revenir en arrière.
- Fichier de sauvegarde : `{ application: "PL-screen", fichier: 1, format, exporte, donnees, images: [{ id, nom, largeur, hauteur, ton, ajoute, type, base64 }], documents: [{ id, nom, pages, taille, ajoute, base64 }] }`, décrit dans `Donnees.fichierSauvegarde` / `lireSauvegarde`. C'est un contrat avec les fichiers déjà exportés : ne jamais changer le sens d'un champ ; incrémenter `fichier` seulement si l'enveloppe change.
- Toute lecture passe par la normalisation (valeurs par défaut, bornes de la grille, ids uniques, prénoms nettoyés et dédoublonnés). Les champs inconnus de `reglages` sont gardés.
- Une donnée d'une version plus récente de l'outil met le module en lecture seule : elle n'est jamais écrasée.
- Changer le format : incrémenter `FORMAT` et ajouter une fonction dans `MIGRATIONS` (passage v → v + 1). Ne jamais changer le sens d'un champ existant.
- `window.PLScreenDonnees` expose le module pour les tests et la console.

## Organisation du script de `index.html`

Modules dans l'ordre : `Donnees` (format, stockage), `MODELES_FOURNIS`, `Commun`, `Images` (bibliothèque IndexedDB, lue au démarrage de façon asynchrone : `Images.pret`), `Sauvegarde` (export, import, rappel ; rendu appelé par `Accueil.rendre`) (données en mémoire, `sauver()` différé de 300 ms, `esc`, annonces `dire`, `montrer(vue)`), `Accueil`, `Reglages` (qui exporte aussi le rendu partagé avec la projection : `apercu(w, s, e, c, proj)`, `habiller`, `resume`, `ajuster`, `toutAjuster`, `presents`, `nomAffiche`, `idYoutube`, `FEUX`, `feuDepart`, minuteur et horloge), `Projection`, puis le routage par `location.hash` et le service worker. Les deux vues partagent l'objet `Commun.donnees` : ne jamais le réaffecter, seulement le modifier.

## Structure du dépôt

```
index.html       # l'application entière (HTML, CSS, script, aide intégrée)
manifest.json    # installation (PWA)
sw.js            # cache hors ligne des seuls fichiers du dépôt
icon-32.png, icon-180.png, icon-512.png, icon-maskable-512.png
fonts/           # Atkinson Hyperlegible (400, 400 italique, 700), Lexend
stickers/        # s01.png à s23.png : autocollants de Pauline (512 × 512, PNG transparents ; s12–s23 : série « Examen »)
fonds/           # photos proposées en fond (lac, cactus, route) : <id>.jpg 2560 px max et <id>-mini.jpg 480 px, réencodées sans métadonnées
lib/pdfjs/       # PDF.js (Mozilla, Apache 2.0) : pdf.min.mjs, pdf.worker.min.mjs, LICENSE
tests/           # tests Chrome sans fenêtre (node), hors cache du service worker
IMPORT.md        # spécification d'import pour une IA (version 4) : format, widgets, mise en page, questions, vérification, exemple
skill/           # skill Claude pl-screen-deroule (SKILL.md, copie d'IMPORT.md, verifier.py) et son archive pl-screen-deroule.zip
README.md, LICENSE, CLAUDE.md
```

L'aide intégrée est dans `index.html` (dialogue `#aide`) : la mettre à jour avec le README quand un comportement visible change.

Pas de `package.json`, pas de bundler, pas de linter. Les tests de `tests/` utilisent `node` et l'outil commun `../direction-artistique/cdp.mjs` (hors dépôt). Le `.gitignore` écarte `.DS_Store`, `.claude/`, `.codex/`, `.impeccable/` et `impeccable-report.json`.

Si le contenu devient volumineux (modèles fournis, par exemple), il peut passer dans `data/*.json` chargé par `fetch` (charte) ; à décider au moment voulu, en tenant compte du fonctionnement en `file://`.

## Technologies

- HTML/CSS/JavaScript **vanilla**, aucun framework, aucune dépendance npm, aucune étape de build.
- Polices autohébergées dans `fonts/` (`@font-face`) : Atkinson Hyperlegible pour le texte et l'interface, Lexend pour les chiffres, minuteurs et titres. Aucune ressource externe, sauf l'exception YouTube déclarée.
- Stockage : `localStorage` (préférences, classes, screens), toujours dans `try/catch` ; images importées dans IndexedDB (à partir de la phase 6) ; numéro de version du format de données.
- Hors ligne : `sw.js` + `manifest.json`. Changer `CACHE` dans `sw.js` (`plscreen-v1`, `plscreen-v2`…) à chaque publication qui modifie un fichier mis en cache, et ajouter tout nouveau fichier du dépôt à la liste `SHELL`.
- Thème clair/sombre : variables CSS de la charte, `prefers-color-scheme` + attribut `data-theme="light|dark"` sur `:root`. Bouton `#btn-theme` dans l'en-tête (automatique → clair → sombre), préférence `pl-screen-theme-mode` (absente = automatique), posée avant l'affichage par le petit script `#theme-tot` du `<head>` ; les deux `meta theme-color` suivent le choix.

## Commandes

```bash
open index.html                    # macOS, directement en file://
python3 -m http.server 8000        # pour le service worker, le manifest et YouTube (ne marche pas en file://)
# puis http://localhost:8000

# Vérification de syntaxe JS (node n'est pas installé ; jsc est fourni avec macOS)
python3 -c "import json;s=open('index.html',encoding='utf8').read();print('new Function('+json.dumps(s[s.index('<script>')+8:s.rindex('</script>')])+');print(\"OK\");')" > check.js \
  && /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc check.js
# (dans une session Claude Code, écrire check.js dans le scratchpad)

# Tests du format de données (serveur local lancé sur le port 8790)
python3 -m http.server 8790 &
node tests/donnees.mjs
node tests/accueil.mjs              # option : un dossier où écrire des captures
node tests/reglages.mjs             # idem
node tests/projection.mjs           # idem (environ 30 s : passage automatique réel)
node tests/widgets.mjs              # idem (aucune requête YouTube : la source de l'iframe est interceptée)
node tests/fonds.mjs                # idem (images fabriquées dans la page)
node tests/sauvegarde.mjs           # idem (téléchargement intercepté, réimport dans un profil vierge)
node tests/finitions.mjs            # idem (aide, typographie, polices, aucune requête externe)
node tests/texte.mjs                # idem (couleur, taille, édition du texte en projection)
node tests/import.mjs               # IMPORT.md : l'exemple s'importe sans correction ; skill et archive à jour
node tests/outils.mjs               # dés, chronomètre, liste, sondage, image, points, niveau sonore ; modèles Examen et Compétences sociales
node tests/pdf.mjs                  # widget PDF : import, rendu, pages, sauvegarde, retrait

git status && git log --oneline
```

## Conventions

- **Clés de stockage préfixées `pl-screen-`** (ex. `pl-screen-data-v1`, `pl-screen-theme-mode`). Raison : tous les sites de `7nel.github.io` partagent la même origine, donc le même `localStorage` (PL-planif’ y écrit déjà ses clés `apres-midi-…`). Sans préfixe propre, deux outils pourraient lire ou écraser les données l'un de l'autre. Même règle pour le nom de la base IndexedDB et pour le préfixe du cache du service worker (`plscreen-`).
- **`localStorage`** : toujours `try { … } catch (e) {}` ; lecture avec valeur par défaut ; `JSON.parse` protégé ; l'outil reste utilisable si le stockage est indisponible.
- **Format de données versionné** : toute nouvelle propriété a une valeur par défaut à la lecture et à l'import ; ne jamais renommer une clé ou un champ exporté sans migration. Le format du fichier de sauvegarde est un contrat avec les fichiers déjà exportés.
- **Échappement** : tout texte saisi inséré via `innerHTML` passe par une fonction `esc()` ; préférer `textContent`.
- **CSS** : tokens de la charte (noms actuels : `--bg`, `--surface`, `--surface-2`, `--line`, `--line-strong`, `--line-ctl`, `--ink`, `--ink-2`, `--accent`, `--accent-ink`, `--accent-soft`, `--mark`, `--mark-ink`, `--warn`, `--danger`…), jamais de couleur en dur dans un composant. Toute nouvelle couleur est définie en clair et en sombre, contraste calculé. Contours de champs et de boutons secondaires en `--line-ctl`. Pas d'anciens noms (`--muted`, `--border`…).
- **Rendu** : ne pas reconstruire le DOM à chaque tick du minuteur. Un widget « gardé sur toutes les étapes » n'est jamais reconstruit au changement d'étape : en particulier le lecteur vidéo, sinon la vidéo repart à zéro.
- **Mouvement** : règles de la charte (150 ms pour un retour de geste, 150–400 ms pour un changement d'état, version `prefers-reduced-motion` pour tout). Le fond animé est un écart déclaré ci-dessous.
- **Textes** : français de Suisse romande, typographie française (espace fine insécable U+202F avant `? ! ; :` et dans `« »`), apostrophe `’` dans **PL-screen’**. Consignes courtes, une action par phrase.
- **Commentaires** : en français, expliquant le pourquoi.
- **Accessibilité** : texte ≥ 18 px, cibles ≥ 44 px, focus visible, navigation clavier (grille : Tab, flèches, Maj + flèches, Suppr), aucune information portée par la couleur seule.

## Écarts assumés avec la charte commune

| Élément | Ce que fait PL-screen’ | Règle de la charte | Raison |
|---|---|---|---|
| Expression sur l'écran projeté | Fonds, autocollants et styles de widget sont permis sur l'écran projeté. | Niveau 3, garde-fou 2 : rien d'expressif sur l'écran projeté ; règle de mouvement 6. | L'écran projeté **est** l'outil : l'enseignant·e le compose pour sa classe. Les invariants (contraste, lisibilité, taille) restent dus pour le texte des widgets. |
| Vidéo YouTube en ligne | Widget vidéo : iframe `youtube-nocookie.com`, chargée seulement quand le widget est utilisé, avec la mention « nécessite internet ». Pas de fichiers vidéo locaux. | Aucune ressource externe ; aucune donnée envoyée. | Seule ressource externe. Le choix de la vidéo est fait par l'enseignant·e ; YouTube reçoit la requête de lecture (adresse IP, vidéo demandée). Ne marche pas en `file://` : tester avec un serveur local. Jamais mis en cache par `sw.js`. |
| Fonds | Couleurs unies (tokens du socle), images importées, fond animé doux : deux taches floues qui dérivent (transform seul, 40 et 52 s, sans rebond), bouton « Figer » dans l'onglet Fond et dans la pastille, arrêt si `prefers-reduced-motion`. | Pas de dégradé décoratif ; aucun mouvement décoratif ; pas de nouvelle teinte hors socle. | Ambiance de classe choisie par l'enseignant·e. Texte des widgets ≥ 4,5:1 sur les couleurs (chaud et pierre : ≥ 8,5:1) et au cœur des taches du fond animé. |
| Texte sur image | `--photo-fonce #253433` et `--photo-clair #f4f0e8`, mêmes valeurs en clair et en sombre, pour les aspects flou et transparent posés sur une image importée ; verre à 72 % de `--surface` sur une image. | Couleurs du thème. | Une image ne change pas avec le thème : le texte suit la clarté moyenne de l'image. Verre à 72 % : ≥ 4,85:1 même sur un pixel noir ou blanc (calcul). Flou et transparent sur image : **contraste non garanti** (image variée), l'interface le dit. |
| Styles de widget | Opaque (4 couleurs), verre, flou, transparent. | Teintes du socle uniquement ; pas d'effet. | Lisibilité sur des fonds variés. Texte ≥ 4,5:1 calculé pour les 4 fonds × 4 aspects × 4 couleurs, en clair et en sombre (le plus bas : 5,27:1, opaque profond en sombre ; fond animé pris au cœur de ses taches). Le flou sur fond sombre utilise un voile `--deep` : avec `--surface` il tombait à 4,42:1. Flou d'arrière-plan et images importées (phase 6) non pris en compte. |
| Feu de classe | `--feu-rouge #d2452f`, `--feu-orange #f09a1f`, `--feu-vert #2f9a57`, mêmes valeurs en clair et en sombre, seulement pour les lampes du widget feu. | Pas de nouvelle teinte hors socle. | Un feu doit être reconnu comme un feu. Les lampes ne portent jamais seules l'information : position fixe (rouge, orange, vert de gauche à droite) et texte de l'état (« Silence », « Voix basse », « On peut parler »). Jamais utilisées pour du texte. |
| Autocollants | PNG de Pauline (`stickers/s01.png` à `s23.png`), posés sur l'écran projeté. | Une image a un sens ; motif et illustrations suspendus. | Créés par Pauline avec Claude pour ses classes (précisé le 2026-12-04 ; pas de Canva). |
| Bandes autour de l'écran projeté | `#000` en dur dans la vue projection. | Couleurs en variables, jamais en dur. | Noir = aucune lumière au beamer, quel que soit le thème. Ce n'est pas une couleur d'interface. |
| Jaune `--mark` | Utilisable sans limite d'un élément par écran (couleur de widget, autocollants). | Un seul élément jaune par écran. | Composition libre de l'écran projeté. Le texte posé sur le jaune reste en `--mark-ink` ; le jaune ne sert jamais de couleur de texte ou de contour sur fond clair. |
| Micro (widget Niveau sonore) | `getUserMedia` audio, demandé seulement au clic sur « Activer le micro » ; volume (moyenne quadratique) calculé dans la page, affiché en jauge et en texte (« Calme », « Ça monte », « Trop fort »). Rien n'est enregistré ni envoyé ; flux coupé au changement d'étape (sauf widget gardé), à un second clic et en quittant la projection. | Aucune donnée envoyée ; confidentialité. | Outil de gestion du bruit demandé par Pauline. Aucune donnée ne quitte l'ordinateur : c'est une mesure, pas un enregistrement. Demande l'accord du navigateur ; ne marche pas partout en `file://`. |
| Jauge du niveau sonore | Remplissage `--accent`, `--warn` puis `--danger` selon la zone. | Aucune information portée par la couleur seule. | La zone est aussi écrite et marquée par deux repères fixes sur la jauge. Sur un widget opaque « encre », le remplissage sauge descend sous 3:1 contre le fond du widget (non bloquant : le texte porte l'information). |
| Bibliothèque tierce PDF.js | `lib/pdfjs/` (Mozilla, Apache 2.0, 1,75 Mo), seul code tiers du dépôt, licence jointe et citée dans le README. Ni CDN ni requête externe (vérifié dans le code : seules des adresses d'espaces de noms XML). `cMapUrl`, `standardFontDataUrl`, `wasmUrl` non fournis. | HTML/CSS/JS vanilla, pas de dépendance sauf nécessité justifiée. | Afficher un PDF de façon identique sur Chrome, Safari et iPad, sans barre d'outils, avec nos boutons : impossible avec le lecteur intégré des navigateurs. Choisi par Pauline (option 2, 2026-12-04). |

Refusé et hors périmètre : la webcam.

Les valeurs de contraste citées sont calculées par formule, pas mesurées avec un outil tiers.

## Règles de travail pour Claude

1. **Plan d'abord** pour toute phase ou modification importante ; attendre l'accord de Pauline. Une phase à la fois, vérification par Pauline en local à la fin de chacune.
2. **Édits ciblés** avec `Edit` ; ne pas réécrire un fichier entier pour quelques lignes, ne pas reformater du code non concerné.
3. **Après chaque modification de JS**, vérifier la syntaxe (`jsc`). Une erreur casse toute la page.
4. **Vérifier dans un navigateur** : 1440 px et 500 px, clair et sombre, console sans erreur. Si ce n'est pas vérifié, le dire.
5. **Pas de réseau ni de tracking** hors l'exception YouTube. Pas de CDN, pas de Google Fonts.
6. **Ne pas élargir le périmètre** : signaler les problèmes repérés plutôt que les corriger hors demande.
7. **Documentation** : mettre à jour le README et (dès qu'elle existe) l'aide intégrée quand un comportement visible change.
8. **Git** : commits petits, en français, à l'impératif, avec la ligne de co-auteur demandée par l'environnement. **Jamais de `git push` ni de création du dépôt GitHub sans accord explicite de Pauline.** Jamais de `push --force` ni de réécriture d'historique.
9. Ne rien modifier hors de ce dossier (PL-planif’ et `direction-artistique/` se lisent seulement).

## Vérification (checklist rapide)

- [ ] Syntaxe JS valide (`jsc`)
- [ ] La page s'ouvre sans erreur dans la console, en `file://` et via `python3 -m http.server`
- [ ] Clair et sombre (`prefers-color-scheme` et `data-theme`) ; 1440 px et 500 px, sans défilement horizontal
- [ ] Contrastes du texte ≥ 4,5:1, contours de contrôle ≥ 3:1 ; focus visible ; cibles ≥ 44 px
- [ ] Rechargement : les données persistent (clés `pl-screen-…`)
- [ ] `CACHE` de `sw.js` incrémenté si un fichier mis en cache a changé ; nouveaux fichiers ajoutés à `SHELL`
- [ ] README (et aide intégrée) à jour
