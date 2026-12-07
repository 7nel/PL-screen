# Préparer un screen PL-screen’ avec une IA

**Spécification d’import, version 4** (fichier 1, format 1) · 7 décembre 2026 · pour PL-screen’ : <https://7nel.github.io/PL-screen/>

Ce document décrit le fichier que PL-screen’ sait importer. Il sert à une IA (Claude ou une autre) qui prépare le déroulé d’une séance pour un·e enseignant·e. Il sert aussi à vérifier un fichier écrit à la main.

Pour l’IA qui lit ce document : pose d’abord les questions de la partie 1, construis le fichier selon les parties 2 à 6, fais la vérification de la partie 7, puis donne le fichier à télécharger avec les instructions de la partie 8.

Le format est un contrat avec l’outil. Si un jour PL-screen’ change de format, ce document change de version. Un fichier qui annonce un `format` plus récent que celui de l’outil est refusé.

## 1. Questions à poser avant de construire

Pose ces questions en une fois, courtes. Si une réponse manque, prends la valeur par défaut indiquée.

1. Quel est le sujet de la séance et pour quel degré (9e, 10e, 11e) ?
2. Combien de temps dure la séance ? (défaut : 45 minutes)
3. Quelles sont les étapes ? Pour chacune : ce que font les élèves, et combien de temps. Si tu ne sais pas, propose un découpage et fais-le valider.
4. Minuté ou pas à pas ? Minuté : les étapes s’enchaînent seules à la fin de leur durée. Pas à pas : l’enseignant·e passe à l’étape suivante. (défaut : pas à pas)
5. Pour chaque étape : travail seul, à deux, en groupe ou en classe entière ? Faut-il former des groupes ou tirer des élèves au sort ?
6. Une ambiance de fond préférée ? (défaut : sable, le fond clair)

Ne demande jamais les prénoms des élèves. La liste d’élèves est déjà dans PL-screen’, sur l’ordinateur de l’enseignant·e. Les widgets Groupes et Tirage au sort l’utilisent seuls.

## 2. Le fichier

Un fichier JSON en UTF-8, nommé par exemple `pl-screen-fractions.json`. L’enveloppe :

```json
{
  "application": "PL-screen",
  "fichier": 1,
  "format": 1,
  "exporte": "2026-12-04T18:00:00.000Z",
  "donnees": { "version": 1, "classes": [], "modeles": [ … ] },
  "images": []
}
```

- `application` doit valoir exactement `"PL-screen"` (sans apostrophe). Sinon, le fichier est refusé.
- `fichier`, `format` et `donnees.version` valent `1`.
- `exporte` est une date ISO 8601. Elle sert seulement à l’affichage.
- `images` reste vide (voir la partie 6). N’ajoute pas de champ `documents` (PDF de la sauvegarde) : il reste absent.

**Où mettre le screen** (recommandé) : dans `donnees.modeles`, avec `classes` vide. À l’import, le screen devient un modèle dans « Mes modèles ». L’enseignant·e l’ouvre ensuite dans n’importe quelle classe avec « + Nouveau screen ». Les groupes et le tirage utilisent alors les élèves de cette classe.

```json
"modeles": [ { "nom": "Fractions · 45 min", "description": "Rappel, exercices à deux, mise en commun", "screen": { … } } ]
```

Autre possibilité : un screen dans `donnees.classes[].screens`. L’import crée alors une nouvelle classe (suffixée « (importée) » si le nom existe déjà). Mets `"eleves": []`. Cette voie convient seulement pour une classe nouvelle.

Les champs `id`, `creee`, `utilise`, `modifie` sont facultatifs. L’outil les crée. Un champ inconnu dans `reglages` est gardé. Un autre champ inconnu est ignoré.

## 3. Screen, étapes, widgets

**Screen**

| Champ | Valeur |
|---|---|
| `titre` | Texte, 80 signes au plus. |
| `minute` | `true` = minuté (passage automatique), `false` = pas à pas. |
| `ecran` | Facultatif. `"clair"` (défaut) ou `"sombre"` : le ton de l’écran projeté, le même quel que soit le thème de l’ordinateur. Laisse-le de côté, sauf demande. |
| `gardes` | Widgets affichés sur **toutes** les étapes, au même endroit (une horloge, par exemple). Liste, souvent vide. |
| `etapes` | Liste d’étapes, au moins une. Une étape = un écran. |

**Étape**

