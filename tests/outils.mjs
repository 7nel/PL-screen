// Tests des outils ajoutés le 2026-12-04 : dés, chronomètre, liste à cocher, sondage, image, points, niveau sonore.
// Chrome sans fenêtre, profil jetable, données fictives. Le micro est remplacé dans la page par un son de synthèse
// (Chrome sans fenêtre ne rend jamais la main sur getUserMedia sous macOS, même avec un faux périphérique).
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/outils.mjs [dossier-captures]
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ outils : dés, chronomètre, liste, sondage, image, points, niveau sonore");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const ENR = 450;
const debord = (g) => `[...document.querySelectorAll("${g} .w")].filter(e=>e.dataset.type!=="image"&&e.dataset.type!=="autocollant"&&(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)).map(e=>e.dataset.type)`;
const W1 = (t) => `document.querySelector('#grille .w[data-type="${t}"]')`;
const P1 = (t) => `document.querySelector('#grille-p .w[data-type="${t}"]')`;
const choisir = (t) => `(()=>{const e=${W1(t)};e.focus();e.dispatchEvent(new FocusEvent("focusin",{bubbles:true}));return !!e})()`;
const saisir = (sel, v) => `(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));return true})()`;
const NB = "\u202f";
/* faux micro : un oscillateur (assez fort pour sortir de la zone « calme »), ou un refus */
const fauxMicro = `navigator.mediaDevices.getUserMedia=()=>{const ac=new AudioContext();const o=ac.createOscillator();const d=ac.createMediaStreamDestination();o.connect(d);o.start();window.__faux=d.stream;return Promise.resolve(d.stream)};true`;
const refusMicro = `navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException("non","NotAllowedError"));true`;
const widgetDonnee = (t) => `(()=>{const s=${D}.charger().classes[0].screens[0];return [...s.gardes,...s.etapes.flatMap(e=>e.widgets)].find(w=>w.type==="${t}")})()`;

