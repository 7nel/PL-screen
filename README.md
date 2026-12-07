# PL-screen’

Écran de classe à projeter : une page web unique, sans compte ni serveur.

Pensé pour un·e enseignant·e qui anime une séance au beamer. Chaque étape de la séance a son écran, composé de widgets posés sur une grille : consigne, minuteur, horloge, mode de travail, feu, groupes, tirage au sort, autocollant, planche de dessin, vidéo, dés, chronomètre, liste à cocher, sondage, image, points, niveau sonore, PDF. Les étapes peuvent s’enchaîner seules (déroulé minuté) ou pas à pas. Les screens sont rangés par classe, avec la liste des élèves et des modèles réutilisables.

**État** : toutes les phases du plan sont construites (accueil, réglages, projection, dix-huit widgets, fonds, sauvegarde, aide intégrée). Reste le test au vrai beamer, en classe. L’aide est accessible par le bouton « Aide » en haut de la page.

En projection : flèches ou télécommande pour changer d’étape, Début et Fin pour la première et la dernière étape, Espace pour lancer ou mettre en pause (sauf sur un bouton), Échap pour quitter le plein écran puis revenir aux réglages. Une étape sans widget affiche son nom au milieu de l’écran.

Dans les réglages : un widget retiré par erreur se remet avec « Annuler le retrait » (en haut, 12 secondes) ou Cmd + Z.

## Les widgets en projection