| Champ | Valeur |
|---|---|
| `nom` | Texte court, 80 signes au plus (ex. « Rappel »). |
| `duree` | En **secondes**, de 0 à 86400. Utile en minuté et pour le minuteur « durée de l’étape ». Ex. 10 minutes = `600`. |
| `fond` | Voir la partie 5. Défaut `"sable"`. |
| `style` | Aspect des widgets : `"opaque"` (défaut, le plus lisible), `"verre"`, `"flou"`, `"transparent"`. |
| `couleur` | Couleur des widgets en aspect opaque : `"clair"` (défaut ; « Neutre » dans l’outil : la surface de l’écran, claire ou sombre selon `ecran`), `"sauge"`, `"profond"`, `"encre"`. |
| `widgets` | Liste de widgets. |

**Widget**

| Champ | Valeur |
|---|---|
| `type` | Un des 18 types de la partie 4. |
| `x`, `y` | Case du coin en haut à gauche. `x` de 0 à 11 (colonnes), `y` de 0 à 7 (lignes). |
| `w`, `h` | Largeur et hauteur en cases. `x + w` ≤ 12 et `y + h` ≤ 8. |
| `z` | Plan, facultatif (0 par défaut). Plus grand = devant. |
| `reglages` | Contenu du widget (partie 4). |

## 4. Les 18 widgets

Taille minimale : en dessous, l’outil agrandit le widget. Taille conseillée : celle que l’outil donne à un nouveau widget.

| `type` | Mini (w × h) | Conseillé | `reglages` |
|---|---|---|---|
| `consigne` | 2 × 1 | 6 × 4 | `titre` (80 signes), `lignes` : liste de 12 lignes au plus, 160 signes chacune. Une action par ligne. Plusieurs lignes = liste numérotée. |
| `minuteur` | 2 × 2 | 5 × 3 | `source` : `"etape"` (temps restant de l’étape, en minuté) ou `"propre"` (durée à lui) ; `minutes` : 1 à 180 (avec `"propre"`) ; `affichage` : `"anneau"` ou `"chiffres"`. En pas à pas, le minuteur a toujours sa durée propre (défaut 5 min). Pas de sonnerie. |
| `horloge` | 2 × 1 | 3 × 2 | `format` : `"heure"`, `"date"` ou `"les-deux"`. |
| `mode` | 2 × 1 | 4 × 2 | `texte` : 40 signes au plus. Les six choix de l’outil : `"Silence"`, `"Chuchoter"`, `"Seul·e"`, `"À deux"`, `"En groupe"`, `"Lever la main"`. Un autre texte court est possible. |
| `feu` | 2 × 2 | 4 × 3 | `depart` : `"vert"` (On peut parler), `"orange"` (Voix basse) ou `"rouge"` (Silence). En classe, un clic change le feu. |
| `groupes` | 3 × 2 | 5 × 3 | `taille` : 2 à 6 élèves par groupe. Groupes faits avec les présents du jour. Ne mets jamais de prénoms. |
| `tirage` | 2 × 1 | 4 × 3 | `sansRepetition` : `true` (défaut : chacun passe une fois) ou `false`. |
| `autocollant` | 1 × 1 | 3 × 3 | `image` : un identifiant de la partie 5. |
| `planche` | 3 × 2 | 6 × 5 | `titre` facultatif. Planche de dessin, rien n’est enregistré. |
| `video` | 3 × 2 | 4 × 2 | `url` : lien YouTube **donné par l’enseignant·e** (n’en invente jamais) ; `titre` ; `boucle` : `true` ou `false`. Nécessite internet. |
| `des` | 2 × 2 | 3 × 3 | `nombre` : 1 à 3 dés (défaut 2). En classe, un clic lance les dés ; le total est aussi écrit. |
| `chrono` | 2 × 1 | 4 × 2 | `titre` facultatif (80 signes). Chronomètre : il compte le temps qui passe. En classe, un clic le démarre ou l’arrête, sans lien avec le déroulé. |
| `liste` | 3 × 2 | 4 × 4 | `titre` (80 signes), `lignes` : 12 tâches au plus, 160 signes chacune. En classe, on coche les tâches faites ; rien n’est enregistré. |
| `sondage` | 3 × 2 | 6 × 4 | `genre` : `"meteo"` (météo intérieure : soleil, nuages, pluie, orage) ou `"choix"` (réponses A à D) ; `question` (80 signes) ; avec `"choix"` : `nombre` (2 à 4) et `choix`, liste de 4 textes de 40 signes au plus (texte vide = la lettre seule). On compte les mains levées ; personne n’est nommé. |
| `image` | 1 × 1 | 4 × 3 | `image` : `"photo:lac"`, `"photo:cactus"` ou `"photo:route"` ; `cadrage` : `"contain"` (image entière) ou `"cover"` (remplit le widget, bords coupés) ; `description` (120 signes), lue par les lecteurs d’écran. `"img:<id>"` désigne une image de la bibliothèque de l’enseignant·e : ne l’utilise pas. |
| `score` | 3 × 2 | 6 × 3 | `equipes` : 1 à 6 noms d’équipe, 24 signes chacun (« Équipe A », « Les Rouges » ; jamais des prénoms). Points comptés en classe avec + et −, non enregistrés. |
| `son` | 3 × 2 | 4 × 3 | `sensibilite` : `"basse"` (classe bruyante), `"moyenne"` (défaut) ou `"haute"` (classe calme). Jauge du niveau sonore : l’enseignant·e active le micro en classe ; rien n’est enregistré ni envoyé. |
| `pdf` | 2 × 2 | 6 × 6 | `doc` : laisse `""` ; `page` : 1. Le PDF est dans la bibliothèque de l’enseignant·e : une IA ne peut pas le fournir. Pose le widget à la bonne place ; l’enseignant·e choisira le document dans le panneau. Dis-le dans les instructions. |

