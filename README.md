# PL-screen’

Écran de classe à projeter : une page web unique, sans compte ni serveur.

Pensé pour un·e enseignant·e qui anime une séance au beamer. Chaque étape de la séance a son écran, composé de widgets posés sur une grille : consigne, minuteur, horloge, mode de travail, feu, groupes, tirage au sort, autocollant, planche de dessin, vidéo. Les étapes peuvent s'enchaîner seules (déroulé minuté) ou pas à pas. Les screens sont rangés par classe, avec la liste des élèves et des modèles réutilisables.

**État : en construction.** L’accueil fonctionne : classes et listes d’élèves, screens créés depuis des modèles, dupliquer, copier vers une autre classe, archiver, rechercher, trier. Les réglages d’un screen aussi : widgets posés sur une grille aimantée (souris ou clavier), aspect, fond, étapes, présents du jour. La projection fonctionne : plein écran, pastille de commandes qui se cache, flèches et télécommande (PageUp/PageDown), passage automatique d’une étape à la suivante en déroulé minuté, annotation au crayon. Les widgets n’y montrent encore qu’un aperçu (seuls le minuteur et l’horloge tournent) ; leur fonctionnement complet arrive ensuite.

En projection : flèches ou télécommande pour changer d’étape, Échap pour quitter le plein écran puis revenir aux réglages.

## Utiliser l'application

**En local** : ouvrez `index.html` dans un navigateur (double-clic). Gardez les dossiers `fonts/` et `stickers/` à côté du fichier.

**Avec un petit serveur local** (nécessaire pour le mode hors ligne et pour les vidéos YouTube) : dans le dossier, lancez `python3 -m http.server 8000`, puis ouvrez `http://localhost:8000`.

**En ligne** : une fois le dépôt publié sur GitHub Pages, l'outil fonctionne hors ligne après une première visite et peut être installé comme une application.

## Données et confidentialité

- Aucune donnée ne quitte le navigateur, **sauf la lecture des vidéos YouTube que vous choisissez d'afficher** : le lecteur vidéo (`youtube-nocookie.com`) se charge seulement quand vous utilisez ce widget, et il a besoin d'internet.
- Classes, screens et réglages sont enregistrés dans le navigateur de l'ordinateur utilisé (`localStorage`, et IndexedDB pour les images importées). Pas de compte, pas de synchronisation.
- Les prénoms des élèves restent sur l'ordinateur et dans le fichier de sauvegarde que vous exportez. Ils ne sont envoyés nulle part.
- Changer d'ordinateur ou de navigateur repart de zéro : la sauvegarde (export puis import d'un fichier) permet de transporter ses données.

## Polices et images

Les polices Atkinson Hyperlegible et Lexend sont fournies dans `fonts/` : aucune requête vers Google ni vers un autre service. Les autocollants de `stickers/` ont été composés par Pauline Lentes sur Canva ; la licence des éléments Canva n'a pas été vérifiée.

## Licence

Ce projet est distribué sous licence **Creative Commons Attribution – Pas d'utilisation commerciale 4.0 International (CC BY-NC 4.0)**. Voir le fichier [LICENSE](LICENSE).

En résumé : vous pouvez utiliser, partager et adapter cet outil pour votre classe ou votre établissement, à condition de créditer l'auteur·e d'origine et de ne pas en faire un usage commercial.