let sid = "";
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  T.ok("les 7 types sont connus du format", await p.ev(`["des","chrono","liste","sondage","image","score","son"].every(t=>${D}.TYPES.includes(t)&&${D}.MINI[t])`));
  sid = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("10e C");
    const W=(type,x,y,w,h,r)=>({type,x,y,w,h,reglages:r||{}});
    const s=D.copieScreen({titre:"Outils",minute:false,gardes:[W("chrono",9,0,3,2)],etapes:[
      {nom:"Un",duree:600,style:"opaque",widgets:[W("des",0,0,3,3,{nombre:2}),W("liste",3,0,3,4,{titre:"À faire",lignes:["Sortir le cahier","Lire","Écrire"]}),
        W("sondage",6,2,6,4,{genre:"meteo",question:"Comment je me sens ?"}),W("score",0,5,6,3,{equipes:["Rouges","Bleus","Verts"]}),
        W("image",6,6,3,2,{image:"photo:lac",description:"Un lac"}),W("son",9,6,3,2)]},
      {nom:"Deux",duree:600,fond:"profond",style:"verre",widgets:[W("sondage",0,0,6,4,{genre:"choix",nombre:3,choix:["Vrai","Faux",""]})]}]});
    c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);

  /* ----- réglages ----- */
  await p.goto(U + "?r#reglages/" + sid, { wait: 900 });
  T.ok("menu Widgets : les 7 outils peuvent être ajoutés", await p.ev(`["des","chrono","liste","sondage","image","score","son"].every(t=>!!document.querySelector('[data-ajouter="'+t+'"]'))`));
  T.ok("réglages : 7 widgets affichés (6 + chrono gardé)", (await p.ev(`document.querySelectorAll("#grille .w").length`)) === 7);
  T.ok("dés : 2 faces vides dans l’aperçu", (await p.ev(`${W1("des")}.querySelectorAll(".de").length`)) === 2);
  await p.ev(choisir("des")); await sleep(100);
  await p.ev(saisir("#p-nbdes", "3")); await sleep(ENR);
  T.ok("dés : 3 dés réglés et enregistrés", (await p.ev(`${W1("des")}.querySelectorAll(".de").length`)) === 3 && (await p.ev(`${widgetDonnee("des")}.reglages.nombre`)) === 3);
  await p.ev(choisir("liste")); await sleep(100);
  await p.ev(saisir("#p-lignes", "Un\n\nDeux\nTrois\nQuatre")); await sleep(ENR);
  T.ok("liste : 4 tâches (ligne vide ignorée), enregistrées", (await p.ev(`${W1("liste")}.querySelectorAll(".liste-c li").length`)) === 4 && (await p.ev(`${widgetDonnee("liste")}.reglages.lignes.length`)) === 4);
  T.ok("liste : pas de bouton dans l’aperçu des réglages", (await p.ev(`${W1("liste")}.querySelectorAll("button").length`)) === 0);
  await p.ev(choisir("sondage")); await sleep(100);
  T.ok("sondage météo : 4 réponses, pas de champs de choix", (await p.ev(`${W1("sondage")}.querySelectorAll(".votes>div").length`)) === 4 && !(await p.ev(`!!document.getElementById("p-choix0")`)));
  await p.ev(saisir("#p-genre", "choix")); await sleep(100);
  T.ok("sondage : passer à « choix » montre nombre et textes", await p.ev(`!!document.getElementById("p-nbchoix") && !!document.getElementById("p-choix3")`));
  await p.ev(saisir("#p-nbchoix", "2")); await sleep(100);
  await p.ev(saisir("#p-choix0", "Oui")); await sleep(ENR);
  T.ok("sondage : 2 choix A et B, texte « Oui » enregistré", (await p.ev(`${W1("sondage")}.querySelectorAll(".votes>div").length`)) === 2 && (await p.ev(`${widgetDonnee("sondage")}.reglages.choix[0]`)) === "Oui");
  await p.ev(saisir("#p-genre", "meteo")); await sleep(ENR);
  await p.ev(choisir("image")); await sleep(100);
  T.ok("image : 3 photos proposées, lac choisi", (await p.ev(`document.querySelectorAll("#panneau [data-imgw]").length`)) === 3 && (await p.ev(`document.querySelector('[data-imgw="photo:lac"]').getAttribute("aria-pressed")`)) === "true");
  await p.click('[data-imgw="photo:route"]'); await sleep(ENR);
  T.ok("image : route choisie, texte alternatif gardé", (await p.ev(`${W1("image")}.querySelector("img").getAttribute("src")`)) === "fonds/route.jpg" && (await p.ev(`${W1("image")}.querySelector("img").alt`)) === "Un lac" && (await p.ev(`${widgetDonnee("image")}.reglages.image`)) === "photo:route");
  await p.ev(saisir("#p-cadrage", "cover")); await sleep(50);
  T.ok("image : cadrage « remplir »", (await p.ev(`${W1("image")}.querySelector("img").dataset.cadrage`)) === "cover");
  await p.ev(choisir("score")); await sleep(100);
  await p.ev(saisir("#p-equipes", "Rouges\nBleus")); await sleep(ENR);
  T.ok("points : 2 équipes, enregistrées", (await p.ev(`${W1("score")}.querySelectorAll(".eq").length`)) === 2 && (await p.ev(`${widgetDonnee("score")}.reglages.equipes.length`)) === 2);
  await p.ev(choisir("son")); await sleep(100);
  await p.ev(saisir("#p-sensibilite", "haute")); await sleep(ENR);
  T.ok("niveau sonore : sensibilité enregistrée, note de confidentialité", (await p.ev(`${widgetDonnee("son")}.reglages.sensibilite`)) === "haute" && /rien n’est enregistré ni envoyé/.test(await p.text("#panneau")));
  // ajout d'un outil depuis le menu
  await p.click('[data-ajouter="chrono"]'); await sleep(ENR);
  T.ok("ajout d’un chronomètre depuis le menu", (await p.ev(`document.querySelectorAll('#grille .w[data-type="chrono"]').length`)) === 2);
  await p.click('[data-p="retirer"]'); await sleep(50); await p.click('[data-p="retirer"]'); await sleep(ENR);
  T.ok("le chronomètre ajouté est retiré (deux clics)", (await p.ev(`document.querySelectorAll('#grille .w[data-type="chrono"]').length`)) === 1);
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?r" + w + scheme + "#reglages/" + sid, { w, h, scheme, wait: 900 });
    T.ok(`réglages ${w} px ${scheme} : aucun débordement, pas de défilement horizontal`, (await p.ev(`${debord("#grille")}.length`)) === 0 && (await p.ev(`document.documentElement.scrollWidth<=innerWidth`)), JSON.stringify(await p.ev(debord("#grille"))));
    if (CAPT) await p.shot(`${CAPT}/outils-reglages-${w}-${scheme}.png`, { full: true });
  }

  /* ----- projection ----- */
  await p.goto(U + "?p#projection/" + sid, { wait: 1000 });
  T.ok("projection : dés et chronomètre sont des boutons", (await p.ev(`${P1("des")}.getAttribute("role")`)) === "button" && (await p.ev(`${P1("chrono")}.getAttribute("role")`)) === "button");
  await p.click('#grille-p .w[data-type="des"]'); await sleep(350);
  const des = await p.ev(`(()=>{const e=${P1("des")};return {n:e.querySelectorAll(".de").length,pts:[...e.querySelectorAll(".de")].map(d=>d.querySelectorAll("circle").length),t:e.querySelector("[data-total]").textContent}})()`);
  const somme = des.pts.reduce((a, b) => a + b, 0);
  T.ok("dés : 3 dés lancés, points dessinés = total écrit", des.n === 3 && des.pts.every((x) => x >= 1 && x <= 6) && des.t === des.pts.join(" + ") + " = " + somme, JSON.stringify(des));
  T.ok("dés : le résultat est annoncé", /Dés/.test(await p.text("#annonce-p")));
  await p.click('#grille-p .w[data-type="chrono"]'); await sleep(1300);
  const ch = await p.ev(`${P1("chrono")}.querySelector("[data-chrono]").textContent`);
  T.ok("chronomètre : démarré par un clic, compte (0:01)", ch === "0:01" && (await p.ev(`${P1("chrono")}.classList.contains("marche")`)), ch);
  await p.click('#grille-p .w[data-type="chrono"]'); await sleep(600);
  const ch2 = await p.ev(`${P1("chrono")}.querySelector("[data-chrono]").textContent`);
  await sleep(1100);
  T.ok("chronomètre : arrêté, ne bouge plus", ch2 === (await p.ev(`${P1("chrono")}.querySelector("[data-chrono]").textContent`)) && /Arrêté/.test(await p.ev(`${P1("chrono")}.textContent`)));
  await p.click('#grille-p .w[data-type="chrono"] [data-act="chrono-zero"]'); await sleep(100);
  T.ok("chronomètre : remis à zéro", (await p.ev(`${P1("chrono")}.querySelector("[data-chrono]").textContent`)) === "0:00");
  await p.click('#grille-p .w[data-type="chrono"]'); await sleep(100);   // relancé : doit continuer à l'étape suivante (gardé)
  await p.click('#grille-p .w[data-type="liste"] [data-i="1"]'); await sleep(50);
  T.ok("liste : tâche 2 cochée (aria-pressed, coche, barrée)", (await p.ev(`${P1("liste")}.querySelector('[data-i="1"]').getAttribute("aria-pressed")`)) === "true" &&
    (await p.ev(`getComputedStyle(${P1("liste")}.querySelector('[data-i="1"] .txt')).textDecorationLine`)) === "line-through");
  T.ok("liste : coche non enregistrée", JSON.stringify(await p.ev(`${widgetDonnee("liste")}.reglages`)).indexOf("coch") < 0);
  for (let i = 0; i < 3; i++) await p.click('#grille-p .w[data-type="sondage"] [data-i="0"]');
  await p.click('#grille-p .w[data-type="sondage"] [data-i="2"]');
  await p.ev(`${P1("sondage")}.querySelector('[data-i="0"]').dispatchEvent(new MouseEvent("click",{bubbles:true,shiftKey:true}))`);
  await sleep(50);
  const so = await p.ev(`(()=>{const e=${P1("sondage")};return {n:[...e.querySelectorAll("[data-nb]")].map(x=>x.textContent),t:e.querySelector("[data-total-votes]").textContent,b:e.querySelector('[data-barre="0"]').style.transform,l:e.querySelector('[data-i="0"]').getAttribute("aria-label")}})()`);
  T.ok("sondage : 3 clics − 1 (Maj) sur Soleil, 1 sur Pluie", so.n.join() === "2,0,1,0" && so.t === "3 réponses" && so.b === "scaleX(1)" && so.l === "Soleil" + NB + ": 2 mains levées", JSON.stringify(so));
  await p.ev(`${P1("sondage")}.querySelector('[data-i="2"]').dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true}))`);
  T.ok("sondage : clic droit retire une main", (await p.ev(`${P1("sondage")}.querySelector('[data-nb="2"]').textContent`)) === "0");
  for (let i = 0; i < 3; i++) await p.click('#grille-p .w[data-type="score"] [data-i="1"][data-d="1"]');
  await p.click('#grille-p .w[data-type="score"] [data-i="1"][data-d="-1"]');
  await p.click('#grille-p .w[data-type="score"] [data-i="0"][data-d="-1"]');
  T.ok("points : Bleus 2, Rouges reste à 0 (pas de négatif)", (await p.ev(`[...${P1("score")}.querySelectorAll("[data-pts]")].map(x=>x.textContent).join()`)) === "0,2");
  T.ok("points : boutons + et − toujours visibles (pas cachés avec la pastille)", await p.ev(`(()=>{document.getElementById("projection").classList.add("repos");const b=${P1("score")}.querySelector(".pt");const v=getComputedStyle(b).opacity==="1"&&getComputedStyle(b).pointerEvents!=="none";document.getElementById("projection").classList.remove("repos");return v})()`));
  T.ok("image : affichée avec son texte alternatif", (await p.ev(`${P1("image")}.querySelector("img").alt`)) === "Un lac" && (await p.ev(`${P1("image")}.querySelector("img").complete && ${P1("image")}.querySelector("img").naturalWidth>0`)));
  // micro : refus, puis faux micro
  await p.ev(refusMicro);
  await p.click('#grille-p .w[data-type="son"] [data-act="micro"]'); await sleep(200);
  T.ok("niveau sonore : refus du navigateur → message, micro coupé", /Micro refusé/.test(await p.ev(`${P1("son")}.querySelector("[data-msg]").textContent`)) && !(await p.ev(`${P1("son")}.classList.contains("ecoute")`)));
  await p.ev(fauxMicro);
  await p.click('#grille-p .w[data-type="son"] [data-act="micro"]'); await sleep(1500);
  const so2 = await p.ev(`(()=>{const e=${P1("son")};return {ec:e.classList.contains("ecoute"),b:e.querySelector('[data-act="micro"]').textContent,z:e.dataset.zone||"",t:e.querySelector("[data-etat-son]").textContent,j:e.querySelector("[data-niveau]").style.transform}})()`);
  T.ok("niveau sonore : micro activé (faux micro de Chrome), jauge et zone affichées", so2.ec && so2.b === "Couper le micro" && ["calme", "monte", "fort"].includes(so2.z) && /^scaleX/.test(so2.j), JSON.stringify(so2));
  T.ok("niveau sonore : bouton du micro jamais caché avec la pastille", await p.ev(`(()=>{document.getElementById("projection").classList.add("repos");const b=${P1("son")}.querySelector('[data-act="micro"]');const v=getComputedStyle(b).opacity==="1";document.getElementById("projection").classList.remove("repos");return v})()`));
  if (CAPT) for (const scheme of ["light", "dark"]) {
    await p.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] }); await sleep(300);
    await p.shot(`${CAPT}/outils-projection-1-${scheme}.png`);
  }
  T.ok("projection 1440 : aucun débordement", (await p.ev(`${debord("#grille-p")}.length`)) === 0, JSON.stringify(await p.ev(debord("#grille-p"))));
  // étape suivante : micro coupé (widget d'étape), chronomètre gardé continue
  const avant = await p.ev(`${P1("chrono")}.querySelector("[data-chrono]").textContent`);
  await p.right(); await sleep(1300);
  T.ok("étape 2 : le widget son a disparu, micro coupé (piste arrêtée)", (await p.ev(`!${P1("son")}`)) && (await p.ev(`window.__faux.getTracks()[0].readyState`)) === "ended");
  T.ok("étape 2 : le chronomètre gardé continue (même élément)", (await p.ev(`${P1("chrono")}.classList.contains("marche")`)) && (await p.ev(`${P1("chrono")}.querySelector("[data-chrono]").textContent`)) !== avant);
  T.ok("étape 2 : sondage à choix, 3 réponses A B C, C sans texte", (await p.ev(`[...${P1("sondage")}.querySelectorAll(".lettre")].map(x=>x.textContent).join()`)) === "A,B,C" &&
    (await p.ev(`${P1("sondage")}.querySelector('[data-i="2"]').getAttribute("aria-label")`)) === "Choix C" + NB + ": 0 main levée");
  if (CAPT) await p.shot(`${CAPT}/outils-projection-2.png`);
  // retour à l'étape 1 : dés et points retrouvés (non enregistrés, gardés le temps de la projection)
  await p.key("ArrowLeft", "ArrowLeft", 37); await sleep(300);
  T.ok("retour à l’étape 1 : dés et points retrouvés", (await p.ev(`[...${P1("score")}.querySelectorAll("[data-pts]")].map(x=>x.textContent).join()`)) === "0,2" && (await p.ev(`${P1("des")}.querySelectorAll(".de circle").length`)) > 0);
  // fermeture : le micro réouvert est coupé
  await p.click('#grille-p .w[data-type="son"] [data-act="micro"]'); await sleep(1200);
  T.ok("micro réouvert", await p.ev(`${P1("son")}.classList.contains("ecoute")`));
  await p.esc(); await sleep(400);
  T.ok("sortie de la projection : micro coupé (piste arrêtée)", (await p.ev(`document.querySelectorAll("#grille-p .w").length`)) === 0 && (await p.ev(`window.__faux.getTracks()[0].readyState`)) === "ended");
  // 500 px
  await p.goto(U + "?p500#projection/" + sid, { w: 500, h: 900, wait: 1000 });
  T.ok("projection 500 px : pas de défilement horizontal", await p.ev(`document.documentElement.scrollWidth<=innerWidth`));
  if (CAPT) await p.shot(`${CAPT}/outils-projection-500.png`);
  // réduction des animations : aucune animation sur les dés
  await p.goto(U + "?pm#projection/" + sid, { motion: "reduce", wait: 1000 });
  await p.click('#grille-p .w[data-type="des"]'); await sleep(50);
  T.ok("mouvement réduit : les dés ne tournent pas", (await p.ev(`getComputedStyle(${P1("des")}.querySelector(".de")).animationName`)) === "none");
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
/* ----- modèles Examen et Compétences sociales : chaque étape projetée sans débordement ni chevauchement ----- */
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  const ids = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("Appui");c.eleves=["Ana","Ben","Céline","Driss"];
    const out={};for(const id of ["examen","competences"]){const m=MODELES_FOURNIS.find(x=>x.id===id);const s=D.copieScreen(m.screen);c.screens.push(s);out[id]={s:s.id,n:s.etapes.length}}
    d.classes.push(c);D.enregistrer(d);return out})()`);
  T.ok("modèles Examen (4 étapes) et Compétences sociales (5 étapes) fournis", ids.examen && ids.examen.n === 4 && ids.competences && ids.competences.n === 5, JSON.stringify(ids));
  const chev = await p.ev(`(()=>{const r=[];for(const id of ["examen","competences"]){const m=MODELES_FOURNIS.find(x=>x.id===id).screen;
    m.etapes.forEach((e,k)=>{const l=e.widgets.concat(m.gardes);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];
      if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)r.push(id+" "+k+" "+a.type+"/"+b.type)}
      l.forEach(w=>{const mi=${D}.MINI[w.type];if(w.w<mi[0]||w.h<mi[1]||w.x+w.w>12||w.y+w.h>8)r.push(id+" "+k+" taille "+w.type)})})}return r})()`);
  T.ok("modèles : aucun chevauchement, tailles minimales et grille respectées", chev.length === 0, JSON.stringify(chev));
  for (const id of ["examen", "competences"]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?m" + id + scheme + "#projection/" + ids[id].s, { scheme, wait: 1000 });
    const trop = [];
    for (let k = 0; k < ids[id].n; k++) {
      if (k) { await p.right(); await sleep(350); }
      const d = await p.ev(debord("#grille-p")); if (d.length) trop.push(k + ":" + d.join("/"));
      if (CAPT && scheme === "light") await p.shot(`${CAPT}/modele-${id}-${k + 1}.png`);
    }
    T.ok(`modèle ${id} ${scheme} : toutes les étapes sans débordement`, trop.length === 0, JSON.stringify(trop));
  }
  T.ok("modèles : 0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