Réglages facultatifs du texte (consigne, mode, horloge, minuteur, groupes, tirage, dés, chrono, liste, sondage, score, son) : `encreTexte` (`"auto"`, `"fonce"`, `"clair"`, `"sauge"`, `"profond"`, `"orange"`) et `tailleTexte` (`"auto"`, `"grand"`, `"moyen"`, `"petit"`). Laisse-les de côté par défaut : « auto » est le plus lisible.

## 5. Listes de valeurs

**Fonds** (`fond` d’une étape) :

| Valeur | Rendu |
|---|---|
| `"sable"` | Blanc cassé chaud (défaut). |
| `"sauge"` | Vert sauge clair. |
| `"chaud"` | Orangé très clair. |
| `"pierre"` | Gris chaud. |
| `"profond"` | Vert foncé (texte clair). |
| `"anime"` | Deux taches de couleur qui bougent très lentement. |
| `"photo:lac"` | Photo : lac de montagne. |
| `"photo:cactus"` | Photo : cactus en fleur. |
| `"photo:route"` | Photo : route droite. |

Sur une photo, choisis l’aspect `"opaque"` ou `"verre"` : le texte reste lisible.

**Autocollants** (`image` du widget `autocollant`) :

| Valeur | Texte | Valeur | Texte |
|---|---|---|---|
| `s01` | Mode concentration activé | `s13` | Le stress, c’est de l’énergie |
| `s02` | Une ambiance de travail au top | `s14` | Vous en savez plus que vous ne croyez |
| `s03` | On ne lâche rien | `s15` | Lisez bien la consigne |
| `s04` | Chaque essai compte | `s16` | Commencez par ce que vous savez |
| `s05` | Vous gérez | `s17` | Bloqués ? On passe, on revient |
| `s06` | Bonne chance | `s18` | Un exercice à la fois |
| `s07` | Good luck | `s19` | Relisez-vous ! |
| `s08` | Viel Glück | `s20` | Plus que 10 min |
| `s09` | Mission travail | `s21` | Plus que 5 min |
| `s10` | Ensemble on est meilleurs | `s22` | Stylos posés |
| `s11` | Fiers de vous | `s23` | C’est fini, bravo ! |
| `s12` | Respirez, c’est parti | | |

Les autocollants `s12` à `s23` forment la série « Examen ».

## 6. Mise en page et rédaction

**La grille** compte 12 colonnes et 8 lignes, sur un écran 16:9.

- Les widgets ne doivent pas se chevaucher (sauf un autocollant posé volontairement sur un coin).
- Laisse peu de cases vides : un widget plus grand est plus lisible au fond de la classe.
- Disposition type :
  - consigne à gauche, environ 7 × 6 (`x` 0, `y` 0) ;
  - mode de travail en haut à droite, 4 ou 5 × 2 ;
  - minuteur dessous à droite, 4 ou 5 × 4.
- Avec des groupes : consigne 6 × 5 en haut à gauche, groupes 6 × 3 dessous, minuteur et feu à droite.
- Une horloge sur toutes les étapes : dans `gardes`, 3 × 1 en haut à droite, et laisse cette zone libre dans chaque étape.

**Les textes**

- Courts, au présent, une action par ligne : « Lis l’exercice. », « Écris la date. ». 3 ou 4 lignes par consigne, 6 au plus.
- Vocabulaire simple (élèves allophones, troubles des apprentissages). Pas de majuscules pour un texte entier.
- Typographie française de Suisse romande : espace fine insécable (U+202F) avant `? ! ; :` et à l’intérieur des guillemets `« »` ; apostrophe typographique `’` ; septante, nonante.
- Tutoiement pour un travail individuel (« Lis »), vouvoiement pour un travail à plusieurs (« Lisez à deux »).

