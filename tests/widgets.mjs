// Tests des widgets (phase 5). Chrome sans fenêtre, profil jetable, données fictives (prénoms inventés).
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/widgets.mjs [dossier-captures]
// Aucune requête vers YouTube : le chargement du lecteur est intercepté (la source de l'iframe est lue, pas chargée).
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 5 : widgets");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const ELEVES = ["Alba", "Bilal", "Chloé", "Dario", "Emma", "Fatou", "Gaspard", "Hana", "Ilyes"];
const VID = "abcDEF12345";
/* aucun widget ne déborde (texte coupé) dans une grille donnée */
const debord = (g) => `[...document.querySelectorAll("${g} .w")].filter(e=>e.dataset.type!=="autocollant"&&(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)).map(e=>e.dataset.type)`;
const W1 = (t) => `document.querySelector('#grille .w[data-type="${t}"]')`;
const P1 = (t) => `document.querySelector('#grille-p .w[data-type="${t}"]')`;
// Chrome sans fenêtre n'envoie pas focusin pour un focus() programmatique : on l'envoie nous-mêmes
const choisir = (t) => `(()=>{const e=${W1(t)};e.focus();e.dispatchEvent(new FocusEvent("focusin",{bubbles:true}));return !!e})()`;
const saisir = (sel, v) => `(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));return true})()`;
const cocher = (sel, v) => `(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.checked=${v};e.dispatchEvent(new Event("change",{bubbles:true}));return true})()`;
const widgetDonnee = (t) => `(()=>{const s=${D}.charger().classes[0].screens[0];return [...s.gardes,...s.etapes.flatMap(e=>e.widgets)].find(w=>w.type==="${t}")})()`;

