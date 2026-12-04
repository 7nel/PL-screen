// Tests des fonds (phase 6). Chrome sans fenêtre, profil jetable, données fictives.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/fonds.mjs [dossier-captures]
// Les images importées sont fabriquées dans la page (canevas), puis passées au champ de fichier.
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 6 : fonds");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const fondR = `document.getElementById("fond").dataset.fond`;
const etapes = `${D}.charger().classes[0].screens[0].etapes`;
/* image fabriquée : couleur unie (ou dégradé), w × h, type MIME, puis import par le champ de fichier */
const importer = (couleur, w, h, nom, type = "image/png") => `(async()=>{
  const c=document.createElement("canvas");c.width=${w};c.height=${h};const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,${w},0);g.addColorStop(0,"${couleur}");g.addColorStop(1,"${couleur}");x.fillStyle=g;x.fillRect(0,0,${w},${h});
  const b=await new Promise(r=>c.toBlob(r,"image/png"));
  const f=new File(["${type}"==="image/png"?b:"pas une image"],"${nom}",{type:"${type}"});
  const i=document.getElementById("f-image");const dt=new DataTransfer();dt.items.add(f);i.files=dt.files;
  i.dispatchEvent(new Event("change",{bubbles:true}));return true})()`;
// répond toujours (erreur, base bloquée, délai de 3 s) : un test ne doit jamais rester suspendu
const base = `new Promise(ok=>{setTimeout(()=>ok("délai dépassé"),3000);const r=indexedDB.open("pl-screen-images");r.onerror=r.onblocked=()=>ok("base inaccessible");r.onsuccess=()=>{const db=r.result;if(!db.objectStoreNames.contains("images")){ok([]);return}const q=db.transaction("images").objectStore("images").getAll();q.onsuccess=()=>{ok(q.result.map(x=>({id:x.id,nom:x.nom,w:x.largeur,h:x.hauteur,ton:x.ton,type:x.blob.type})));db.close()}}})`;