**Images importées** : le format accepte des images encodées en base64 dans `images` et un fond `"img:<id>"`. Ne les utilise pas par défaut : il faut exécuter du code pour les produire correctement, et le fichier devient lourd. Propose un fond uni ou une photo de la partie 5. L’enseignant·e peut importer sa propre image ensuite, dans l’onglet Fond.

## 7. Vérification avant de livrer

Vérifie chaque point et corrige avant de donner le fichier :

1. Le JSON est valide (guillemets droits `"` pour le JSON, aucune virgule en trop).
2. `application` = `"PL-screen"`, `fichier` = 1, `format` = 1, `donnees.version` = 1.
3. Somme des `duree` = durée de la séance annoncée (en minuté surtout). Donne le total en minutes à l’enseignant·e.
4. Pour chaque widget : `x + w` ≤ 12, `y + h` ≤ 8, taille ≥ taille minimale, aucun chevauchement non voulu (gardes compris).
5. Chaque `type`, `fond`, `style`, `couleur`, `image`, `depart`, `format`, `source`, `genre`, `cadrage`, `sensibilite` est une valeur des listes ci-dessus ; `nombre` reste dans ses bornes (dés 1 à 3, sondage 2 à 4).
6. Limites de texte respectées (titre et question 80, ligne 160, 12 lignes, mode et choix 40, équipe 24, 6 équipes, description 120).
7. **Aucun prénom ni nom d’élève**, aucune donnée personnelle, dans tout le fichier.
8. Pas de lien vidéo inventé.
9. Typographie française (espaces fines, apostrophes).

## 8. Instructions à donner à l’enseignant·e