let sid = "";
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  sid = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e B");c.eleves=${JSON.stringify(ELEVES)};
    const W=(type,x,y,w,h,r)=>({type,x,y,w,h,reglages:r||{}});
    const s=D.copieScreen({titre:"Tous les widgets",minute:false,gardes:[W("video",8,6,4,2,{url:"https://youtu.be/${VID}",titre:"Le cycle de l’eau"})],etapes:[
      {nom:"Un",duree:600,style:"opaque",widgets:[W("consigne",0,0,4,3,{titre:"Consigne",lignes:["Lis.","Écris."]}),W("minuteur",4,0,3,3,{minutes:1}),
        W("horloge",7,0,2,2,{format:"les-deux"}),W("mode",9,0,3,2,{texte:"En groupe"}),W("feu",7,2,3,2),W("groupes",0,3,5,3,{taille:2}),
        W("tirage",5,3,2,3),W("autocollant",10,2,2,2,{image:"s01"})]},
      {nom:"Deux",duree:600,fond:"profond",style:"verre",widgets:[W("planche",0,0,6,5,{titre:"Brouillon"}),W("consigne",6,0,6,3,{titre:"À deux",lignes:["Dessine le schéma."]})]}]});
    c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);

  /* ----- réglages ----- */
  await p.goto(U + "?r#reglages/" + sid, { wait: 900 });
  T.ok("les 8 widgets de l’étape 1 sont affichés", (await p.ev(`document.querySelectorAll("#grille .w").length`)) === 9);
  T.ok("plus de note « phase 5 » dans le panneau", !((await p.text("#panneau")) || "").includes("phase 5"));
  await p.ev(choisir("consigne")); await sleep(100);
  T.ok("consigne : panneau Contenu avec titre et étapes", (await p.ev(`!!document.getElementById("p-titre") && !!document.getElementById("p-lignes")`)));
  await p.ev(saisir("#p-titre", "Exercice 3")); await p.ev(saisir("#p-lignes", "Lis l’énoncé.\n\nSouligne les mots clés.\nRéponds."));
  await sleep(400);
  T.ok("consigne : titre et 3 étapes (ligne vide ignorée) dans l’aperçu", (await p.ev(`${W1("consigne")}.querySelector(".titre").textContent`)) === "Exercice 3" && (await p.ev(`${W1("consigne")}.querySelectorAll("li").length`)) === 3);
  T.ok("consigne : enregistrée", (await p.ev(`${widgetDonnee("consigne")}.reglages.lignes.length`)) === 3);
  T.ok("consigne : le champ de saisie n’est pas reconstruit pendant la frappe", await p.ev(`(()=>{const e=document.getElementById("p-lignes");e.dataset.m="1";e.dispatchEvent(new Event("input",{bubbles:true}));return document.getElementById("p-lignes").dataset.m==="1"})()`));

  await p.ev(choisir("minuteur")); await sleep(100);
  T.ok("minuteur (pas à pas) : durée propre en minutes, pas de choix de source", (await p.ev(`!!document.getElementById("p-minutes") && !document.getElementById("p-source")`)));
  T.ok("minuteur : anneau par défaut, 1:00", (await p.ev(`!!${W1("minuteur")}.querySelector(".anneau")`)) && (await p.ev(`${W1("minuteur")}.querySelector("[data-temps]").textContent`)) === "1:00");
  await p.ev(saisir("#p-minutes", "12")); await sleep(50);
  await p.ev(saisir("#p-affichage", "chiffres")); await sleep(50);
  T.ok("minuteur : chiffres seuls, 12:00", (await p.ev(`!${W1("minuteur")}.querySelector(".anneau") && ${W1("minuteur")}.querySelector(".big[data-temps]").textContent`)) === "12:00");
  await p.ev(saisir("#p-minutes", "1")); await p.ev(saisir("#p-affichage", "anneau")); await sleep(50);

  await p.ev(choisir("mode")); await sleep(100);
  await p.click('[data-mode="Silence"]'); await sleep(50);
  T.ok("mode : bouton « Silence » → texte et champ mis à jour", (await p.ev(`${W1("mode")}.querySelector(".big").textContent`)) === "Silence" && (await p.ev(`document.getElementById("p-texte").value`)) === "Silence" && (await p.ev(`document.querySelector('[data-mode="Silence"]').getAttribute("aria-pressed")`)) === "true");

  await p.ev(choisir("autocollant")); await sleep(100);
  T.ok("autocollant : 23 images au choix", (await p.ev(`document.querySelectorAll("#panneau [data-image]").length`)) === 23);
  await p.click('[data-image="s03"]'); await sleep(50);
  T.ok("autocollant : s03 choisi, texte alternatif", (await p.ev(`${W1("autocollant")}.querySelector("img").getAttribute("src")`)) === "stickers/s03.png" && (await p.ev(`${W1("autocollant")}.querySelector("img").alt`)) === "On ne lâche rien");

  await p.ev(choisir("horloge")); await sleep(100);
  T.ok("horloge : heure et date", (await p.ev(`!!${W1("horloge")}.querySelector("[data-heure]") && !!${W1("horloge")}.querySelector("[data-date]")`)));

  // groupes : 9 élèves par 2 → 4 groupes (le dernier de 3)
  await p.ev(choisir("groupes")); await sleep(100);
  const tailles = () => p.ev(`[...${W1("groupes")}.querySelectorAll("li")].map(l=>l.textContent.split(",").length)`);
  T.ok("groupes : 9 élèves par 2 → 2, 2, 2, 3", JSON.stringify(await tailles()) === "[2,2,2,3]", JSON.stringify(await tailles()));
  const avant = await p.ev(`${W1("groupes")}.textContent`);
  await p.click('[data-p="tirer-groupes"]'); await sleep(400);
  T.ok("groupes : « Tirer de nouveaux groupes » change les groupes", (await p.ev(`${W1("groupes")}.textContent`)) !== avant);
  T.ok("groupes : aucun prénom dans les réglages enregistrés", !(await p.ev(`(()=>{const r=JSON.stringify(${widgetDonnee("groupes")}.reglages);return ${JSON.stringify(ELEVES)}.some(n=>r.includes(n))})()`)));
  await p.ev(saisir("#p-taille", "3")); await sleep(50);
  T.ok("groupes : par 3 → 3 groupes", JSON.stringify(await tailles()) === "[3,3,3]");
  // absents : menu Élèves
  await p.click("#onglet-eleves"); await sleep(100);
  await p.ev(cocher('[data-present="0"]', false)); await sleep(100);
  T.ok("groupes : un absent → retiré des groupes (3, 3, 2)", JSON.stringify(await tailles()) === "[3,3,2]" && !(await p.ev(`${W1("groupes")}.textContent.includes("Alba")`)));
  T.ok("tirage : « 8 élèves présents » dans l’aperçu", ((await p.ev(`${W1("tirage")}.textContent`)) || "").includes("8 élèves présents"));
  await p.ev(saisir("#e-affichage", "initiales")); await sleep(100);
  T.ok("groupes : initiales au beamer", !(await p.ev(`${W1("groupes")}.textContent.includes("Bilal")`)) && (await p.ev(`${W1("groupes")}.textContent.includes("B.")`)));
  await p.ev(saisir("#e-affichage", "prenoms")); await p.click('[data-o="tous-presents"]'); await sleep(100);

  // vidéo : reconnaissance des liens
  const ids = await p.ev(`[${JSON.stringify([
    "https://www.youtube.com/watch?v=" + VID, "https://www.youtube.com/watch?feature=share&v=" + VID + "&t=30", "https://youtu.be/" + VID + "?si=x",
    "https://www.youtube.com/shorts/" + VID, "https://www.youtube-nocookie.com/embed/" + VID, "https://m.youtube.com/live/" + VID, VID,
  ])}].map(u=>Reglages.idYoutube(u))`);
  T.ok("vidéo : 7 formes de lien reconnues", ids.every((x) => x === VID), JSON.stringify(ids));
  T.ok("vidéo : liens refusés (autre site, identifiant trop court)", (await p.ev(`["https://vimeo.com/123","https://youtu.be/abc","https://example.com/watch?v=${VID}x"].map(u=>Reglages.idYoutube(u)).join("")`)) === "");
  await p.ev(choisir("video")); await sleep(100);
  await p.ev(saisir("#p-url", "https://vimeo.com/1")); await sleep(50);
  T.ok("vidéo : « Lien non reconnu » annoncé dans le panneau", ((await p.text("#p-url-etat")) || "").includes("non reconnu"));
  await p.ev(saisir("#p-url", "https://youtu.be/" + VID)); await sleep(50);
  T.ok("vidéo : « Vidéo reconnue »", (await p.text("#p-url-etat")) === "Vidéo reconnue.");
  T.ok("vidéo : aucune iframe ni requête en réglages", (await p.ev(`document.querySelectorAll("#reglages iframe").length`)) === 0);
  await sleep(400);

  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c#reglages/" + sid, { w, h, scheme, wait: 900 });
    const d = await p.ev(debord("#grille"));
    T.ok(`réglages ${w} px ${scheme} : aucun texte de widget coupé`, d.length === 0, JSON.stringify(d));
    T.ok(`réglages ${w} px ${scheme} : pas de défilement horizontal`, !(await p.ev("document.documentElement.scrollWidth>innerWidth")));
    if (CAPT) await p.shot(`${CAPT}/widgets-reglages-${w}-${scheme}.png`, { full: true });
  }
  await p.goto(U + "?t#reglages/" + sid, { w: 500, h: 900, wait: 700 });
  for (const t of ["consigne", "minuteur", "groupes", "tirage", "video", "autocollant"]) {
    await p.ev(choisir(t)); await sleep(60);
    const r = await p.ev(`[...document.querySelectorAll("#panneau button, #panneau select, #panneau input:not([type=checkbox]), #panneau .chk")].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim().slice(0,20)||e.id,Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<44)`);
    T.ok(`panneau ${t} : cibles ≥ 44 px`, r.length === 0, JSON.stringify(r));
  }

  /* ----- projection ----- */
  await p.goto(U + "?p#projection/" + sid, { w: 1440, h: 900, wait: 900 });
  // le lecteur YouTube n'est jamais chargé pendant les tests : la source est notée, pas suivie
  await p.ev(`Object.defineProperty(HTMLIFrameElement.prototype,"src",{set(v){this.dataset.src=v},get(){return this.dataset.src||""},configurable:true})`);
  const feu = () => p.ev(`${P1("feu")}.querySelector(".etat-feu .on").textContent`);
  T.ok("feu : vert au début, « On peut parler »", (await feu()) === "On peut parler" && (await p.ev(`${P1("feu")}.querySelector(".lampes .vert.on")!==null`)));
  await p.click('#grille-p .w[data-type="feu"]'); await sleep(50);
  T.ok("feu : clic → orange, « Voix basse »", (await feu()) === "Voix basse");
  await p.focus('#grille-p .w[data-type="feu"]'); await p.enter(); await sleep(50);
  T.ok("feu : Entrée → rouge, « Silence », libellé à jour", (await feu()) === "Silence" && ((await p.ev(`${P1("feu")}.getAttribute("aria-label")`)) || "").includes("Silence"));
  await p.space(); await sleep(50);
  T.ok("feu : Espace → vert", (await feu()) === "On peut parler");
  T.ok("feu : rien d’enregistré", JSON.stringify(await p.ev(`${widgetDonnee("feu")}.reglages`)) === "{}" || !(await p.ev(`"etat" in ${widgetDonnee("feu")}.reglages`)));

  const noms = [];
  for (let i = 0; i < 9; i++) { await p.click('#grille-p .w[data-type="tirage"]'); await sleep(30); noms.push(await p.ev(`${P1("tirage")}.querySelector("[data-tire]").textContent`)); }
  T.ok("tirage sans répétition : 9 tirages, 9 élèves différents", new Set(noms).size === 9 && noms.every((n) => ELEVES.includes(n)), JSON.stringify(noms));
  T.ok("tirage : « Tout le monde est passé »", (await p.ev(`${P1("tirage")}.querySelector("[data-reste]").textContent`)) === "Tout le monde est passé");
  await p.click('#grille-p .w[data-type="tirage"]'); await sleep(80);
  T.ok("tirage : 10e tirage → on recommence (annoncé)", ((await p.text("#annonce-p")) || "").includes("on recommence"));
  T.ok("tirage : texte ajusté, rien de coupé", (await p.ev(debord("#grille-p"))).length === 0, JSON.stringify(await p.ev(debord("#grille-p"))));

  const g0 = await p.ev(`${widgetDonnee("groupes")}.reglages.graine`);
  await p.click('#grille-p [data-act="melanger"]'); await sleep(450);
  T.ok("groupes : « Nouveaux groupes » enregistre une nouvelle graine", (await p.ev(`${widgetDonnee("groupes")}.reglages.graine`)) !== g0);

  T.ok("minuteur : 1:00, anneau plein", (await p.ev(`${P1("minuteur")}.querySelector("[data-temps]").textContent`)) === "1:00");
  await p.click('[data-p="lecture"]'); await sleep(1300);
  T.ok("minuteur : tourne (0:59), anneau qui diminue", (await p.ev(`${P1("minuteur")}.querySelector("[data-temps]").textContent`)) === "0:59" && parseFloat(await p.ev(`${P1("minuteur")}.querySelector("[data-anneau]").getAttribute("stroke-dasharray")`)) < 100);
  await p.click('[data-p="lecture"]');
  await p.click('#grille-p [data-act="recommencer"]'); await sleep(300);
  T.ok("minuteur : « Recommencer » → 1:00", (await p.ev(`${P1("minuteur")}.querySelector("[data-temps]").textContent`)) === "1:00");
  await sleep(2700);
  T.ok("pastille cachée : « Recommencer » et « Nouveaux groupes » invisibles, « Lire la vidéo » visible",
    (await p.ev(`getComputedStyle(document.querySelector('#grille-p [data-act="recommencer"]')).opacity`)) === "0" &&
    (await p.ev(`getComputedStyle(document.querySelector('#grille-p [data-act="lire"]')).opacity`)) === "1");
  if (CAPT) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c#projection/" + sid, { w: 1440, h: 900, scheme, wait: 900 }); await sleep(2700);
    await p.shot(`${CAPT}/widgets-projection-1-${scheme}.png`);
  }
  for (const [w, h] of [[1440, 900], [500, 900]]) {
    await p.goto(U + "?d#projection/" + sid, { w, h, wait: 900 });
    T.ok(`projection ${w} px : aucun texte de widget coupé (étape 1)`, (await p.ev(debord("#grille-p"))).length === 0, JSON.stringify(await p.ev(debord("#grille-p"))));
  }

  // étape 2 : planche ; vidéo gardée
  await p.goto(U + "?v#projection/" + sid, { w: 1440, h: 900, wait: 900 });
  await p.ev(`Object.defineProperty(HTMLIFrameElement.prototype,"src",{set(v){this.dataset.src=v},get(){return this.dataset.src||""},configurable:true})`);
  await p.click('#grille-p [data-act="lire"]'); await sleep(100);
  const src = await p.ev(`document.querySelector("#grille-p iframe")?.dataset.src`);
  T.ok("vidéo : iframe youtube-nocookie, rel=0, après le clic seulement", (src || "").startsWith("https://www.youtube-nocookie.com/embed/" + VID + "?") && src.includes("rel=0") && !src.includes("loop"), src);
  T.ok("vidéo : pas de lecture automatique (on appuie sur Lecture dans le lecteur)", !(src || "").includes("autoplay"), src);
  T.ok("vidéo : lien de secours « Ouvrir sur YouTube », nouvel onglet", await p.ev(`(()=>{const a=document.querySelector("#grille-p .act.yt");return !!a&&a.href==="https://www.youtube.com/watch?v=${VID}"&&a.target==="_blank"&&/noopener/.test(a.rel)})()`));
  T.ok("vidéo : iframe avec titre et referrerpolicy", (await p.ev(`(()=>{const f=document.querySelector("#grille-p iframe");return f.title.includes("Le cycle de l’eau")&&f.getAttribute("referrerpolicy")==="strict-origin-when-cross-origin"})()`)));
  await p.ev(`document.querySelector("#grille-p iframe").dataset.marque="1"`);
  await p.right(); await sleep(200);
  T.ok("vidéo gardée : même iframe à l’étape 2 (pas rechargée)", (await p.ev(`document.querySelector("#grille-p iframe")?.dataset.marque`)) === "1");
  const pix = `(()=>{const c=document.querySelector('#grille-p .w[data-type="planche"] canvas');const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()`;
  T.ok("planche : canevas à la taille du widget", (await p.ev(`(()=>{const c=document.querySelector('#grille-p .w[data-type="planche"] canvas');return c.width>100&&c.height>100})()`)));
  const pt = await p.ev(`(()=>{const r=document.querySelector('#grille-p .w[data-type="planche"] canvas').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  await p.mouse(pt.x, pt.y); await p.mouse(pt.x + 20, pt.y + 10); await sleep(50);
  T.ok("planche : on dessine", (await p.ev(pix)) > 0);
  await p.click('#grille-p [data-act="effacer"]'); await sleep(50);
  T.ok("planche : « Effacer » vide la planche", (await p.ev(pix)) === 0);
  T.ok("planche : rien d’enregistré", JSON.stringify(await p.ev(`${widgetDonnee("planche")}.reglages`)) === JSON.stringify({ titre: "Brouillon" }));
  if (CAPT) await p.shot(`${CAPT}/widgets-projection-2.png`);
  // boucle
  await p.ev(`(()=>{const d=${D}.charger();d.classes[0].screens[0].gardes[0].reglages.boucle=true;${D}.enregistrer(d)})()`);
  await p.goto(U + "?b#projection/" + sid, { w: 1440, h: 900, wait: 900 });
  await p.ev(`Object.defineProperty(HTMLIFrameElement.prototype,"src",{set(v){this.dataset.src=v},get(){return this.dataset.src||""},configurable:true})`);
  await p.click('#grille-p [data-act="lire"]'); await sleep(100);
  T.ok("vidéo en boucle : loop=1&playlist=<id>", ((await p.ev(`document.querySelector("#grille-p iframe")?.dataset.src`)) || "").includes("loop=1&playlist=" + VID));
  // hors ligne : message, pas d'iframe
  await p.goto(U + "?o#projection/" + sid, { w: 1440, h: 900, wait: 900 });
  await p.offline(true); await sleep(100);
  await p.click('#grille-p [data-act="lire"]'); await sleep(100);
  T.ok("hors ligne : message, pas de lecteur", (await p.ev(`document.querySelectorAll("#grille-p iframe").length`)) === 0 && ((await p.ev(`document.querySelector('#grille-p [data-msg]').textContent`)) || "").includes("internet"));
  await p.offline(false);
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
// file:// : la vidéo affiche un message au lieu du lecteur
await withChrome(async (p) => {
  await p.send("Page.navigate", { url: "file://" + process.cwd() + "/index.html" }); await sleep(1200);
  const id = await p.ev(`(()=>{const D=${D};const d=D.charger();const c=D.nouvelleClasse("A");const s=D.nouveauScreen("S");
    s.gardes.push(D.nouveauWidget("video",0,0,6,3,{url:"${VID}"}));c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);
  await p.send("Page.navigate", { url: "file://" + process.cwd() + "/index.html?r#projection/" + id }); await sleep(1000);
  await p.click('#grille-p [data-act="lire"]'); await sleep(100);
  T.ok("file:// : vidéo → message « serveur local », pas de lecteur, 0 erreur",
    (await p.ev(`document.querySelectorAll("#grille-p iframe").length`)) === 0 && ((await p.ev(`document.querySelector('#grille-p [data-msg]').textContent`)) || "").includes("serveur local") && p.errors.length === 0, JSON.stringify(p.errors));
});
// débordements : widgets à leur taille minimale, texte trop long signalé, ajustement après redimensionnement
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  const sid = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e D");c.eleves=${JSON.stringify(ELEVES)};
    const s=D.nouveauScreen("Mini");const W=(t,x,y,w,h,r)=>D.nouveauWidget(t,x,y,w,h,r||{});
    s.etapes[0].widgets.push(W("consigne",0,0,1,1,{titre:"Lis la consigne"}),W("mode",2,0,1,1,{texte:"Travail individuel silencieux"}),W("horloge",4,0,1,1,{format:"les-deux"}),
      W("tirage",6,0,1,1),W("minuteur",0,2,1,1,{minutes:120,affichage:"chiffres"}),W("minuteur",2,2,2,2,{minutes:120}),W("feu",4,2,1,1),
      W("video",0,4,1,1,{url:"${VID}",titre:"Un titre de vidéo vraiment très long"}),W("groupes",4,4,1,1,{taille:3}),W("planche",7,4,1,1));
    c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);
  T.ok("tailles minimales appliquées à la lecture (consigne 2 × 1, minuteur 2 × 2, groupes 3 × 2, vidéo 3 × 2)",
    (await p.ev(`(()=>{const w=${D}.charger().classes[0].screens[0].etapes[0].widgets;const t=x=>w.find(v=>v.type===x);return [t("consigne").w,t("consigne").h,t("minuteur").w,t("minuteur").h,t("groupes").w,t("groupes").h,t("video").w,t("video").h].join()})()`)) === "2,1,2,2,3,2,3,2");
  for (const [w, h] of [[1440, 900], [500, 900]]) {
    await p.goto(U + "?m" + w + "#reglages/" + sid, { w, h, wait: 1000 });
    T.ok(`réglages ${w} px : aucun widget minimal ne déborde`, (await p.ev(debord("#grille"))).length === 0, JSON.stringify(await p.ev(debord("#grille"))));
    await p.goto(U + "?n" + w + "#projection/" + sid, { w, h, wait: 1000 });
    await p.ev(`document.querySelector('#grille-p .w[data-type="tirage"]').click()`); await sleep(100);
    T.ok(`projection ${w} px : aucun widget minimal ne déborde`, (await p.ev(debord("#grille-p"))).length === 0, JSON.stringify(await p.ev(debord("#grille-p"))));
    // le bouton du minuteur ne couvre jamais les chiffres : retiré quand le widget est trop petit
    const vis = await p.ev(`[...document.querySelectorAll('#grille-p .w[data-type="minuteur"] [data-act="recommencer"]')].map(b=>b.getClientRects().length>0)`);
    T.ok(`projection ${w} px : bouton « Recommencer » ${w === 500 ? "retiré" : "présent"}`, vis.length === 2 && vis.every(v => v === (w !== 500)), JSON.stringify(vis));
    if (CAPT) await p.shot(`${CAPT}/widgets-minimaux-${w}.png`);
  }
  // texte trop long : mention sur le widget et dans le panneau
  await p.goto(U + "?l#reglages/" + sid, { w: 1440, h: 900, wait: 1000 });
  await p.ev(`(()=>{const d=${D}.charger();const w=d.classes[0].screens[0].etapes[0].widgets[0];w.reglages.lignes=Array(8).fill("Lis attentivement l’énoncé, souligne les mots importants, puis réponds en phrases complètes.");${D}.enregistrer(d)})()`);
  await p.goto(U + "?l2#reglages/" + sid, { w: 1440, h: 900, wait: 1000 });
  T.ok("texte trop long : widget marqué « trop »", await p.ev(`document.querySelector('#grille .w[data-type="consigne"]').classList.contains("trop")`));
  await p.ev(`(()=>{const e=document.querySelector('#grille .w[data-type="consigne"]');e.focus();e.dispatchEvent(new FocusEvent("focusin",{bubbles:true}))})()`); await sleep(150);
  T.ok("texte trop long : avertissement dans le panneau", await p.ev(`(()=>{const e=document.getElementById("p-trop");return !!e&&e.getClientRects().length>0})()`));
  // agrandir au clavier (Maj + flèches) réajuste le texte : l'avertissement disparaît
  for (let i = 0; i < 4; i++) await p.key("ArrowRight", "ArrowRight", 39, 8);
  for (let i = 0; i < 4; i++) await p.key("ArrowDown", "ArrowDown", 40, 8);
  await sleep(200);
  T.ok("agrandi : texte réajusté, plus marqué « trop »", !(await p.ev(`document.querySelector('#grille .w[data-type="consigne"]').classList.contains("trop")`)) && !(await p.ev(`(()=>{const e=document.getElementById("p-trop");return !!e&&e.getClientRects().length>0})()`)));
  T.ok("débordements : 0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