let sid = "";
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  sid = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e C");
    const W=(type,x,y,w,h,r)=>({type,x,y,w,h,reglages:r||{}});
    const s=D.copieScreen({titre:"Fonds",minute:false,gardes:[],etapes:[
      {nom:"Un",duree:600,style:"verre",widgets:[W("consigne",0,0,6,4,{titre:"Sur une image",lignes:["Le texte reste lisible."]}),W("horloge",8,0,4,2)]},
      {nom:"Deux",duree:600,fond:"anime",style:"flou",widgets:[W("mode",0,0,5,2,{texte:"Silence"})]},
      {nom:"Trois",duree:600,style:"transparent",widgets:[W("consigne",0,0,6,3,{titre:"Transparent"})]}]});
    c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);
  await p.goto(U + "?r#reglages/" + sid, { wait: 900 });
  await p.click("#onglet-fond"); await sleep(150);
  T.ok("onglet Fond : 6 couleurs (sable, sauge, chaud, pierre, profond, animé)", (await p.ev(`[...document.querySelectorAll('#onglet [data-fond]:not(.vignette)')].map(b=>b.dataset.fond).join()`)) === "sable,sauge,chaud,pierre,profond,anime");
  await p.click('[data-fond="chaud"]'); await sleep(400);
  T.ok("fond Chaud posé et enregistré", (await p.ev(fondR)) === "chaud" && (await p.ev(`${etapes}[0].fond`)) === "chaud");
  T.ok("pas de « Figer » hors fond animé", !(await p.ev(`!!document.querySelector('[data-o="figer"]')`)));
  // fond animé
  await p.click('[data-etape="1"]'); await p.click("#onglet-fond"); await sleep(150);
  const anim = `getComputedStyle(document.getElementById("fond"),"::before")`;
  T.ok("fond animé : animation en marche", (await p.ev(`${anim}.animationName`)) === "derive1" && (await p.ev(`${anim}.animationPlayState`)) === "running");
  await p.click('[data-o="figer"]'); await sleep(100);
  T.ok("« Figer l’animation » : arrêtée, bouton pressé, préférence mémorisée", (await p.ev(`${anim}.animationPlayState`)) === "paused" && (await p.ev(`document.querySelector('[data-o="figer"]').getAttribute("aria-pressed")`)) === "true" && (await p.ev(`localStorage.getItem("pl-screen-fond-fige")`)) === "1");
  // photos proposées (fichiers du dépôt)
  await p.click('[data-etape="0"]'); await p.click("#onglet-fond"); await sleep(150);
  T.ok("trois photos proposées, vignettes chargées", await p.ev(`(async()=>{const v=[...document.querySelectorAll('.vignette[data-fond^="photo:"] img')];await Promise.all(v.map(i=>i.decode()));return v.length===3&&v.every(i=>i.naturalWidth>0)})()`));
  await p.click('.vignette[data-fond="photo:lac"]'); await sleep(450);
  T.ok("photo « Lac de montagne » : fond photo:lac, image du dépôt, texte clair", (await p.ev(`${etapes}[0].fond`)) === "photo:lac" && (await p.ev(fondR)) === "image" && (await p.ev(`document.getElementById("fond").style.backgroundImage`)) === 'url("fonds/lac.jpg")' && (await p.ev(`document.getElementById("scene").dataset.ton`)) === "img-sombre");
  T.ok("photo : vignette pressée, image chargeable", (await p.ev(`document.querySelector('.vignette[data-fond="photo:lac"]').getAttribute("aria-pressed")`)) === "true" && (await p.ev(`fetch("fonds/lac.jpg").then(r=>r.ok)`)));
  T.ok("format : fond photo:<id> accepté à la lecture, valeur invalide → sable", (await p.ev(`(()=>{const D=${D};const d=D.charger();const e=d.classes[0].screens[0].etapes;e[1].fond="photo:inconnue";e[2]&&(e[2].fond="photo:../x");D.enregistrer(d);const r=D.charger().classes[0].screens[0].etapes;return r[1].fond+","+(r[2]?r[2].fond:"sable")})()`)) === "photo:inconnue,sable");
  // import d'une image sombre, grande : réduite à 2560 px, JPEG, texte clair
  await p.click('[data-etape="0"]'); await p.click("#onglet-fond"); await sleep(150);
  T.ok("bouton « Importer une image » (champ de fichier au clavier)", await p.ev(`!!document.querySelector('label.file input#f-image')`));
  await p.ev(importer("#102018", 3200, 1800, "Forêt la nuit.png")); await sleep(1500);
  let l = await p.ev(base);
  T.ok("image importée dans IndexedDB « pl-screen-images »", l.length === 1, JSON.stringify(l));
  T.ok("réduite à 2560 px, en JPEG, nom sans extension", l[0] && l[0].w === 2560 && l[0].h === 1440 && l[0].type === "image/jpeg" && l[0].nom === "Forêt la nuit", JSON.stringify(l[0]));
  T.ok("image sombre → texte clair (ton img-sombre)", l[0] && l[0].ton === "sombre" && (await p.ev(`document.getElementById("scene").dataset.ton`)) === "img-sombre");
  T.ok("fond de l’étape = img:<id>, affiché en image (blob local)", (await p.ev(`${etapes}[0].fond`)) === "img:" + l[0].id && (await p.ev(fondR)) === "image" && /^url\("blob:/.test(await p.ev(`document.getElementById("fond").style.backgroundImage`)));
  T.ok("vignette dans la bibliothèque, pressée", (await p.ev(`document.querySelector('.vignette[data-fond="img:${l[0].id}"]').getAttribute("aria-pressed")`)) === "true");
  T.ok("note : contraste garanti seulement en Opaque ou Verre", ((await p.text("#onglet")) || "").includes("Opaque ou Verre"));
  T.ok("aspect verre sur image : voile à 72 %", ((await p.ev(`getComputedStyle(document.querySelector("#grille .w")).backgroundColor`)) || "").includes("0.72"));
  // image claire
  await p.click('[data-etape="2"]'); await p.click("#onglet-fond"); await sleep(150);
  await p.ev(importer("#f3efe0", 800, 600, "Papier.png")); await sleep(1200);
  l = await p.ev(base);
  T.ok("image claire → texte foncé (ton img-clair)", l.length === 2 && l[1].ton === "" && (await p.ev(`document.getElementById("scene").dataset.ton`)) === "img-clair");
  T.ok("bibliothèque commune : 2 vignettes", (await p.ev(`document.querySelectorAll('#onglet .vignette[data-fond^="img:"]').length`)) === 2);
  // mauvais format
  await p.ev(importer("#000", 10, 10, "notes.txt", "text/plain")); await sleep(300);
  T.ok("fichier qui n’est pas une image : message, rien d’importé", ((await p.text("#statut-reglages")) || "").includes("Format non pris en charge") && (await p.ev(base)).length === 2);
  // rechargement : l'image revient
  await sleep(400);
  await p.goto(U + "?r2#reglages/" + sid, { wait: 1200 });
  T.ok("rechargement : l’image de l’étape 1 s’affiche", (await p.ev(fondR)) === "image");
  T.ok("rechargement : animation toujours figée (préférence)", await p.ev(`document.body.classList.contains("fige")`));
  // appliquer partout puis retirer : toutes les étapes repassent au sable
  await p.click("#onglet-fond"); await sleep(200);
  await p.click('[data-o="fond-partout"]'); await sleep(400);
  T.ok("« Appliquer à toutes les étapes » avec une image", (await p.ev(`${etapes}.every(e=>e.fond==="img:${l[0].id}")`)));
  await p.click('[data-o="retirer-image"]'); await sleep(100);
  T.ok("retirer : demande confirmation, annonce 3 étapes", ((await p.text("#onglet")) || "").includes("Utilisée dans 3 étapes"));
  await p.click('[data-o="retirer-image"]'); await sleep(800);
  T.ok("retirer confirmé : image supprimée, étapes au sable", (await p.ev(base)).length === 1 && (await p.ev(`${etapes}.every(e=>e.fond==="sable")`)) && (await p.ev(fondR)) === "sable");
  // donnée qui renvoie à une image absente
  await p.ev(`(()=>{const d=${D}.charger();d.classes[0].screens[0].etapes[0].fond="img:inconnue";${D}.enregistrer(d)})()`);
  await p.goto(U + "?r3#reglages/" + sid, { wait: 1200 });
  await p.click("#onglet-fond"); await sleep(150);
  T.ok("image introuvable : fond Sable et message", (await p.ev(fondR)) === "sable" && ((await p.text("#onglet")) || "").includes("n’est plus dans ce navigateur"));
  T.ok("clés localStorage : seulement pl-screen-…", (await p.ev(`Object.keys(localStorage).every(k=>k.startsWith("pl-screen-"))`)));

  // projection : image claire sur l'étape 1, animé sur l'étape 2
  await p.ev(`(()=>{const d=${D}.charger();const e=d.classes[0].screens[0].etapes;e[0].fond="img:${l[1].id}";e[1].fond="anime";${D}.enregistrer(d)})()`);
  await p.ev(`localStorage.removeItem("pl-screen-fond-fige")`);
  await p.goto(U + "?p#projection/" + sid, { wait: 1200 });
  T.ok("projection : image en fond", (await p.ev(`document.getElementById("fond-p").dataset.fond`)) === "image");
  T.ok("projection : pas de bouton Figer sur une image", await p.ev(`document.querySelector('[data-p="figer"]').hidden`));
  await p.right(); await sleep(200);
  T.ok("projection, fond animé : bouton « Figer le fond »", !(await p.ev(`document.querySelector('[data-p="figer"]').hidden`)));
  await p.click('[data-p="figer"]'); await sleep(100);
  T.ok("Figer en projection : animation arrêtée, « Animer le fond »", (await p.ev(`getComputedStyle(document.getElementById("fond-p"),"::before").animationPlayState`)) === "paused" && (await p.ev(`document.querySelector('[data-p="figer"]').getAttribute("aria-label")`)) === "Animer le fond");
  await p.click('[data-p="figer"]');
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));

  // mouvement réduit
  await p.goto(U + "?m#reglages/" + sid, { motion: "reduce", wait: 1000 });
  await p.click('[data-etape="1"]'); await p.click("#onglet-fond"); await sleep(150);
  T.ok("mouvement réduit : aucune animation, pas de bouton Figer, note", (await p.ev(`getComputedStyle(document.getElementById("fond"),"::before").animationName`)) === "none" && !(await p.ev(`!!document.querySelector('[data-o="figer"]')`)) && ((await p.text("#onglet")) || "").includes("réduire les animations"));
  await p.goto(U + "?m2#projection/" + sid, { motion: "reduce", wait: 1000 }); await p.right(); await sleep(150);
  T.ok("mouvement réduit, projection : pas de bouton Figer", await p.ev(`document.querySelector('[data-p="figer"]').hidden`));

  // rendu
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c#reglages/" + sid, { w, h, scheme, wait: 1100 });
    await p.click("#onglet-fond"); await sleep(150);
    T.ok(`${w} px ${scheme} : pas de défilement horizontal`, !(await p.ev("document.documentElement.scrollWidth>innerWidth")));
    if (CAPT) await p.shot(`${CAPT}/fonds-reglages-${w}-${scheme}.png`, { full: true });
  }
  await p.goto(U + "?t#reglages/" + sid, { w: 500, h: 900, wait: 900 });
  await p.click("#onglet-fond"); await sleep(150);
  const r = await p.ev(`[...document.querySelectorAll("#onglet button, #onglet label.file")].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim().slice(0,20),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<44)`);
  T.ok("onglet Fond : cibles ≥ 44 px", r.length === 0, JSON.stringify(r));
  if (CAPT) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c2#projection/" + sid, { w: 1440, h: 900, scheme, wait: 1200 }); await sleep(2700);
    await p.shot(`${CAPT}/fonds-projection-image-${scheme}.png`);
  }
});
// file:// : la bibliothèque fonctionne-t-elle ? (dépend du navigateur ; ici Chrome)
await withChrome(async (p) => {
  await p.send("Page.navigate", { url: "file://" + process.cwd() + "/index.html" }); await sleep(1200);
  const ok = await p.ev(`Images.pret.then(()=>Images.dispo())`);
  T.ok("file:// (Chrome) : bibliothèque d’images disponible, 0 erreur", ok === true && p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
