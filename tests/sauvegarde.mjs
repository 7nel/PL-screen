// Tests de la sauvegarde (phase 7). Chrome sans fenêtre, profils jetables, données fictives (prénoms inventés).
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/sauvegarde.mjs [dossier-captures]
// Le téléchargement est intercepté : on lit le fichier produit, puis on le réimporte (même profil, puis profil vierge).
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 7 : sauvegarde");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const ELEVES = ["Alba", "Bilal", "Chloé"];
const capter = `(()=>{window.__dl=null;HTMLAnchorElement.prototype.click=function(){if(this.download){const n=this.download;fetch(this.href).then(r=>r.text()).then(t=>{window.__dl={nom:n,texte:t}})}};return true})()`;
const importer = (texte, nom = "sauvegarde.json", type = "application/json") => `(()=>{const f=new File([${JSON.stringify(texte)}],${JSON.stringify(nom)},{type:${JSON.stringify(type)}});
  const i=document.getElementById("f-sauvegarde");const dt=new DataTransfer();dt.items.add(f);i.files=dt.files;i.dispatchEvent(new Event("change",{bubbles:true}));return true})()`;
const classes = `${D}.charger().classes`;
const nbImages = `Images.pret.then(()=>Images.liste().length)`;
const statut = `document.getElementById("statut-sauvegarde").textContent`;

