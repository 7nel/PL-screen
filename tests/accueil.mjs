// Tests de l'accueil (phase 2). Chrome sans fenêtre, profil jetable, données fictives (aucun vrai prénom d'élève).
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/accueil.mjs [dossier-captures]
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 2 : accueil");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const clic = (p, sel) => p.click(sel);
const btn = (a, txt) => `[...document.querySelectorAll('button[data-a="${a}"]')]${txt ? `.find(b=>b.textContent.includes(${JSON.stringify(txt)}))` : "[0]"}`;
const D = "window.PLScreenDonnees";
await withChrome(async (p) => {
  await p.goto(U, { wait: 1200 });
  await p.ev("localStorage.clear()"); await p.goto(U + "?vide", { wait: 900 });
  T.ok("premier lancement : message d’accueil et 0 erreur", (await p.text(".vide-accueil h3")) === "Bienvenue" && p.errors.length === 0, JSON.stringify(p.errors));
  T.ok("accueil vide : ni recherche, ni tri, ni archives, un seul « + Nouvelle classe »", await p.ev(`document.querySelector("#accueil .outils").hidden && [...document.querySelectorAll('button[data-a="nouvelle-classe"]')].filter(b=>b.offsetParent).length===1`));
  // créer une classe
  await p.ev(`${btn("nouvelle-classe")}.click()`); await sleep(100);
  T.ok("nouvelle classe : le champ nom a le focus", await p.ev("document.activeElement && document.activeElement.dataset.champ==='nom'"));
  await p.ev(`(()=>{const i=document.activeElement;i.value="9e A";i.dispatchEvent(new Event("input",{bubbles:true}))})()`);
  await p.ev(`(()=>{const t=document.querySelector('textarea[data-champ="eleves"]');t.value="Élève Un\\nÉlève Deux\\n\\nélève un\\nÉlève Trois";t.dispatchEvent(new Event("input",{bubbles:true}))})()`);
  await sleep(400);
  T.ok("titre et compte mis à jour sans reconstruire", (await p.text(".cls-head h3")) === "9e A" && (await p.text(".meta")).startsWith("3 élèves"), await p.text(".meta"));
  T.ok("doublon de prénom signalé", ((await p.text(".doublons")) || "").includes("élève un"), await p.text(".doublons"));
  T.ok("une classe : « + Nouvelle classe » en haut, toujours pas de recherche", await p.ev(`!document.getElementById("btn-nouvelle-classe").hidden && document.getElementById("champ-recherche").hidden`));
  T.ok("enregistré : 3 prénoms", await p.ev(`${D}.charger().classes[0].eleves.length===3`));
  await p.ev(`document.querySelector('input[value="initiales"]').click()`); await sleep(400);
  T.ok("affichage initiales enregistré", await p.ev(`${D}.charger().classes[0].affichage==="initiales"`));
  // nouveau screen depuis un modèle
  await p.ev(`${btn("ouvrir-modeles")}.click()`); await sleep(100);
  T.ok("7 modèles fournis proposés", (await p.ev(`document.querySelectorAll('button[data-a="creer"]').length`)) === 7);
  await p.ev(`document.querySelector('button[data-modele="minutee"]').click()`); await sleep(400);
  let r = await p.ev(`(()=>{const s=${D}.charger().classes[0].screens[0];return {t:s.titre,m:s.minute,e:s.etapes.length,w:s.etapes[1].widgets.length,bilan:s.etapes[2].fond,h:location.hash===("#reglages/"+s.id),reg:!document.getElementById("reglages").hidden}})()`);
  T.ok("screen créé depuis « Séance minutée » : réglages ouverts, Bilan sur fond fixe", r.t === "Séance minutée" && r.m && r.e === 3 && r.w === 3 && r.h && r.reg && r.bilan === "chaud", JSON.stringify(r));
  r = await p.ev(`({o:document.getElementById("onglet-deroule").getAttribute("aria-selected"),f:document.activeElement.id,sel:document.activeElement.selectionStart===0&&document.activeElement.selectionEnd===document.activeElement.value.length,m:document.getElementById("statut-reglages").textContent})`);
  T.ok("à l'arrivée : onglet Déroulé, titre sélectionné, « Créé depuis le modèle … Donne-lui un nom. »", r.o === "true" && r.f === "d-titre" && r.sel && /Créé depuis le modèle .*Séance minutée.*Donne-lui un nom\./.test(r.m), JSON.stringify(r));
  T.ok("réglages : durée totale dans l’en-tête (30 min en tout)", ((await p.text("#classe-screen")) || "").includes("minuté, 30\u202fmin en tout"), await p.text("#classe-screen"));
  await p.ev(`history.back()`); await sleep(500);
  T.ok("retour : accueil, focus sur Régler du screen créé", await p.ev(`!document.getElementById("accueil").hidden && document.activeElement.dataset.a==="regler"`));
  T.ok("accueil : « Minuté · 3 étapes · 30 min »", ((await p.text("#liste")) || "").includes("Minuté · 3 étapes · 30\u202fmin"));
  await p.ev(`${btn("ouvrir-modeles")}.click()`); await p.ev(`document.querySelector('button[data-modele="appui"]').click()`); await sleep(400);
  await p.ev(`history.back()`); await sleep(500);
  T.ok("deuxième screen (horloge gardée)", await p.ev(`${D}.charger().classes[0].screens[1].gardes[0].type==="horloge"`));
  // dupliquer
  await p.ev(`${btn("plus")}.click()`); await sleep(50);
  T.ok("Plus : actions visibles, focus sur Dupliquer", await p.ev(`document.activeElement.dataset.a==="dupliquer"`));
  await p.ev(`document.activeElement.click()`); await sleep(400);
  r = await p.ev(`(()=>{const ss=${D}.charger().classes[0].screens;return ss.map(s=>s.titre)})()`);
  T.ok("dupliquer : copie juste après l’original", r.length === 3 && r.some(t => t.endsWith("(copie)")), JSON.stringify(r));
  // deuxième classe et copie vers
  await p.ev(`${btn("nouvelle-classe")}.click()`); await p.ev(`(()=>{const i=document.activeElement;i.value="Appui 10e";i.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(400);
  const sid = await p.ev(`${D}.charger().classes[0].screens[0].id`);
  await p.ev(`document.querySelector('button[data-a="plus"][data-id="${sid}"]').click()`); await sleep(50);
  await p.ev(`document.querySelector('button[data-a="copier"][data-id="${sid}"]').click()`); await sleep(400);
  r = await p.ev(`(()=>{const d=${D}.charger();return {n:d.classes[1].screens.length,diff:d.classes[1].screens[0].id!==d.classes[0].screens[0].id}})()`);
  T.ok("copier vers une autre classe (nouveaux ids)", r.n === 1 && r.diff, JSON.stringify(r));
  // recherche
  T.ok("deux classes : recherche et tri affichés", await p.ev(`!document.getElementById("champ-recherche").hidden && !document.getElementById("champ-tri").hidden`));
  await p.ev(`(()=>{const i=document.getElementById("recherche");i.value="appui";i.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(100);
  r = await p.ev(`[...document.querySelectorAll(".cls h3")].map(h=>h.textContent)`);
  const lignes = await p.ev(`[...document.querySelectorAll(".cls")].map(c=>c.querySelectorAll("li[data-screen]").length)`);
  T.ok("recherche sans accents : classe « Appui 10e » + screen « Groupe d’appui » de 9e A", JSON.stringify(r.sort()) === '["9e A","Appui 10e"]', JSON.stringify(r) + JSON.stringify(lignes));
  await p.ev(`(()=>{const i=document.getElementById("recherche");i.value="zzz";i.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(50);
  T.ok("recherche sans résultat : message", ((await p.text("#liste")) || "").includes("ne correspond"));
  await p.ev(`(()=>{const i=document.getElementById("recherche");i.value="";i.dispatchEvent(new Event("input",{bubbles:true}))})()`);
  // tri
  await p.ev(`(()=>{const s=document.getElementById("tri");s.value="nom";s.dispatchEvent(new Event("change",{bubbles:true}))})()`); await sleep(50);
  r = await p.ev(`[...document.querySelectorAll(".cls h3")].map(h=>h.textContent)`);
  T.ok("tri par nom", JSON.stringify(r) === '["9e A","Appui 10e"]', JSON.stringify(r));
  T.ok("tri mémorisé", await p.ev(`localStorage.getItem("pl-screen-tri")==="nom"`));
  // archiver puis restaurer
  await p.ev(`(()=>{const b=document.querySelector('button[data-a="plus"][data-id="${sid}"]');if(b.getAttribute("aria-expanded")!=="true")b.click()})()`); await sleep(50);
  await p.ev(`document.querySelector('button[data-a="archiver-screen"][data-id="${sid}"]').click()`); await sleep(400);
  T.ok("archiver : screen retiré de la liste, compteur Archives (1)", (await p.text("#btn-archives")) === "Archives (1)" && !(await p.ev(`!!document.querySelector('li[data-screen="${sid}"]')`)), await p.text("#btn-archives"));
  await p.ev(`document.getElementById("btn-archives").click()`); await sleep(50);
  T.ok("vue Archives : screen archivé listé", await p.ev(`!!document.querySelector('button[data-a="restaurer-screen"][data-id="${sid}"]')`));
  if (CAPT) await p.shot(CAPT + "/archives.png");
  await p.ev(`document.querySelector('button[data-a="restaurer-screen"][data-id="${sid}"]').click()`); await sleep(400);
  T.ok("restaurer", await p.ev(`${D}.charger().classes[0].screens.find(s=>s.id==="${sid}").archive===false`));
  await p.ev(`document.getElementById("btn-archives").click()`); await sleep(50);
  // suppression en deux temps
  const c2 = await p.ev(`${D}.charger().classes[1].id`);
  await p.ev(`(()=>{const b=document.querySelector('button[data-a="ouvrir-eleves"][data-id="${c2}"]');if(b.getAttribute("aria-expanded")!=="true")b.click()})()`); await sleep(50);
  await p.ev(`document.querySelector('button[data-a="supprimer-classe"][data-id="${c2}"]').click()`); await sleep(50);
  T.ok("supprimer : 1er clic demande confirmation, focus gardé", (await p.ev(`document.activeElement.textContent`)).startsWith("Confirmer") && (await p.ev(`${D}.charger().classes.length`)) === 2);
  await p.esc(); await sleep(50);
  T.ok("Échap annule la confirmation", (await p.ev(`document.activeElement.textContent`)) === "Supprimer la classe");
  await p.ev(`document.activeElement.click()`); await p.ev(`document.querySelector('button[data-a="supprimer-classe"][data-id="${c2}"]').click()`); await sleep(400);
  T.ok("2e clic : classe supprimée", (await p.ev(`${D}.charger().classes.length`)) === 1);
  // archiver une classe
  const c1 = await p.ev(`${D}.charger().classes[0].id`);
  await p.ev(`(()=>{const b=document.querySelector('button[data-a="ouvrir-eleves"][data-id="${c1}"]');if(b.getAttribute("aria-expanded")!=="true")b.click()})()`); await sleep(50);
  await p.ev(`document.querySelector('button[data-a="archiver-classe"][data-id="${c1}"]').click()`); await sleep(400);
  T.ok("classe archivée : accueil vide", !!(await p.ev(`document.querySelector(".vide-accueil")`)));
  await p.ev(`document.getElementById("btn-archives").click()`); await sleep(50);
  await p.ev(`document.querySelector('button[data-a="restaurer-classe"]').click()`); await sleep(400);
  await p.ev(`document.getElementById("btn-archives").click()`); await sleep(50);
  T.ok("classe restaurée", (await p.ev(`document.querySelectorAll(".cls").length`)) === 1);
  // échappement
  await p.ev(`(()=>{const b=document.querySelector('button[data-a="ouvrir-eleves"]');if(b.getAttribute("aria-expanded")!=="true")b.click()})()`); await sleep(50);
  await p.ev(`(()=>{const i=document.querySelector('input[data-champ="nom"]');i.value="<img src=x onerror=alert(1)>";i.dispatchEvent(new Event("input",{bubbles:true}))})()`); await sleep(400);
  await p.goto(U + "?esc", { wait: 900 });
  T.ok("nom avec balises affiché comme texte", (await p.text(".cls h3")) === "<img src=x onerror=alert(1)>" && p.dialogs.length === 0 && !(await p.ev(`!!document.querySelector(".cls h3 img")`)));
  await p.ev(`(()=>{const d=${D}.charger();d.classes[0].nom="9e A";${D}.enregistrer(d)})()`);
  // rechargement
  await p.goto(U + "?recharge", { wait: 900 });
  T.ok("après rechargement : 1 classe, 3 screens, tri par nom", (await p.ev(`document.querySelectorAll("li[data-screen]").length`)) === 3 && (await p.ev(`document.getElementById("tri").value`)) === "nom");
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
  // captures + débordement
  if (CAPT) {
    await p.ev(`document.querySelector('button[data-a="plus"]').click()`);
    await p.ev(`document.querySelector('button[data-a="ouvrir-eleves"]').click()`);
  }
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c", { w, h, scheme, wait: 700 });
    await p.ev(`document.querySelector('button[data-a="plus"]').click()`); await p.ev(`document.querySelector('button[data-a="ouvrir-eleves"]').click()`); await sleep(100);
    T.ok(`${w} px ${scheme} : pas de défilement horizontal`, !(await p.ev("document.documentElement.scrollWidth>innerWidth")));
    if (CAPT) await p.shot(`${CAPT}/accueil-${w}-${scheme}.png`, { full: true });
  }
  // cibles tactiles
  await p.goto(U + "?t", { w: 500, h: 900, wait: 700 });
  await p.ev(`document.querySelector('button[data-a="plus"]').click()`); await p.ev(`document.querySelector('button[data-a="ouvrir-eleves"]').click()`); await p.ev(`document.querySelector('button[data-a="ouvrir-modeles"]').click()`);
  r = await p.ev(`[...document.querySelectorAll("button, select, input, textarea, .radio, label.file")].filter(e=>e.getClientRects().length && !(e.matches("input[type=radio], label.file input"))).map(e=>[e.textContent.trim().slice(0,20)||e.id,Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<44)`);
  T.ok("cibles ≥ 44 px", r.length === 0, JSON.stringify(r));
});
// file://
await withChrome(async (p) => {
  await p.send("Page.navigate", { url: "file://" + process.cwd() + "/index.html" }); await sleep(1200);
  T.ok("file:// : accueil affiché, 0 erreur", !!(await p.ev(`document.getElementById("liste").children.length`)) && p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
