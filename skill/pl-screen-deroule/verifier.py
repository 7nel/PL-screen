#!/usr/bin/env python3
"""Vérifie un fichier d'import PL-screen' (spécification d'import version 4).
Usage : python3 verifier.py fichier.json
Affiche les erreurs (le fichier sera refusé ou corrigé par l'outil) et les avertissements (à relire).
Ne détecte pas les prénoms d'élèves : relis le fichier pour cela."""
import json, re, sys

TYPES = {"consigne": (2, 1), "minuteur": (2, 2), "horloge": (2, 1), "mode": (2, 1), "feu": (2, 2),
         "groupes": (3, 2), "tirage": (2, 1), "autocollant": (1, 1), "planche": (3, 2), "video": (3, 2),
         "des": (2, 2), "chrono": (2, 1), "liste": (3, 2), "sondage": (3, 2), "image": (1, 1), "score": (3, 2), "son": (3, 2), "pdf": (2, 2)}
FONDS = {"sable", "sauge", "chaud", "pierre", "profond", "anime", "photo:lac", "photo:cactus", "photo:route"}
STYLES = {"opaque", "verre", "flou", "transparent"}
COULEURS = {"clair", "sauge", "profond", "encre"}
IMAGES = {"s%02d" % i for i in range(1, 24)}
CHOIX = {"minuteur": {"source": {"etape", "propre"}, "affichage": {"anneau", "chiffres"}},
         "horloge": {"format": {"heure", "date", "les-deux"}},
         "feu": {"depart": {"vert", "orange", "rouge"}},
         "autocollant": {"image": IMAGES},
         "des": {"nombre": {1, 2, 3}},
         "sondage": {"genre": {"meteo", "choix"}, "nombre": {2, 3, 4}},
         "image": {"cadrage": {"contain", "cover"}},
         "son": {"sensibilite": {"basse", "moyenne", "haute"}}}
PHOTOS = {"photo:lac", "photo:cactus", "photo:route"}
TEXTE = {"encreTexte": {"auto", "fonce", "clair", "sauge", "profond", "orange"}, "tailleTexte": {"auto", "grand", "moyen", "petit"}}
erreurs, avert = [], []

def typo(lieu, t):
    if not isinstance(t, str):
        return
    if re.search(r"[^\s\u202f\u00a0][;!?:](\s|$)", t) and not re.search(r"\d:\d", t):
        avert.append(f"{lieu} : espace fine (U+202F) manquante avant ; ! ? ou : dans « {t} »")
    if re.search(r"«[^\u202f]|[^\u202f]»", t):
        avert.append(f"{lieu} : espace fine manquante dans les guillemets « {t} »")
    if re.search(r"[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]", t):
        avert.append(f"{lieu} : apostrophe droite ' au lieu de ’ dans « {t} »")

def longueur(lieu, t, n):
    if isinstance(t, str) and len(t) > n:
        erreurs.append(f"{lieu} : {len(t)} signes, {n} au plus (le texte sera coupé)")

def widgets(lieu, liste, occupe):
    for j, w in enumerate(liste or []):
        l = f"{lieu}, widget {j + 1}"
        t = w.get("type")
        if t not in TYPES:
            erreurs.append(f"{l} : type inconnu {t!r}"); continue
        l += f" ({t})"
        x, y, lw, lh = (w.get(k) for k in ("x", "y", "w", "h"))
        if not all(isinstance(v, int) for v in (x, y, lw, lh)):
            erreurs.append(f"{l} : x, y, w, h doivent être des nombres entiers"); continue
        mw, mh = TYPES[t]
        if lw < mw or lh < mh:
            erreurs.append(f"{l} : {lw} × {lh}, minimum {mw} × {mh}")
        if x < 0 or y < 0 or x + lw > 12 or y + lh > 8:
            erreurs.append(f"{l} : sort de la grille 12 × 8 (x {x}, y {y}, {lw} × {lh})")
        cases = {(cx, cy) for cx in range(x, x + lw) for cy in range(y, y + lh)}
        for autre, c2 in occupe:
            if cases & c2 and t != "autocollant" and not autre.endswith("(autocollant)"):
                avert.append(f"{l} : chevauche {autre}")
        occupe.append((l, cases))
        r = w.get("reglages") or {}
        for k, vals in {**CHOIX.get(t, {}), **TEXTE}.items():
            if k in r and r[k] not in vals:
                erreurs.append(f"{l} : {k} = {r[k]!r}, valeurs permises : {', '.join(sorted(map(str, vals)))}")
        if t in ("consigne", "liste", "chrono"):
            longueur(l + " titre", r.get("titre"), 80); typo(l, r.get("titre"))
            lignes = r.get("lignes") or []
            if len(lignes) > 12: erreurs.append(f"{l} : {len(lignes)} lignes, 12 au plus")
            if len(lignes) > 6: avert.append(f"{l} : {len(lignes)} lignes, 6 au plus conseillé")
            for k, li in enumerate(lignes):
                longueur(f"{l} ligne {k + 1}", li, 160); typo(f"{l} ligne {k + 1}", li)
        if t == "sondage":
            longueur(l + " question", r.get("question"), 80); typo(l + " question", r.get("question"))
            ch = r.get("choix") or []
            if len(ch) > 4: erreurs.append(f"{l} : {len(ch)} choix, 4 au plus")
            for k, c in enumerate(ch[:4]):
                longueur(f"{l} choix {k + 1}", c, 40); typo(f"{l} choix {k + 1}", c)
        if t == "image":
            im = r.get("image", "")
            if str(im).startswith("img:"): avert.append(f"{l} : image de la bibliothèque {im!r} (absente chez l'enseignant·e) : préférer une photo")
            elif im not in PHOTOS: erreurs.append(f"{l} : image {im!r}, valeurs permises : {', '.join(sorted(PHOTOS))}")
            longueur(l + " description", r.get("description"), 120)
        if t == "pdf" and r.get("doc"):
            erreurs.append(f"{l} : doc doit rester vide (le PDF est choisi par l'enseignant·e dans PL-screen')")
        if t == "score":
            eq = r.get("equipes") or []
            if len(eq) > 6: erreurs.append(f"{l} : {len(eq)} équipes, 6 au plus")
            for k, e in enumerate(eq):
                longueur(f"{l} équipe {k + 1}", e, 24); typo(f"{l} équipe {k + 1}", e)
        if t == "mode":
            longueur(l, r.get("texte"), 40); typo(l, r.get("texte"))
        if t == "minuteur" and r.get("source") == "propre" and not (isinstance(r.get("minutes"), int) and 1 <= r["minutes"] <= 180):
            erreurs.append(f"{l} : minutes de 1 à 180 avec une durée propre")
        if t == "groupes" and not (isinstance(r.get("taille", 2), int) and 2 <= r.get("taille", 2) <= 6):
            erreurs.append(f"{l} : taille de 2 à 6")
        if t == "video" and not r.get("url"):
            avert.append(f"{l} : pas de lien vidéo")