1. Télécharge le fichier `.json`.
2. Ouvre PL-screen’ (<https://7nel.github.io/PL-screen/>), en bas de l’accueil : « Sauvegarde » → « Importer une sauvegarde » → choisis le fichier.
3. Clique sur « Ajouter à mes données ». Tes données actuelles restent intactes. N’utilise pas « Remplacer ».
4. Dans ta classe : « + Nouveau screen » → « Mes modèles » → le screen importé.
5. « Régler » pour ajuster, « Projeter » pour la classe.

## 9. Exemple complet

Séance fictive de 45 minutes sur les fractions, en déroulé minuté (5 + 10 + 20 + 8 + 2 = 45 minutes). Horloge gardée sur toutes les étapes. Aucun prénom. Ce fichier s’importe tel quel et a été vérifié dans l’outil.

```json
{
  "application": "PL-screen",
  "fichier": 1,
  "format": 1,
  "exporte": "2026-12-04T18:00:00.000Z",
  "donnees": {
    "version": 1,
    "classes": [],
    "modeles": [
      {
        "nom": "Fractions · 45 min",
        "description": "Rappel, exercices à deux, mise en commun",
        "screen": {
          "titre": "Fractions : comparer et ranger",
          "minute": true,
          "gardes": [
            {
              "type": "horloge",
              "x": 9,
              "y": 0,
              "w": 3,
              "h": 1,
              "reglages": {
                "format": "heure"
              }
            }
          ],
          "etapes": [
            {
              "nom": "Accueil",
              "duree": 300,
              "fond": "sauge",
              "style": "opaque",
              "couleur": "clair",
              "widgets": [
                {
                  "type": "consigne",
                  "x": 0,
                  "y": 0,
                  "w": 8,
                  "h": 5,
                  "reglages": {
                    "titre": "Bonjour !",
                    "lignes": [
                      "Sors ton cahier de maths.",
                      "Écris la date.",
                      "Recopie le titre : Fractions."
                    ]
                  }
                },
                {
                  "type": "mode",
                  "x": 8,
                  "y": 2,
                  "w": 4,
                  "h": 2,
                  "reglages": {
                    "texte": "Silence"
                  }
                },
                {
                  "type": "minuteur",
                  "x": 8,
                  "y": 4,
                  "w": 4,
                  "h": 4,
                  "reglages": {
                    "source": "etape",
                    "affichage": "anneau"
                  }
                }
              ]
            },
            {
              "nom": "Rappel",
              "duree": 600,
              "fond": "sable",
              "style": "opaque",
              "couleur": "clair",
              "widgets": [
                {
                  "type": "consigne",
                  "x": 0,
                  "y": 0,
                  "w": 8,
                  "h": 6,
                  "reglages": {
                    "titre": "Rappel",
                    "lignes": [
                      "Une fraction, c’est une part d’un tout.",
                      "3/4 : on coupe en 4, on prend 3.",
                      "Plus le bas est grand, plus la part est petite."
                    ]
                  }
                },
                {
                  "type": "mode",
                  "x": 8,
                  "y": 2,
                  "w": 4,
                  "h": 2,
                  "reglages": {
                    "texte": "Seul·e"
                  }
                },
                {
                  "type": "minuteur",
                  "x": 8,
                  "y": 4,
                  "w": 4,
                  "h": 4,
                  "reglages": {
                    "source": "etape",
                    "affichage": "chiffres"
                  }
                }
              ]
            },
            {
              "nom": "Exercices à deux",
              "duree": 1200,
              "fond": "pierre",
              "style": "opaque",
              "couleur": "clair",
              "widgets": [
                {
                  "type": "consigne",
                  "x": 0,
                  "y": 0,
                  "w": 6,
                  "h": 5,
                  "reglages": {
                    "titre": "Exercices 1 à 4",
                    "lignes": [
                      "Lisez l’exercice à deux.",
                      "Comparez avec <, > ou =.",
                      "Rangez du plus petit au plus grand.",
                      "Bloqués ? Passez, puis revenez."
                    ]
                  }
                },
                {
                  "type": "groupes",
                  "x": 0,
                  "y": 5,
                  "w": 6,
                  "h": 3,
                  "reglages": {
                    "taille": 2
                  }
                },
                {
                  "type": "minuteur",
                  "x": 6,
                  "y": 2,
                  "w": 3,
                  "h": 3,
                  "reglages": {
                    "source": "etape",
                    "affichage": "anneau"
                  }
                },
                {
                  "type": "feu",
                  "x": 9,
                  "y": 2,
                  "w": 3,
                  "h": 3,
                  "reglages": {
                    "depart": "orange"
                  }
                },
                {
                  "type": "autocollant",
                  "x": 7,
                  "y": 5,
                  "w": 3,
                  "h": 3,
                  "reglages": {
                    "image": "s17"
                  }
                }
              ]
            },
            {
              "nom": "Mise en commun",
              "duree": 480,
              "fond": "sable",
              "style": "opaque",
              "couleur": "clair",
              "widgets": [
                {
                  "type": "consigne",
                  "x": 0,
                  "y": 0,
                  "w": 7,
                  "h": 5,
                  "reglages": {
                    "titre": "On corrige ensemble",
                    "lignes": [
                      "Écoute la réponse.",
                      "Lève la main pour compléter."
                    ]
                  }
                },
                {
                  "type": "tirage",
                  "x": 7,
                  "y": 2,
                  "w": 5,
                  "h": 3,
                  "reglages": {
                    "sansRepetition": true
                  }
                },
                {
                  "type": "feu",
                  "x": 7,
                  "y": 5,
                  "w": 3,
                  "h": 3,
                  "reglages": {
                    "depart": "rouge"
                  }
                }
              ]
            },
            {
              "nom": "Bilan",
              "duree": 120,
              "fond": "photo:lac",
              "style": "verre",
              "couleur": "clair",
              "widgets": [
                {
                  "type": "consigne",
                  "x": 0,
                  "y": 0,
                  "w": 7,
                  "h": 4,
                  "reglages": {
                    "titre": "Ce que j’ai appris",
                    "lignes": [
                      "Écris une phrase dans ton cahier."
                    ]
                  }
                },
                {
                  "type": "autocollant",
                  "x": 8,
                  "y": 3,
                  "w": 4,
                  "h": 4,
                  "reglages": {
                    "image": "s11"
                  }
                }
              ]
            }
          ]
        }
      }
    ]
  },
  "images": []
}
```

## Historique

- Version 1 (4 décembre 2026) : première version (format 1, fichier 1 ; 10 widgets, 23 autocollants, 3 photos).
- Version 2 (4 décembre 2026) : 7 widgets de plus (`des`, `chrono`, `liste`, `sondage`, `image`, `score`, `son`). Format et fichier inchangés (1). Une version de PL-screen’ antérieure à ces widgets les lirait comme des consignes vides : recharger la page de l’outil avant d’importer.
- Version 3 (4 décembre 2026) : widget `pdf` (document de la bibliothèque, choisi par l’enseignant·e) et champ `documents` des sauvegardes, à laisser absent. Format et fichier inchangés (1).
- Version 4 (7 décembre 2026) : champ facultatif `ecran` du screen (`"clair"` ou `"sombre"`, défaut `"clair"`). Format et fichier inchangés (1) ; une version antérieure de l’outil ignore le champ.
