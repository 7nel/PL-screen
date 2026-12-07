// Tests des réglages d'un screen (phase 3). Chrome sans fenêtre, profil jetable, données fictives.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/reglages.mjs [dossier-captures]
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 3 : réglages");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const lire = (expr) => `(()=>{const d=${D}.charger();const c=d.classes[0];const s=c.screens[0];return ${expr}})()`;
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  // données de départ : une classe, trois élèves fictifs, un screen « Séance minutée » (3 étapes)
  await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e A");c.eleves=["Élève Un","Élève Deux","Élève Trois"];
    const s=D.copieScreen({titre:"Séance minutée",minute:true,gardes:[],etapes:[{nom:"Accueil",duree:300,widgets:[{type:"consigne",x:0,y:0,w:7,h:5,reglages:{titre:"En arrivant",lignes:["Installe-toi."]}},{type:"horloge",x:7,y:0,w:5,h:2}]},{nom:"Travail",duree:1200,widgets:[]},{nom:"Bilan",duree:300,widgets:[]}]});
    c.screens.push(s);d.classes.push(c);D.enregistrer(d)})()`);
  await p.goto(U + "?r", { wait: 900 });
  const sid = await p.ev(lire("s.id"));
  await p.ev(`document.querySelector('button[data-a="regler"]').click()`); await sleep(300);
  T.ok("Régler ouvre les réglages (adresse #reglages/…)", (await p.ev("location.hash")) === "#reglages/" + sid && (await p.ev(`!document.getElementById("reglages").hidden && document.getElementById("accueil").hidden`)));
  T.ok("focus sur le titre du screen", await p.ev(`document.activeElement.id==="titre-screen" && document.activeElement.textContent==="Séance minutée"`));
  T.ok("2 widgets affichés à l’étape 1, panneau = liste", (await p.ev(`document.querySelectorAll("#grille .w").length`)) === 2 && (await p.ev(`document.querySelectorAll("#panneau [data-choisir]").length`)) === 2);
  await p.goto(U + "?r2#reglages/" + sid, { wait: 900 });
  T.ok("rechargement : les réglages restent ouverts", await p.ev(`!document.getElementById("reglages").hidden`));
  // ajouter un widget
  await p.ev(`document.querySelector('[data-ajouter="minuteur"]').click()`); await sleep(400);
  let r = await p.ev(lire(`(()=>{const w=s.etapes[0].widgets[2];return {t:w.type,x:w.x,y:w.y,w:w.w,h:w.h,z:w.z,src:w.reglages.source,f:document.activeElement.dataset.id===w.id}})()`));
  T.ok("ajouter un minuteur : première place libre (x=7, y=2), choisi et focus", r.t === "minuteur" && r.x === 7 && r.y === 2 && r.w === 5 && r.h === 3 && r.f && r.src === "etape", JSON.stringify(r));
  T.ok("panneau du widget affiché", (await p.text("#panneau h3")) === "Minuteur");
  // 4e critique : changer de widget remet le panneau en haut
  const defile = await p.ev(`(()=>{const pa=document.getElementById("panneau");pa.scrollTop=pa.scrollHeight;return pa.scrollTop})()`);
  await p.ev(`document.querySelector('#panneau [data-p="deselect"]').click()`); await sleep(200);
  await p.ev(`document.querySelector('#panneau [data-choisir]').click()`); await sleep(300);
  T.ok("autre widget choisi : panneau remis en haut", defile > 0 && (await p.ev(`document.getElementById("panneau").scrollTop`)) === 0, defile);
  await p.ev(`document.querySelector('#panneau [data-p="deselect"]').click()`); await sleep(200);
  await p.ev(`document.querySelector('#panneau [data-choisir]').click()`); await sleep(300);
  await p.ev(lire(`document.querySelector('#grille .w[data-id="'+s.etapes[0].widgets[2].id+'"]').focus()`)); await sleep(100);
  // clavier
  await p.right(); await sleep(400);
  T.ok("flèche droite au bord : reste à x = 7", (await p.ev(lire("s.etapes[0].widgets[2].x"))) === 7);
  await p.key("ArrowLeft", "ArrowLeft", 37); await p.key("ArrowLeft", "ArrowLeft", 37); await sleep(400);
  T.ok("flèche gauche × 2 : x = 5", (await p.ev(lire("s.etapes[0].widgets[2].x"))) === 5);
  await p.key("ArrowRight", "ArrowRight", 39, 8); await sleep(400);
  T.ok("Maj + flèche droite : largeur 6", (await p.ev(lire("s.etapes[0].widgets[2].w"))) === 6);
  for (let i = 0; i < 10; i++) await p.key("ArrowDown", "ArrowDown", 40);
  await sleep(400);
  r = await p.ev(lire("[s.etapes[0].widgets[2].y,s.etapes[0].widgets[2].h]"));
  T.ok("bloqué au bord de la grille (y + h ≤ 8)", r[0] + r[1] === 8, JSON.stringify(r));
  T.ok("position lue dans le panneau", ((await p.text("#pos-w")) || "").includes("colonne 6, ligne 6, 6 × 3 cases"), await p.text("#pos-w"));
  // souris : glisser la consigne de 2 colonnes
  const box = await p.ev(`(()=>{const g=document.getElementById("grille").getBoundingClientRect();const e=document.querySelector("#grille .w.consigne").getBoundingClientRect();return {cw:g.width/12,ch:g.height/8,x:e.left+e.width/2,y:e.top+20}})()`);
  const m = (type, x, y) => p.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  await m("mousePressed", box.x, box.y); await m("mouseMoved", box.x + box.cw * 2.1, box.y + box.ch * 1.1); await m("mouseReleased", box.x + box.cw * 2.1, box.y + box.ch * 1.1); await sleep(400);
  r = await p.ev(lire("[s.etapes[0].widgets[0].x,s.etapes[0].widgets[0].y]"));
  T.ok("glisser à la souris : aimanté à la grille (+2 colonnes, +1 ligne)", r[0] === 2 && r[1] === 1, JSON.stringify(r));
  const hb = await p.ev(`(()=>{const h=document.querySelector("#grille .w.horloge .handle").getBoundingClientRect();return {x:h.left+h.width/2,y:h.top+h.height/2}})()`);
  await m("mousePressed", hb.x, hb.y); await m("mouseMoved", hb.x - box.cw * 2, hb.y + box.ch); await m("mouseReleased", hb.x - box.cw * 2, hb.y + box.ch); await sleep(400);
  r = await p.ev(lire("[s.etapes[0].widgets[1].w,s.etapes[0].widgets[1].h]"));
  T.ok("tirer le coin de l’horloge : 5 × 2 → 3 × 3", r[0] === 3 && r[1] === 3, JSON.stringify(r));
  await p.ev(`document.querySelector("#grille .w.consigne").focus()`); await sleep(50);
  // plans
  await p.ev(`document.querySelector('#panneau [data-plan="arriere"]')?.click()`); await sleep(400);
  r = await p.ev(`[...document.querySelectorAll("#grille .w")].map(e=>e.classList[1])`);
  T.ok("Arrière-plan : la consigne passe en premier dans l’ordre d’affichage", r[0] === "consigne", JSON.stringify(r));
  await p.ev(`document.querySelector('#panneau [data-plan="premier"]').click()`); await sleep(400);
  r = await p.ev(`[...document.querySelectorAll("#grille .w")].map(e=>e.classList[1])`);
  T.ok("Premier plan : la consigne passe en dernier (au-dessus)", r[r.length - 1] === "consigne", JSON.stringify(r));
  // garder sur toutes les étapes (horloge)
  await p.ev(`document.querySelector("#grille .w.horloge").focus()`); await sleep(50);
  await p.ev(`document.getElementById("p-garder").click()`); await sleep(400);
  T.ok("Garder : l’horloge passe dans les widgets gardés", (await p.ev(lire("s.gardes.length+':'+s.gardes[0].type"))) === "1:horloge");
  await p.ev(`document.querySelector('[data-etape="1"]').click()`); await sleep(100);
  T.ok("étape 2 : l’horloge gardée s’affiche (badge « gardé »)", (await p.ev(`document.querySelectorAll("#grille .w").length`)) === 1 && !!(await p.ev(`document.querySelector("#grille .w.horloge .badge")`)));
  // Suppr et Retirer
  await p.ev(`document.querySelector('[data-etape="0"]').click()`); await sleep(100);
  await p.ev(`document.querySelector("#grille .w.minuteur").focus()`); await p.key("Delete", "Delete", 46); await sleep(400);
  T.ok("Suppr retire le widget choisi", (await p.ev(lire("s.etapes[0].widgets.length"))) === 1);
  // annuler le retrait (critique 2026-12-04) : bouton dans l'en-tête, puis Cmd + Z
  T.ok("après Suppr : « Annuler le retrait » proposé", await p.ev(`!document.getElementById("annuler-retrait").hidden`));
  await p.ev(`document.getElementById("annuler-retrait").click()`); await sleep(400);
  T.ok("Annuler le retrait : le minuteur revient, choisi, bouton caché", (await p.ev(lire("s.etapes[0].widgets.map(w=>w.type).join()"))).includes("minuteur") && (await p.ev(`document.activeElement.classList.contains("minuteur") && document.getElementById("annuler-retrait").hidden`)));
  await p.key("Delete", "Delete", 46); await sleep(300);
  await p.key("z", "KeyZ", 90, 4); await sleep(400);
  T.ok("Cmd + Z remet le widget retiré", (await p.ev(lire("s.etapes[0].widgets.length"))) === 2);
  await p.ev(`document.querySelector("#grille .w.minuteur").focus()`); await p.key("Delete", "Delete", 46); await sleep(400);
  await p.ev(`document.querySelector("#grille .w.consigne").focus()`); await sleep(50);
  await p.ev(`document.querySelector('#panneau [data-p="dupliquer"]').click()`); await sleep(400);
  T.ok("Dupliquer : copie décalée et choisie", (await p.ev(lire("s.etapes[0].widgets.length"))) === 2 && (await p.text("#panneau h3")) === "Consigne");
  await p.ev(`document.querySelector('#panneau [data-p="retirer"]').click()`); await sleep(50);
  T.ok("Retirer : 1er clic demande confirmation", (await p.ev(`document.querySelector('#panneau [data-p="retirer"]').textContent`)) === "Confirmer" && (await p.ev(lire("s.etapes[0].widgets.length"))) === 2);
  await p.ev(`document.querySelector('#panneau [data-p="retirer"]').click()`); await sleep(400);
  T.ok("Retirer : 2e clic retire", (await p.ev(lire("s.etapes[0].widgets.length"))) === 1);
  // onglets au clavier
  await p.ev(`document.getElementById("onglet-widgets").focus()`); await p.right(); await sleep(50);
  T.ok("onglets : flèche droite → Fond", await p.ev(`document.activeElement.id==="onglet-fond" && document.activeElement.getAttribute("aria-selected")==="true"`));
  await p.ev(`document.querySelector('[data-fond="profond"]').click()`); await sleep(400);
  T.ok("fond Profond (scène en ton sombre)", (await p.ev(lire("s.etapes[0].fond"))) === "profond" && (await p.ev(`document.getElementById("scene").dataset.ton`)) === "sombre");
  await p.ev(`document.querySelector('[data-o="fond-partout"]').click()`); await sleep(400);
  T.ok("Appliquer à toutes les étapes", (await p.ev(lire("s.etapes.map(e=>e.fond).join()"))) === "profond,profond,profond");
  await p.ev(`document.getElementById("onglet-widgets").click()`);
  await p.ev(`document.querySelector('[data-style="verre"]').click()`); await sleep(400);
  T.ok("aspect Verre ; couleurs masquées hors Opaque", (await p.ev(lire("s.etapes[0].style"))) === "verre" && !(await p.ev(`!!document.getElementById("w-couleur")`)));
  await p.ev(`document.querySelector('[data-style="opaque"]').click()`); await p.ev(`(()=>{const s=document.getElementById("w-couleur");s.value="encre";s.dispatchEvent(new Event("change",{bubbles:true}))})()`); await sleep(400);
  T.ok("couleur Encre", (await p.ev(lire("s.etapes[0].couleur"))) === "encre");
  // déroulé
  await p.ev(`document.getElementById("onglet-deroule").click()`); await sleep(50);
  await p.ev(`(()=>{const i=document.getElementById("d-titre");i.value="Lundi matin";i.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(400);
  T.ok("titre : en-tête et données mis à jour", (await p.text("#titre-screen")) === "Lundi matin" && (await p.ev(lire("s.titre"))) === "Lundi matin");
  await p.ev(`(()=>{const i=document.getElementById("d-duree");i.value="12";i.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(400);
  T.ok("durée de l’étape : 12 min", (await p.ev(lire("s.etapes[0].duree"))) === 720 && ((await p.text('[data-etape="0"]')) || "").includes("12"));
  await p.ev(`document.querySelector('[data-r="ajouter-etape"]').click()`); await sleep(400);
  T.ok("+ Étape : insérée après l’étape réglée, champ nom en focus", (await p.ev(lire("s.etapes.length"))) === 4 && (await p.ev(`document.activeElement.id`)) === "d-etape" && (await p.ev(`document.querySelector('[data-etape="1"]').getAttribute("aria-pressed")`)) === "true");
  await p.ev(`document.querySelector('[data-o="avant"]').click()`); await sleep(400);
  T.ok("← Avant : la nouvelle étape devient la 1re", (await p.ev(lire("s.etapes[0].nom"))) === "Nouvelle étape");
  T.ok("Dupliquer et Retirer rangés sous « Plus »", !(await p.ev(`!!document.querySelector('[data-o="dupliquer-etape"]')`)));
  await p.ev(`document.querySelector('[data-o="plus-etape"]').click()`); await sleep(100);
  T.ok("« Plus » : Dupliquer et Retirer affichés, aria-expanded", (await p.ev(`document.querySelector('[data-o="plus-etape"]').getAttribute("aria-expanded")`)) === "true" && (await p.ev(`!!document.querySelector('[data-o="dupliquer-etape"]') && !!document.querySelector('[data-o="retirer-etape"]')`)));
  await p.ev(`document.querySelector('[data-o="dupliquer-etape"]').click()`); await sleep(400);
  T.ok("Dupliquer l’étape", (await p.ev(lire("s.etapes.length+':'+s.etapes[1].nom"))) === "5:Nouvelle étape (copie)");
  await p.ev(`document.querySelector('[data-o="retirer-etape"]').click()`); await p.ev(`document.querySelector('[data-o="retirer-etape"]').click()`); await sleep(400);
  T.ok("Retirer l’étape (2 clics)", (await p.ev(lire("s.etapes.length"))) === 4);
  // renommer : le titre du panneau suit ; les boutons d'étape disent leur position (critique 2026-12-07)
  await p.ev(`(()=>{const i=document.getElementById("d-etape");i.value="Lecture";i.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(400);
  T.ok("nom de l’étape : le titre du panneau suit", ((await p.text("#panneau-titre")) || "").endsWith("Lecture"), await p.text("#panneau-titre"));
  T.ok("bouton d’étape : « Étape n sur 4 » pour le lecteur d’écran", /^Étape \d sur 4/.test(await p.ev(`document.querySelector('[data-etape="0"]').getAttribute("aria-label")`)));
  T.ok("menu d’ajout : titres de famille en h3 (pas de saut depuis h2)", await p.ev(`(()=>{document.getElementById("onglet-widgets").click();const ok=!!document.querySelector("#fam-afficher") && document.querySelector("#fam-afficher").tagName==="H3";document.getElementById("onglet-deroule").click();return ok})()`));
  await p.ev(`(()=>{const s=document.getElementById("d-mode");s.value="pas";s.dispatchEvent(new Event("change",{bubbles:true}))})()`); await sleep(400);
  T.ok("pas à pas : durées masquées", (await p.ev(lire("s.minute"))) === false && !(await p.ev(`!!document.getElementById("d-duree")`)));
  // ton de l'écran projeté (critique 2026-12-07) : propre au screen, clair par défaut
  T.ok("Écran : clair par défaut, posé sur l’aperçu", (await p.ev(lire("s.ecran"))) === "clair" && (await p.ev(`document.getElementById("scene").dataset.ecran`)) === "clair");
  await p.ev(`(()=>{const s=document.getElementById("d-ecran");s.value="sombre";s.dispatchEvent(new Event("change",{bubbles:true}))})()`); await sleep(400);
  T.ok("Écran sombre : enregistré, aperçu sombre", (await p.ev(lire("s.ecran"))) === "sombre" && (await p.ev(`getComputedStyle(document.getElementById("scene")).getPropertyValue("--bg").trim()`)) === "#1e2220");
  await p.ev(`(()=>{const s=document.getElementById("d-ecran");s.value="clair";s.dispatchEvent(new Event("change",{bubbles:true}))})()`); await sleep(400);
  await p.ev(`document.querySelector('[data-o="modele"]').click()`); await sleep(400);
  T.ok("Enregistrer comme modèle", (await p.ev(`${D}.charger().modeles.map(m=>m.nom).join()`)) === "Lundi matin");
  // élèves
  await p.ev(`document.getElementById("onglet-eleves").click()`); await sleep(50);
  T.ok("3 cases de présence, cochées", (await p.ev(`[...document.querySelectorAll("[data-present]")].filter(c=>c.checked).length`)) === 3);
  await p.ev(`document.querySelector('[data-present="1"]').click()`); await sleep(100);
  r = await p.ev(`${D}.chargerPresents().classes[${D}.charger().classes[0].id]`);
  T.ok("décocher Élève Deux : présents du jour enregistrés", JSON.stringify(r) === '["Élève Un","Élève Trois"]', JSON.stringify(r));
  await p.ev(`document.querySelector('[data-o="tous-presents"]').click()`); await sleep(100);
  T.ok("Tous présents", (await p.ev(`${D}.chargerPresents().classes[${D}.charger().classes[0].id]===undefined`)) && (await p.ev(`[...document.querySelectorAll("[data-present]")].every(c=>c.checked)`)));
  await p.ev(`(()=>{const s=document.getElementById("e-affichage");s.value="initiales";s.dispatchEvent(new Event("change",{bubbles:true}))})()`); await sleep(400);
  T.ok("affichage initiales (réglage de la classe)", (await p.ev(lire("c.affichage"))) === "initiales");
  // retour
  await p.ev(`document.querySelector('[data-r="accueil"]').click()`); await sleep(300);
  T.ok("← Accueil : accueil affiché, focus sur Régler du screen", (await p.ev(`!document.getElementById("accueil").hidden`)) && (await p.ev(`document.activeElement.dataset.a==="regler" && document.activeElement.dataset.id===${JSON.stringify(sid)}`)));
  T.ok("accueil à jour (titre, pas à pas, 4 étapes)", ((await p.text("#liste")) || "").includes("Lundi matin") && ((await p.text("#liste")) || "").includes("Pas à pas · 4 étapes"));
  await p.ev(`document.querySelector('button[data-a="regler"]').click()`); await sleep(200);
  await p.ev("history.back()"); await sleep(300);
  T.ok("bouton Retour du navigateur : retour à l’accueil", await p.ev(`!document.getElementById("accueil").hidden && document.getElementById("reglages").hidden`));
  await p.goto(U + "#reglages/inconnu", { wait: 700 });
  T.ok("adresse d’un screen inconnu : accueil", await p.ev(`!document.getElementById("accueil").hidden && location.hash===""`));
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
  // rendu
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c#reglages/" + sid, { w, h, scheme, wait: 800 });
    await p.ev(`document.querySelector('[data-etape="1"]').click()`);
    await p.ev(`document.querySelector("#grille .w")?.focus()`); await sleep(100);
    T.ok(`${w} px ${scheme} : pas de défilement horizontal`, !(await p.ev("document.documentElement.scrollWidth>innerWidth")));
    if (w === 1440 && scheme === "light") {
      const hs = [];
      for (const o of ["widgets", "fond", "deroule", "eleves"]) { await p.ev(`document.getElementById("onglet-${o}").click()`); await sleep(100); hs.push(await p.ev(`Math.round(document.getElementById("grille").getBoundingClientRect().top)`)); }
      T.ok("1440 px : la scène ne bouge pas d’un onglet à l’autre", Math.max(...hs) - Math.min(...hs) <= 2, JSON.stringify(hs));
      await p.ev(`document.getElementById("onglet-widgets").click()`); await sleep(100);
    }
    if (CAPT) await p.shot(`${CAPT}/reglages-${w}-${scheme}.png`, { full: true });
  }
  await p.goto(U + "?t#reglages/" + sid, { w: 500, h: 900, wait: 700 });
  r = await p.ev(`[...document.querySelectorAll("#reglages button, #reglages select, #reglages input:not([type=checkbox]), #reglages .chk")].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim().slice(0,20)||e.id,Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<44)`);
  T.ok("cibles ≥ 44 px (hors widgets de l’aperçu)", r.length === 0, JSON.stringify(r));
});
await withChrome(async (p) => {
  await p.send("Page.navigate", { url: "file://" + process.cwd() + "/index.html" }); await sleep(1200);
  const id = await p.ev(`(()=>{const D=${D};const d=D.charger();const c=D.nouvelleClasse("A");c.screens.push(D.nouveauScreen("S"));d.classes.push(c);D.enregistrer(d);return c.screens[0].id})()`);
  /* autre adresse (?r) pour forcer un vrai rechargement : les données en mémoire sont relues */
  await p.send("Page.navigate", { url: "file://" + process.cwd() + "/index.html?r#reglages/" + id }); await sleep(1000);
  T.ok("file:// : réglages ouverts, 0 erreur", (await p.ev(`!document.getElementById("reglages").hidden`)) && p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