- **Consigne**, **mode de travail**, **horloge** et **autocollant** s’affichent ; le texte prend la plus grande taille qui tient dans le widget.
- **Texte trop long** : si le texte ne tient pas même en petit, le widget est encadré en pointillé dans les réglages, avec « Texte trop long », et le panneau le dit. Agrandissez le widget ou raccourcissez le texte. Chaque widget a une taille minimale (par exemple 2 × 2 cases pour le minuteur, 3 × 2 pour les groupes et la vidéo).
- **Petit écran** : sur un écran étroit (téléphone), le minuteur et les groupes retirent leur bouton quand il couvrirait le contenu.
- **Couleur et taille du texte** : dans le panneau d’un widget (consigne, mode, horloge, minuteur, groupes, tirage). Le panneau calcule le contraste et dit « Peu lisible » sous 4,5:1. Sur une image, la lisibilité n’est pas garantie. La taille choisie est un maximum : un texte trop long rapetisse quand même.
- **Modifier le texte en projection** : double-clic (ou Entrée) sur une consigne ou un mode de travail. « Valider », Entrée (Ctrl + Entrée pour la consigne) ou un clic à côté enregistrent ; « Annuler » ou Échap laissent le texte tel quel. En plein écran, Échap quitte aussi le plein écran. Si l’étape change pendant la saisie, le texte est gardé.
- **Minuteur** : il suit le temps de l’étape, ou compte sa propre durée (bouton Lecture de la pastille). « Recommencer » le remet au début. Pas de sonnerie.
- **Feu** : un clic (ou Entrée) passe de vert à orange puis à rouge. Le texte dit l’état : « On peut parler », « Voix basse », « Silence ».
- **Groupes** et **tirage au sort** : avec les élèves présents du jour (prénoms ou initiales). « Nouveaux groupes » mélange à nouveau. Le tirage ne répète personne avant que tout le monde soit passé.
- **Planche de dessin** : on dessine au doigt ou à la souris. Le dessin n’est pas enregistré.
- **Fond animé** : il bouge très lentement. Le bouton « Figer » (onglet Fond, ou pastille en projection) l’arrête. Il ne bouge pas si l’ordinateur demande de réduire les animations.
- **Photos proposées** : trois photos de Pauline (lac de montagne, cactus en fleur, route droite) dans l’onglet Fond, fournies avec l’outil (dossier `fonds/`, réduites, sans métadonnées).
- **Images de fond** : « Importer une image » dans l’onglet Fond. L’image est réduite et gardée dans ce navigateur, pour tous les screens et toutes les classes. Sur une image, préférez l’aspect Opaque ou Verre : le texte reste lisible.
- **Vidéo** : collez un lien YouTube dans les réglages. En projection, « Lire la vidéo » affiche le lecteur ; appuyez ensuite sur sa touche Lecture (pas de lecture automatique : certains navigateurs bloquaient la publicité). Si une publicité ou la vidéo bloque quand même, « Ouvrir sur YouTube » l’ouvre dans un onglet. Les publicités viennent de YouTube : l’outil ne peut pas les retirer. Il faut internet et le site en ligne ou un petit serveur local.
- **Dés** : un clic (ou Entrée) lance 1 à 3 dés ; le résultat est aussi écrit (« 4 + 2 = 6 »).
- **Chronomètre** : il compte le temps qui passe. Un clic (ou Entrée) le démarre ou l’arrête ; il ne dépend pas du déroulé. Gardé sur toutes les étapes, il continue d’une étape à l’autre.
- **Liste à cocher** : jusqu’à 12 tâches ; un clic coche ou décoche (coche et texte barré). Rien n’est enregistré.
- **Sondage** : météo intérieure (soleil, nuages, pluie, orage) ou choix A à D. Un clic par main levée, Maj + clic ou clic droit pour en retirer une. Personne n’est nommé, rien n’est enregistré.
- **Image** : une photo proposée ou une image de la bibliothèque (onglet Fond), entière ou remplissant le widget, avec une description pour les lecteurs d’écran.
- **Points** : 1 à 6 équipes, boutons + et −, jamais en dessous de 0. Non enregistré.
- **Niveau sonore** : « Activer le micro » demande l’accord du navigateur ; la jauge et le texte disent « Calme », « Ça monte » ou « Trop fort ». Le volume est mesuré dans le navigateur : rien n’est enregistré ni envoyé. Le micro se coupe au changement d’étape (sauf widget gardé) et en quittant la projection. Il faut le site en ligne ou un petit serveur local.
- **PDF** : « Importer un PDF » dans le panneau du widget (50 Mo au plus). Le PDF reste dans ce navigateur, dans une bibliothèque commune à toutes les classes, et il est inclus dans la sauvegarde exportée (l’accueil annonce le poids). En projection, chaque page est dessinée à la taille du widget ; ‹ et › changent de page (boutons cachés avec la pastille), la page affichée n’est pas enregistrée. Un PowerPoint ou un Keynote : l’exporter d’abord en PDF. Affichage par PDF.js (Mozilla, licence Apache 2.0, dossier `lib/pdfjs/`), qui n’exécute jamais les scripts d’un PDF. Ne marche pas en ouvrant `index.html` directement : il faut le site en ligne ou un petit serveur local. Limites connues : les images JPEG 2000 et certaines polices asiatiques non intégrées ne s’affichent pas (fichiers d’aide de PDF.js non copiés).
- **Modèles fournis** : en plus des cinq premiers, « Examen » (consignes, minuteurs, autocollants de la série Examen) et « Compétences sociales » (météo intérieure, règles du groupe, activité à deux, partage, bilan). Le screen créé depuis un modèle s’ouvre aussitôt dans les réglages, onglet Déroulé, avec son titre sélectionné pour lui donner un nom.
- **Apparence** : le bouton à côté de « Aide » passe d’automatique (comme l’ordinateur) à clair, puis à sombre. Le choix est gardé dans ce navigateur. L’écran projeté ne suit pas ce choix : chaque screen a son ton, « Écran » clair (par défaut) ou sombre, dans le menu Déroulé. Le beamer montre ainsi la même chose quel que soit l’ordinateur.

## Utiliser l’application

**En local** : ouvrez `index.html` dans un navigateur (double-clic). Gardez les dossiers `fonts/`, `stickers/`, `fonds/` et `lib/` à côté du fichier.

**Avec un petit serveur local** (nécessaire pour le mode hors ligne et pour les vidéos YouTube) : dans le dossier, lancez `python3 -m http.server 8000`, puis ouvrez `http://localhost:8000`.

**En ligne** : une fois le dépôt publié sur GitHub Pages, l’outil fonctionne hors ligne après une première visite et peut être installé comme une application.

## Vérifier au vrai beamer

À faire une fois en classe, depuis l’ordinateur habituel :

