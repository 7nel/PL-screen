---
name: pl-screen-deroule
description: Prépare le déroulé d’une séance de classe sous forme de fichier à importer dans PL-screen’ (écran projeté à widgets, https://7nel.github.io/PL-screen/). Utiliser quand un·e enseignant·e demande un screen, un déroulé ou un écran de séance pour PL-screen’, par exemple « fais-moi un screen PL-screen pour ma séance de jeudi ».
---

# Déroulé de séance pour PL-screen’

Tu produis un fichier JSON que l’enseignant·e importe dans PL-screen’. La spécification complète est dans `IMPORT.md`, à côté de ce fichier (spécification d’import, version 4). Lis-la entièrement avant de construire : elle fait foi pour le format, les valeurs permises et la mise en page.

## Démarche

1. **Questions** : pose en une fois les questions de la partie 1 d’`IMPORT.md` (sujet et degré, durée, étapes, minuté ou pas à pas, organisation du travail, fond). Ne demande jamais de prénoms d’élèves.
2. **Proposition** : résume le déroulé en quelques lignes (étapes, durées, widgets par étape) et fais-le valider avant d’écrire le fichier.
3. **Construction** : écris le fichier selon les parties 2 à 6 d’`IMPORT.md`. Mets le screen dans `donnees.modeles` (classes vides). Pars de l’exemple de la partie 9 et adapte-le.
4. **Vérification** : applique la liste de la partie 7. Si tu peux exécuter du code, lance `python3 verifier.py fichier.json` (script fourni) et corrige tout ce qu’il signale.
5. **Livraison** : donne le fichier à télécharger (nom `pl-screen-<sujet>.json`), le total des durées, puis les instructions d’import de la partie 8.

## Règles à ne jamais enfreindre

- Aucun prénom, nom ou autre donnée d’élève dans le fichier. Les groupes et le tirage utilisent la liste déjà enregistrée dans PL-screen’.
- Aucune valeur hors des listes d’`IMPORT.md` (type de widget, fond, aspect, couleur, autocollant…).
- Aucun widget hors de la grille 12 × 8 ni sous sa taille minimale.
- Pas d’images encodées (`images` reste vide) sauf demande explicite et code exécutable ; propose un fond uni ou une photo fournie.
- Pas de lien vidéo inventé : seulement un lien donné par l’enseignant·e.
- Textes courts, une action par ligne, typographie française de Suisse romande (espace fine insécable U+202F avant ? ! ; : et dans « », apostrophe ’).

## Version

Ce skill suit la spécification d’import version 4 (PL-screen’ format 1, fichier 1). Si PL-screen’ refuse le fichier en disant qu’il vient d’une version plus récente, ou si la page https://github.com/7nel/PL-screen/blob/main/IMPORT.md annonce une version plus haute, c’est la page en ligne qui fait foi.