def screen(lieu, s):
    if not isinstance(s, dict):
        erreurs.append(f"{lieu} : screen manquant"); return
    longueur(lieu + " titre", s.get("titre"), 80); typo(lieu + " titre", s.get("titre"))
    if s.get("ecran", "clair") not in ("clair", "sombre"): erreurs.append(f"{lieu} : ecran {s.get('ecran')!r} inconnu (clair ou sombre)")
    etapes = s.get("etapes") or []
    if not etapes: erreurs.append(f"{lieu} : aucune étape")
    total = 0
    for i, e in enumerate(etapes):
        l = f"{lieu}, étape {i + 1} « {e.get('nom', '')} »"
        longueur(l + " nom", e.get("nom"), 80); typo(l, e.get("nom"))
        d = e.get("duree", 600)
        if not isinstance(d, int) or not 0 <= d <= 86400: erreurs.append(f"{l} : durée en secondes, de 0 à 86400")
        else: total += d
        if e.get("fond", "sable") not in FONDS:
            (avert if str(e.get("fond")).startswith("img:") else erreurs).append(f"{l} : fond {e.get('fond')!r}" + (" (image importée : déconseillé)" if str(e.get("fond")).startswith("img:") else " inconnu"))
        if e.get("style", "opaque") not in STYLES: erreurs.append(f"{l} : aspect {e.get('style')!r} inconnu")
        if e.get("couleur", "clair") not in COULEURS: erreurs.append(f"{l} : couleur {e.get('couleur')!r} inconnue")
        occupe = []
        widgets(f"{lieu} (gardés)", s.get("gardes"), occupe)
        widgets(l, e.get("widgets"), occupe)
    print(f"{lieu} : {len(etapes)} étape(s), {'minuté' if s.get('minute') is True else 'pas à pas'}, total {total // 60} min {total % 60:02d} s")

def main(chemin):
    try:
        o = json.load(open(chemin, encoding="utf-8"))
    except Exception as e:
        print(f"ERREUR : JSON illisible ({e})"); return 1
    if o.get("application") != "PL-screen": erreurs.append('application doit valoir "PL-screen"')
    for k in ("fichier", "format"):
        if o.get(k) != 1: erreurs.append(f"{k} doit valoir 1")
    d = o.get("donnees") or {}
    if d.get("version", 1) != 1: erreurs.append("donnees.version doit valoir 1")
    if o.get("images"): avert.append("images non vide : déconseillé (fichier lourd)")
    if o.get("documents"): erreurs.append("documents doit rester absent (les PDF sont ajoutés par l'enseignant·e)")
    for i, m in enumerate(d.get("modeles") or []):
        longueur(f"modèle {i + 1} nom", m.get("nom"), 80)
        screen(f"modèle {i + 1} « {m.get('nom', '')} »", m.get("screen"))
    for i, c in enumerate(d.get("classes") or []):
        if c.get("eleves"): erreurs.append(f"classe {i + 1} : la liste d'élèves doit rester vide (aucun prénom dans le fichier)")
        for j, s in enumerate(c.get("screens") or []):
            screen(f"classe {i + 1}, screen {j + 1}", s)
    if not (d.get("modeles") or d.get("classes")): erreurs.append("aucun modèle ni classe : rien à importer")
    for e in erreurs: print("ERREUR :", e)
    for a in avert: print("À relire :", a)
    print("Rappel : relis le fichier, aucun prénom d'élève ne doit y figurer.")
    print("OK" if not erreurs else f"{len(erreurs)} erreur(s) à corriger")
    return 1 if erreurs else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1]) if len(sys.argv) > 1 else (print(__doc__) or 2))