let fichier = "", idImage = "";
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  idImage = await p.ev(`(async()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e D");c.eleves=${JSON.stringify(ELEVES)};
    const cv=document.createElement("canvas");cv.width=400;cv.height=300;const x=cv.getContext("2d");x.fillStyle="#336655";x.fillRect(0,0,400,300);
    const b=await new Promise(r=>cv.toBlob(r,"image/png"));await Images.pret;const im=await Images.importer(new File([b],"Lac.png",{type:"image/png"}));
    const s=D.nouveauScreen("Lundi");s.etapes[0].fond="img:"+im.id;s.etapes[0].widgets.push(D.nouveauWidget("consigne",0,0,6,4,{titre:"Bonjour"}));
    c.screens.push(s);d.classes.push(c);d.modeles.push(D.nouveauModele("Mon modèle","Pas à pas · 1 étape",s));D.enregistrer(d);return im.id})()`);
  await p.goto(U + "?a", { wait: 1000 });
  T.ok("section Sauvegarde sur l’accueil, avec avertissement sur les prénoms", (await p.ev(`!!document.getElementById("sauvegarde")`)) && ((await p.text("#sauvegarde")) || "").includes("contient les prénoms"));
  T.ok("jamais sauvegardé : « Aucune sauvegarde » et rappel en haut", ((await p.text("#etat-sauvegarde")) || "").includes("Aucune sauvegarde") && !(await p.ev(`document.getElementById("rappel-sauvegarde").hidden`)));
  // export
  await p.ev(capter);
  await p.click('#sauvegarde [data-s="exporter"]'); await sleep(800);
  const dl = await p.ev(`window.__dl`);
  T.ok("export : fichier pl-screen-sauvegarde-AAAA-MM-JJ.json", dl && /^pl-screen-sauvegarde-\d{4}-\d{2}-\d{2}\.json$/.test(dl.nom), JSON.stringify(dl && dl.nom));
  let o = {}; try { o = JSON.parse(dl.texte); } catch (e) {}
  fichier = dl ? dl.texte : "";
  T.ok("export : application, fichier 1, format, date", o.application === "PL-screen" && o.fichier === 1 && o.format === 1 && !isNaN(Date.parse(o.exporte)));
  T.ok("export : classe, élèves, screen, modèle", o.donnees && o.donnees.classes.length === 1 && o.donnees.classes[0].eleves.join() === ELEVES.join() && o.donnees.classes[0].screens.length === 1 && o.donnees.modeles.length === 1);
  T.ok("export : l’image de la bibliothèque en base64 (JPEG)", o.images && o.images.length === 1 && o.images[0].id === idImage && o.images[0].type === "image/jpeg" && o.images[0].base64.length > 100);
  T.ok("export : ni présents du jour ni préférences dans le fichier", !/pl-screen-presents|pl-screen-tri|pl-screen-fond-fige/.test(fichier));
  T.ok("après l’export : rappel caché, « aujourd’hui »", (await p.ev(`document.getElementById("rappel-sauvegarde").hidden`)) && ((await p.text("#etat-sauvegarde")) || "").includes("aujourd’hui"));
  // rappel après 8 jours et un changement
  // sauvegarde il y a 8 jours, dernière modification il y a 9 jours (écrite directement dans le stockage)
  await p.ev(`(()=>{localStorage.setItem("pl-screen-derniere-sauvegarde",String(Date.now()-8*864e5));const d=JSON.parse(localStorage.getItem("pl-screen-data-v1"));d.modifie=Date.now()-9*864e5;localStorage.setItem("pl-screen-data-v1",JSON.stringify(d))})()`);
  await p.goto(U + "?b", { wait: 900 });
  T.ok("sauvegarde vieille de 8 jours, sans changement depuis : pas de rappel", await p.ev(`document.getElementById("rappel-sauvegarde").hidden`));
  await p.ev(`(()=>{const d=${D}.charger();d.classes[0].nom="9e D";${D}.enregistrer(d)})()`);
  await p.goto(U + "?c", { wait: 900 });
  T.ok("changement depuis : rappel « il y a 8 jours » avec bouton d’export", ((await p.text("#rappel-sauvegarde")) || "").includes("il y a 8 jours") && (await p.ev(`!!document.querySelector('#rappel-sauvegarde [data-s="exporter"]')`)));
  // import : ajouter
  await p.ev(importer(fichier, "pl-screen-sauvegarde.json")); await sleep(400);
  T.ok("import : bilan du fichier (1 classe, 1 screen, 1 modèle, 1 image)", ((await p.text("#import-sauvegarde")) || "").includes("1 classe, 1 screen, 1 modèle, 1 image"));
  T.ok("import : focus sur « Ajouter à mes données »", (await p.ev(`document.activeElement.dataset.s`)) === "ajouter");
  await p.click('[data-s="ajouter"]'); await sleep(700);
  let cl = await p.ev(classes);
  T.ok("ajouter : 2 classes, la seconde « 9e D (importée) »", cl.length === 2 && cl[1].nom === "9e D (importée)", JSON.stringify(cl.map((c) => c.nom)));
  T.ok("ajouter : nouveaux identifiants (classe, screen, étape)", cl[0].id !== cl[1].id && cl[0].screens[0].id !== cl[1].screens[0].id && cl[0].screens[0].etapes[0].id !== cl[1].screens[0].etapes[0].id);
  T.ok("ajouter : le fond image suit, l’image n’est pas dupliquée", cl[1].screens[0].etapes[0].fond === "img:" + idImage && (await p.ev(nbImages)) === 1);
  T.ok("ajouter : 2 modèles, accueil à jour", (await p.ev(`${D}.charger().modeles.length`)) === 2 && ((await p.text("#liste")) || "").includes("9e D (importée)"));
  // import : remplacer (deux clics), puis revenir
  await p.ev(importer(fichier)); await sleep(400);
  await p.click('[data-s="remplacer"]'); await sleep(100);
  T.ok("remplacer : demande confirmation, rien n’est encore changé", ((await p.text("#import-sauvegarde")) || "").includes("Confirmer") && (await p.ev(`${classes}.length`)) === 2);
  await p.click('[data-s="remplacer"]'); await sleep(700);
  cl = await p.ev(classes);
  T.ok("remplacer : seulement la classe du fichier, mêmes identifiants", cl.length === 1 && cl[0].id === o.donnees.classes[0].id && (await p.ev(`${D}.charger().modeles.length`)) === 1);
  T.ok("remplacer : données d’avant mises de côté, bouton « Revenir »", (await p.ev(`!!localStorage.getItem("pl-screen-data-v1-avant-import")`)) && (await p.ev(`!!document.querySelector('[data-s="revenir"]')`)));
  await p.click('[data-s="revenir"]'); await sleep(100); await p.click('[data-s="revenir"]'); await sleep(500);
  T.ok("revenir (deux clics) : 2 classes retrouvées, copie oubliée", (await p.ev(`${classes}.length`)) === 2 && !(await p.ev(`localStorage.getItem("pl-screen-data-v1-avant-import")`)));
  // annuler
  await p.ev(importer(fichier)); await sleep(400);
  await p.click('[data-s="annuler"]'); await sleep(100);
  T.ok("annuler : rien d’importé", (await p.ev(`${classes}.length`)) === 2 && (await p.text("#import-sauvegarde")) === "");
  // mauvais fichiers
  await p.ev(importer("bonjour", "notes.txt", "text/plain")); await sleep(400);
  T.ok("fichier illisible : message", ((await p.ev(statut)) || "").includes("illisible"));
  await p.ev(importer(JSON.stringify({ classes: [] }), "autre.json")); await sleep(400);
  T.ok("JSON d’un autre outil : « pas une sauvegarde de PL-screen’ »", ((await p.ev(statut)) || "").includes("pas une sauvegarde"));
  const futur = JSON.stringify(Object.assign({}, o, { format: 99, donnees: Object.assign({}, o.donnees, { version: 99 }) }));
  await p.ev(importer(futur, "futur.json")); await sleep(400);
  T.ok("version plus récente : refusée avec message", ((await p.ev(statut)) || "").includes("version plus récente") && (await p.ev(`${classes}.length`)) === 2);
  T.ok("clés localStorage : seulement pl-screen-…", await p.ev(`Object.keys(localStorage).every(k=>k.startsWith("pl-screen-"))`));
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
  // rendu
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?r#", { w, h, scheme, wait: 900 });
    await p.ev(`localStorage.setItem("pl-screen-derniere-sauvegarde",String(Date.now()-20*864e5))`);
    await p.goto(U + "?r2", { w, h, scheme, wait: 900 });
    await p.ev(importer(fichier)); await sleep(400);
    T.ok(`${w} px ${scheme} : pas de défilement horizontal`, !(await p.ev("document.documentElement.scrollWidth>innerWidth")));
    if (CAPT) await p.shot(`${CAPT}/sauvegarde-${w}-${scheme}.png`, { full: true });
  }
  const r = await p.ev(`[...document.querySelectorAll("#sauvegarde button, #sauvegarde label.file, #rappel-sauvegarde button")].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim().slice(0,20),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<44)`);
  T.ok("cibles ≥ 44 px", r.length === 0, JSON.stringify(r));
});
// profil vierge : la sauvegarde restaure classes, modèles et images
await withChrome(async (p) => {
  await p.goto(U, { wait: 1000 });
  T.ok("profil vierge : pas de rappel (rien à sauvegarder)", await p.ev(`document.getElementById("rappel-sauvegarde").hidden`));
  // une classe toute neuve, sans élèves : pas encore de rappel (critique 2026-12-04)
  await p.ev(`(()=>{const D=${D};const d=D.charger();d.classes.push(D.nouvelleClasse("Nouvelle classe"));D.enregistrer(d)})()`);
  await p.goto(U + "?neuve", { wait: 900 });
  T.ok("classe neuve sans élèves : pas de rappel", await p.ev(`document.getElementById("rappel-sauvegarde").hidden`));
  await p.ev(`localStorage.removeItem("pl-screen-data-v1")`); await p.goto(U + "?vierge", { wait: 900 });
  await p.ev(importer(fichier)); await sleep(400);
  await p.click('[data-s="ajouter"]'); await sleep(900);
  const cl = await p.ev(classes);
  T.ok("profil vierge : classe et élèves restaurés", cl.length === 1 && cl[0].nom === "9e D" && cl[0].eleves.join() === ELEVES.join());
  T.ok("profil vierge : image restaurée dans la bibliothèque", (await p.ev(nbImages)) === 1 && ((await p.ev(statut)) || "").includes("1 image ajoutée"));
  await p.goto(U + "?v#reglages/" + cl[0].screens[0].id, { wait: 1200 });
  T.ok("profil vierge : le fond image s’affiche dans les réglages", (await p.ev(`document.getElementById("fond").dataset.fond`)) === "image");
  T.ok("profil vierge : 0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
// file:// : export et import marchent aussi
await withChrome(async (p) => {
  await p.send("Page.navigate", { url: "file://" + process.cwd() + "/index.html" }); await sleep(1200);
  await p.ev(importer(fichier)); await sleep(400);
  await p.click('[data-s="ajouter"]'); await sleep(900);
  await p.ev(capter); await p.click('#sauvegarde [data-s="exporter"]'); await sleep(800);
  const dl = await p.ev(`window.__dl`);
  T.ok("file:// : import puis export, 0 erreur", (await p.ev(`${classes}.length`)) === 1 && dl && dl.texte.includes('"application":"PL-screen"') && p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