- Projeter un screen : le plein écran s’ouvre, sans bandes autres que noires. La projection part toujours de la première étape ; dans les réglages, « Projeter cette étape » part de l’étape réglée.
- Lire depuis le fond de la classe : consigne, minuteur, groupes, tirage.
- La télécommande change d’étape (touches Page précédente et Page suivante).
- La pastille se cache après quelques secondes et revient quand on bouge la souris.
- Le repère des étapes (en bas) se voit sans gêner. Un déroulé minuté affiche sa durée totale sur l’accueil et sous le titre de ses réglages. À chaque changement d’étape, son nom s’affiche en grand en haut pendant 3 secondes. À la fin du déroulé (fin du temps en minuté, ou flèche → sur la dernière étape), un voile couvre la dernière étape avec « C’est fini » en grand pour les élèves, le repère est plein et la pastille propose le retour aux réglages. Le voile reste jusqu’à ←, une relance ou le retour aux réglages. Un déroulé minuté s’ouvre en pause : la pastille reste affichée jusqu’au premier lancement. La barre d’espace lance et met en pause.
- Le fond animé reste discret ; « Figer » l’arrête.
- Les couleurs du feu se distinguent au beamer.
- Une vidéo YouTube se lance (connexion de l’école, site en ligne).
- Après une première visite en ligne : couper le wifi et recharger, l’outil s’ouvre encore.

## Données et confidentialité

- Aucune donnée ne quitte le navigateur, **sauf la lecture des vidéos YouTube que vous choisissez d’afficher** : le lecteur vidéo (`youtube-nocookie.com`) se charge seulement quand vous utilisez ce widget, et il a besoin d’internet.
- Classes, screens et réglages sont enregistrés dans le navigateur de l’ordinateur utilisé (`localStorage`, et IndexedDB pour les images importées). Pas de compte, pas de synchronisation.
- Les images importées sont réduites et réenregistrées : le fichier d’origine et ses métadonnées (lieu, appareil) ne sont pas gardés.
- Les prénoms des élèves restent sur l’ordinateur et dans le fichier de sauvegarde que vous exportez. Ils ne sont envoyés nulle part.
- Changer d’ordinateur ou de navigateur repart de zéro : la sauvegarde permet de transporter ses données (voir ci-dessous).

## Sauvegarder

En bas de l’accueil, **Exporter une sauvegarde** télécharge un fichier `pl-screen-sauvegarde-AAAA-MM-JJ.json`. Il contient les classes, les prénoms, les screens, les modèles et les images de fond. Il ne contient ni les présents du jour ni les préférences.

**Importer une sauvegarde** montre d’abord ce que contient le fichier, puis propose :

- **Ajouter à mes données** : vos classes restent, celles du fichier s’ajoutent.
- **Remplacer mes données** : vos classes et vos modèles sont remplacés (confirmation demandée). Juste après, un bouton permet de revenir aux données d’avant.

Un rappel s’affiche en haut de l’accueil quand des changements n’ont pas été sauvegardés depuis plus d’une semaine. Sans aucune sauvegarde, il attend qu’il y ait un vrai travail à perdre (une classe avec des élèves et un screen, ou un modèle à soi).

Le fichier contient les prénoms des élèves : gardez-le sur votre ordinateur ou une clé de l’école, ne l’envoyez pas par courriel ni sur un service en ligne.

## Préparer un screen avec une IA

[`IMPORT.md`](IMPORT.md) décrit le fichier que PL-screen’ importe : format, widgets, mise en page, questions à poser, vérification et un exemple complet. Donnez ce lien à une IA (« lis cette page et prépare mon déroulé de jeudi »), puis importez le fichier obtenu avec **Importer une sauvegarde** → **Ajouter à mes données**. Le screen arrive dans « Mes modèles » de chaque classe.

Le même contenu existe en skill pour Claude : dossier [`skill/pl-screen-deroule/`](skill/pl-screen-deroule/), ou l’archive `skill/pl-screen-deroule.zip` à téléverser dans les réglages de Claude, rubrique des skills (l’intitulé exact du menu peut varier). Le skill contient aussi `verifier.py`, qui contrôle un fichier avant l’import.

## Polices et images

Les polices Atkinson Hyperlegible et Lexend sont fournies dans `fonts/` : aucune requête vers Google ni vers un autre service. Les autocollants de `stickers/` (dont la série « Examen », `s12` à `s23`) ont été créés par Pauline Lentes avec Claude (IA d’Anthropic). Les photos de `fonds/` sont de Pauline Lentes.

## Licence

Ce projet est distribué sous licence **Creative Commons Attribution – Pas d’utilisation commerciale 4.0 International (CC BY-NC 4.0)**. Voir le fichier [LICENSE](LICENSE).

En résumé : vous pouvez utiliser, partager et adapter cet outil pour votre classe ou votre établissement, à condition de créditer l’auteur·e d’origine et de ne pas en faire un usage commercial.
