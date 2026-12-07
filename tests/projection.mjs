// Tests de la projection (phase 4). Chrome sans fenêtre, profil jetable, données fictives.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/projection.mjs [dossier-captures]
// Les étapes durent 2 secondes pour tester le passage automatique (l'interface impose au moins 1 minute).
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 4 : projection");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const etapeP = `(document.getElementById("scene-p").getAttribute("aria-label")||"").match(/Étape (\\d+) sur/)?.[1]`;
const off = `document.getElementById("pastille").classList.contains("off")`;
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e A");
    const W=(type,x,y,w,h,r)=>({type,x,y,w,h,reglages:r||{}});
    const s=D.copieScreen({titre:"Minuté",minute:true,gardes:[W("horloge",9,0,3,2),W("minuteur",0,6,4,2,{source:"propre",minutes:1})],etapes:[
      {nom:"Un",duree:2,widgets:[W("consigne",0,0,6,4,{titre:"Étape un"}),W("minuteur",6,2,5,3,{source:"etape"})]},
      {nom:"Deux",duree:2,widgets:[W("consigne",0,0,6,4,{titre:"Étape deux"})]},
      {nom:"Trois",duree:2,fond:"profond",style:"verre",widgets:[W("mode",0,0,4,2,{texte:"Silence"})]}]});
    const s2=D.copieScreen({titre:"Pas à pas",minute:false,gardes:[],etapes:[{nom:"Seule",duree:600,widgets:[W("minuteur",0,0,5,3,{minutes:1})]}]});
    const s3=D.copieScreen({titre:"Vide",minute:false,gardes:[],etapes:[{nom:"Récréation",duree:600,widgets:[]},{nom:"Après",duree:600,widgets:[W("consigne",0,0,6,4,{titre:"Reprise"})]}]});
    c.screens.push(s,s2,s3);d.classes.push(c);D.enregistrer(d)})()`);
  await p.goto(U + "?p", { wait: 900 });
  const ids = await p.ev(`${D}.charger().classes[0].screens.map(s=>s.id)`);
  // vrai clic souris sur « Projeter ». Chrome sans fenêtre refuse tout plein écran (« not granted ») :
  // on vérifie donc que la demande part pendant le clic, avec une activation utilisateur valide.
  await p.ev(`(()=>{const o=Element.prototype.requestFullscreen;window.__fs=null;Element.prototype.requestFullscreen=function(){window.__fs={id:this.id,actif:navigator.userActivation.isActive};return o.call(this)}})()`);
  const b = await p.ev(`(()=>{const r=document.querySelector('button[data-a="projeter"][data-id="${ids[0]}"]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  await p.mouse(b.x, b.y); await sleep(500);
  T.ok("Projeter : vue projection, adresse #projection/…", (await p.ev(`!document.getElementById("projection").hidden && location.hash==="#projection/${ids[0]}"`)));
  const fs = await p.ev(`window.__fs`);
  T.ok("plein écran demandé pendant le clic, sur #projection", fs && fs.id === "projection" && fs.actif === true, JSON.stringify(fs));
  T.ok("en-tête et pied de page masqués", await p.ev(`getComputedStyle(document.querySelector("header")).display==="none" && getComputedStyle(document.querySelector("footer")).display==="none"`));
  T.ok("étape 1, minuteur d’étape à 0:02, pastille visible", (await p.ev(etapeP)) === "1" && (await p.ev(`[...document.querySelectorAll('#grille-p .w.minuteur')].find(e=>e.textContent.includes("durée de l’étape")).querySelector("[data-temps]").textContent`)) === "0:02" && !(await p.ev(off)));
  T.ok("lecture : « Lancer le déroulé »", (await p.ev(`document.querySelector('[data-p="lecture"]').getAttribute("aria-label")`)) === "Lancer le déroulé");
  // repère du déroulé (critique 2026-12-04) : un segment par étape, étape en cours marquée ; position écrite dans la pastille
  T.ok("repère : 3 segments, le 1er en cours, visible", (await p.ev(`(()=>{const r=document.getElementById("repere");return !r.hidden && r.children.length===3 && r.children[0].classList.contains("cur")})()`)));
  T.ok("repère : coin bas gauche occupé (minuteur gardé) → placé au centre", (await p.ev(`document.getElementById("repere").dataset.place`)) === "c");
  T.ok("pastille : « 1/3 · Un »", (await p.text("#pos-etape")) === "1/3 · Un", await p.text("#pos-etape"));
  // minuté ouvert en pause (critique 2026-12-07, 3e passage) : la pastille reste visible tant qu'on n'a pas lancé
  await sleep(2900);
  T.ok("minuté pas encore lancé : pastille toujours visible, lecture proposée", !(await p.ev(off)) && (await p.ev(`document.querySelector('[data-p="lecture"]').classList.contains("propose")`)));
  await p.ev(`document.getElementById("scene-p").focus()`); await p.key(" ", "Space", 32); await p.key(" ", "Space", 32); await sleep(2900);
  T.ok("une fois lancé, pastille cachée après 2,5 s, curseur caché", (await p.ev(off)) && (await p.ev(`document.getElementById("projection").classList.contains("repos")`)));
  // flèches et télécommande sans montrer la pastille
  const garde = await p.ev(`(()=>{const e=document.querySelector('#grille-p .w.horloge');e.dataset.marque="1";return !!e})()`);
  await p.right(); await sleep(150);
  T.ok("flèche droite : étape 2, pastille toujours cachée", (await p.ev(etapeP)) === "2" && (await p.ev(off)));
  T.ok("repère : étape 1 faite, étape 2 en cours", await p.ev(`(()=>{const c=document.getElementById("repere").children;return c[0].classList.contains("fait") && c[1].classList.contains("cur") && !c[2].classList.contains("fait")})()`));
  T.ok("widget gardé non reconstruit au changement d’étape", garde && (await p.ev(`document.querySelector('#grille-p .w.horloge').dataset.marque==="1"`)));
  T.ok("widgets de l’étape remplacés", (await p.ev(`[...document.querySelectorAll('#grille-p .w.consigne')].map(e=>e.textContent).join()`)).includes("Étape deux"));
  await p.key("PageUp", "PageUp", 33); await sleep(150);
  T.ok("PageUp (télécommande) : étape 1", (await p.ev(etapeP)) === "1" && (await p.ev(off)));
  await p.key("PageDown", "PageDown", 34); await p.key("PageUp", "PageUp", 33); await sleep(100);
  // souris : la pastille revient
  await p.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 300, y: 300 }); await sleep(100);
  T.ok("mouvement de souris : pastille visible", !(await p.ev(off)));
  // minuté : passage automatique, arrêt à la dernière étape
  await p.click('[data-p="lecture"]'); await sleep(1200);
  const t1 = await p.ev(`[...document.querySelectorAll('#grille-p .w.minuteur')].find(e=>e.textContent.includes("durée de l’étape"))?.querySelector("[data-temps]").textContent`);
  T.ok("lancé : le minuteur d’étape descend", t1 === "0:01", t1);
  await sleep(1400);
  T.ok("fin de durée : passage automatique à l’étape 2", (await p.ev(etapeP)) === "2");
  // annonce d'étape pour les élèves (critique 2026-12-07)
  T.ok("bandeau : haut et bas du centre occupés → compact, en haut", (await p.ev(`(()=>{const b=document.getElementById("bandeau");return b.classList.contains("compact") && b.dataset.place})()`)) === "haut");
  T.ok("bandeau : « Étape 2/3 Deux 2 s », visible", (await p.ev(`(()=>{const b=document.getElementById("bandeau");return !b.hidden && b.textContent})()`)) === "Étape 2/3Deux2\u202fs");
  await sleep(2400);
  T.ok("passage automatique à l’étape 3", (await p.ev(etapeP)) === "3");
  T.ok("étape 3 : fond profond, aspect verre", await p.ev(`document.getElementById("fond-p").dataset.fond==="profond" && document.getElementById("scene-p").dataset.style==="verre"`));
  await sleep(2400);
  T.ok("dernière étape : arrêt (lecture « Relancer la dernière étape »), on reste à l’étape 3", (await p.ev(etapeP)) === "3" && (await p.ev(`document.querySelector('[data-p="lecture"]').getAttribute("aria-label")`)) === "Relancer la dernière étape");
  T.ok("fin : repère terminé, pastille « Fin du déroulé » et visible", (await p.ev(`(()=>{const r=document.getElementById("repere");return r.classList.contains("fin") && [...r.querySelectorAll("span")].every(x=>x.classList.contains("fait")) && r.querySelector(".fini")?.textContent==="Fini"})()`)) && (await p.text("#pos-etape")) === "Fin du déroulé" && !(await p.ev(off)));
  T.ok("annonce « Fin du déroulé. »", (await p.text("#annonce-p")) === "Fin du déroulé.");
  T.ok("fin : écran « C’est fini » (pas de bandeau), réglages proposés dans la pastille", (await p.ev(`(()=>{const c=document.getElementById("cloture");return !c.hidden && document.getElementById("bandeau").hidden && c.textContent})()`)) === "C’est fini" && (await p.ev(`(()=>{const r=document.querySelector('[data-p="reglages"]');return r.classList.contains("propose") && r.getAttribute("aria-label")})()`)) === "Retour aux réglages");
  const tg = await p.ev(`[...document.querySelectorAll('#grille-p .w.minuteur')].find(e=>e.textContent.includes("durée propre"))?.querySelector("[data-temps]").textContent`);
  T.ok("minuteur gardé (durée propre 1 min) : a tourné ~6 s et continue d’une étape à l’autre", tg === "0:54" || tg === "0:53" || tg === "0:55", tg);
  // Espace : lecture/pause quand le focus est sur l'écran
  await p.ev(`document.getElementById("scene-p").focus()`);
  await p.key(" ", "Space", 32); await sleep(100);
  T.ok("Espace : relance (Pause proposée), fin et voile effacés", (await p.ev(`document.querySelector('[data-p="lecture"]').getAttribute("aria-label")`)) === "Pause" && !(await p.ev(`document.getElementById("repere").classList.contains("fin")`)) && (await p.ev(`document.getElementById("cloture").hidden`)));
  await p.key(" ", "Space", 32); await sleep(100);
  T.ok("Espace : pause", (await p.ev(`document.querySelector('[data-p="lecture"]').getAttribute("aria-label")`)) !== "Pause");
  // annotation
  await p.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 300, y: 300 });
  await p.click('[data-p="annoter"]'); await sleep(100);
  T.ok("Annoter : bouton pressé, palette de 4 crayons + effacer", (await p.ev(`document.querySelector('[data-p="annoter"]').getAttribute("aria-pressed")`)) === "true" && (await p.ev(`document.querySelectorAll("#palette [data-stylo]").length`)) === 4 && !(await p.ev(`document.getElementById("palette").hidden`)));
  const tr = (type, x, y) => p.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  await tr("mousePressed", 200, 200); await tr("mouseMoved", 400, 260); await tr("mouseMoved", 500, 300); await tr("mouseReleased", 500, 300); await sleep(100);
  const encre = `(()=>{const c=document.getElementById("toile");const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()`;
  T.ok("tracer à la souris dessine sur le calque", (await p.ev(encre)) > 100);
  await sleep(3000);
  T.ok("pendant l’annotation, la pastille reste visible", !(await p.ev(off)));
  await p.key("ArrowLeft", "ArrowLeft", 37); await sleep(150);
  T.ok("changement d’étape : annotations effacées", (await p.ev(encre)) === 0);
  await p.click('[data-p="annoter"]');
  // Échap : quitter le plein écran puis revenir aux réglages
  await p.ev(`document.exitFullscreen && document.fullscreenElement && document.exitFullscreen()`); await sleep(300);
  T.ok("hors plein écran : bouton « Plein écran » proposé", await p.ev(`!document.querySelector('[data-p="plein"]').hidden`));
  await p.esc(); await sleep(300);
  T.ok("Échap hors plein écran : réglages, à l’étape projetée (2)", (await p.ev(`!document.getElementById("reglages").hidden && location.hash==="#reglages/${ids[0]}"`)) && (await p.ev(`document.querySelector('[data-etape="1"]').getAttribute("aria-pressed")`)) === "true");
  // depuis les réglages (critique 2026-12-07) : Projeter part toujours de l’étape 1 ; « Projeter cette étape » part de l’étape réglée
  await p.click('[data-etape="0"]');
  T.ok("étape 1 réglée : pas de « Projeter cette étape »", await p.ev(`getComputedStyle(document.getElementById("projeter-etape")).visibility==="hidden"`));
  await p.click('[data-etape="2"]');
  const pr = await p.ev(`(()=>{const r=document.querySelector('[data-r="projeter"]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  await p.mouse(pr.x, pr.y); await sleep(400);
  T.ok("Projeter depuis les réglages (étape 3 réglée) : part de l’étape 1", (await p.ev(etapeP)) === "1");
  await p.click('[data-p="reglages"]'); await sleep(300);
  await p.click('[data-etape="2"]');
  const pe = await p.ev(`(()=>{const b=document.getElementById("projeter-etape");if(getComputedStyle(b).visibility==="hidden")return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  T.ok("étape 3 réglée : « Projeter cette étape » proposé", !!pe);
  await p.mouse(pe.x, pe.y); await sleep(400);
  T.ok("Projeter cette étape : étape réglée (3)", (await p.ev(etapeP)) === "3");
  await p.click('[data-p="reglages"]'); await sleep(300);
  T.ok("roue crantée : retour aux réglages, plein écran quitté", (await p.ev(`!document.getElementById("reglages").hidden && !document.fullscreenElement`)));
  // rechargement en projection
  await p.goto(U + "?r#projection/" + ids[0], { wait: 900 });
  T.ok("rechargement : projection ouverte, sans plein écran", (await p.ev(`!document.getElementById("projection").hidden && !document.fullscreenElement && !document.querySelector('[data-p="plein"]').hidden`)));
  await p.ev("history.back()"); await sleep(300);
  T.ok("Retour du navigateur : quitte la projection", await p.ev(`document.getElementById("projection").hidden`));
  // pas à pas, une seule étape
  await p.goto(U + "?s#projection/" + ids[1], { wait: 900 });
  T.ok("une seule étape : pas de repère ni de position", (await p.ev(`document.getElementById("repere").hidden`)) && (await p.text("#pos-etape")) === "");
  T.ok("pas à pas : « Lancer les minuteurs », flèches d’étape masquées (1 étape)", (await p.ev(`document.querySelector('[data-p="lecture"]').getAttribute("aria-label")`)) === "Lancer les minuteurs" && (await p.ev(`document.querySelector('[data-p="suivante"]').hidden`)));
  await p.click('[data-p="lecture"]'); await sleep(1300);
  T.ok("pas à pas : le minuteur tourne", (await p.ev(`document.querySelector('#grille-p [data-temps]').textContent`)) === "0:59");
  await p.click('[data-p="lecture"]'); await sleep(1100);
  T.ok("pause : le minuteur s’arrête", (await p.ev(`document.querySelector('#grille-p [data-temps]').textContent`)) === "0:59");
  // clavier dans la pastille
  await p.ev(`document.querySelector('[data-p="reglages"]').focus()`); await p.tab(); await sleep(50);
  T.ok("Tab : focus visible dans la pastille, qui reste affichée", await p.ev(`document.getElementById("pastille").contains(document.activeElement)`));
  // ton de l'écran projeté (critique 2026-12-07) : propre au screen, indépendant du thème de l'ordinateur
  const bgP = `getComputedStyle(document.getElementById("scene-p")).getPropertyValue("--bg").trim()`;
  await p.goto(U + "?t#projection/" + ids[0], { scheme: "dark", wait: 800 });
  T.ok("ordinateur en sombre, screen clair : l’écran projeté reste clair", (await p.ev(bgP)) === "#f4f0e8" && (await p.ev(`getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()`)) === "#1e2220");
  await p.ev(`(()=>{const D=${D};const d=D.charger();d.classes[0].screens[1].ecran="sombre";D.enregistrer(d)})()`);
  await p.goto(U + "?u#projection/" + ids[1], { scheme: "light", wait: 800 });
  T.ok("ordinateur en clair, screen sombre : l’écran projeté est sombre", (await p.ev(bgP)) === "#1e2220");
  // → sur la dernière étape : fin du déroulé, dans tout mode ; « Fin du déroulé » reste jusqu'au prochain geste
  await p.goto(U + "?f#projection/" + ids[0], { scheme: "light", wait: 800 });
  await p.ev(`document.getElementById("scene-p").focus()`);
  await p.right(); await p.right(); await sleep(100);
  T.ok("dernière étape : → s’appelle « Terminer le déroulé »", (await p.ev(`document.querySelector('[data-p="suivante"]').getAttribute("aria-label")`)) === "Terminer le déroulé");
  await p.right(); await sleep(4600);
  await p.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 300, y: 300 }); await p.key("Shift", "ShiftLeft", 16); await sleep(100);
  T.ok("→ sur la dernière étape : fin, « C’est fini » encore là après 4,6 s, la souris et une touche, pastille visible", (await p.ev(`document.getElementById("repere").classList.contains("fin")`)) && (await p.ev(`!document.getElementById("cloture").hidden`)) && !(await p.ev(off)));
  await p.key("ArrowLeft", "ArrowLeft", 37); await sleep(150);
  T.ok("← depuis la fin : étape 2, fin et voile effacés, bandeau d’étape", (await p.ev(etapeP)) === "2" && (await p.ev(`document.getElementById("cloture").hidden`)) && !(await p.ev(`document.getElementById("repere").classList.contains("fin")`)) && ((await p.text("#bandeau")) || "").startsWith("Étape 2/3"));
  // 4e critique : Début et Fin, Espace hors de l'écran, rôle des widgets modifiables, horloge à deux chiffres, étape vide
  await p.key("Home", "Home", 36); await sleep(150);
  T.ok("Début : première étape", (await p.ev(etapeP)) === "1");
  await p.key("End", "End", 35); await sleep(150);
  T.ok("Fin : dernière étape", (await p.ev(etapeP)) === "3");
  T.ok("horloge projetée : groupe nommé", await p.ev(`(()=>{const w=document.querySelector('#grille-p .w.horloge');return w.getAttribute("role")==="group" && !!w.getAttribute("aria-label")})()`));
  T.ok("mode de travail projeté : role group, roledescription widget", await p.ev(`(()=>{const w=document.querySelector('#grille-p .w.mode');return w.getAttribute("role")==="group" && w.getAttribute("aria-roledescription")==="widget"})()`));
  await p.ev(`document.querySelector('#grille-p .w.mode').focus()`);
  await p.key(" ", "Space", 32); await sleep(100);
  const lancee = await p.ev(`document.querySelector('[data-p="lecture"]').getAttribute("aria-label")`);
  await p.key(" ", "Space", 32); await sleep(100);
  T.ok("Espace avec le focus sur un widget modifiable : lecture puis pause", lancee === "Pause" && (await p.ev(`document.querySelector('[data-p="lecture"]').getAttribute("aria-label")`)) !== "Pause", lancee);
  T.ok("lecture : raccourci Espace au survol", (await p.ev(`document.querySelector('[data-p="lecture"]').title`)).endsWith("(Espace)"));
  T.ok("horloge : heures sur deux chiffres", /^\d\d:\d\d$/.test(await p.ev(`document.querySelector('#grille-p [data-heure]').textContent.trim()`)));
  await p.goto(U + "?v#projection/" + ids[2], { wait: 800 });
  T.ok("étape sans widget : son nom au milieu", (await p.ev(`(()=>{const e=document.getElementById("etape-nue");return !e.hidden && e.textContent})()`)) === "Récréation");
  await p.right(); await sleep(150);
  T.ok("étape avec widget : nom du milieu caché", await p.ev(`document.getElementById("etape-nue").hidden`));
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c#projection/" + ids[0], { w, h, scheme, wait: 800 });
    if (w === 1440 && scheme === "light") { await sleep(2800); T.ok("après rechargement d’un minuté non lancé : pastille visible", !(await p.ev(off))); await p.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 200, y: 200 }); }
    T.ok(`${w} px ${scheme} : pas de défilement`, !(await p.ev("document.documentElement.scrollWidth>innerWidth || document.documentElement.scrollHeight>innerHeight")));
    if (CAPT) await p.shot(`${CAPT}/projection-${w}-${scheme}.png`);
  }
});
T.fin();
