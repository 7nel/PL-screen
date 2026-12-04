// Tests des finitions (phase 8) : aide intégrée et contrôle de la charte. Chrome sans fenêtre, données fictives.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/finitions.mjs [dossier-captures]
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 8 : finitions");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
/* typographie française dans le texte visible : espace normale (ou absente) devant : ; ! ? et dans « » ; apostrophe droite */
const typo = (racine) => `(()=>{const t=(${racine}).innerText;const p=[];
  for(const m of t.matchAll(/[^\\s\\u202f\\u00a0]{2}([ ]?)([;!?:])(?=\\s|$)/g)){ if(!/\\d:\\d/.test(m[0])) p.push(m[0]) }
  for(const m of t.matchAll(/«[^\\u202f]|[^\\u202f]»/g)) p.push(m[0]);
  for(const m of t.matchAll(/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/g)) p.push(m[0]);
  return p})()`;
const ouverte = `document.getElementById("aide").open`;

await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  const sid = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e E");c.eleves=["Alba","Bilal"];
    const s=D.nouveauScreen("Mardi");s.etapes[0].widgets.push(D.nouveauWidget("consigne",0,0,6,4,{titre:"Bonjour",lignes:["Lis.","Écris."]}),D.nouveauWidget("feu",6,0,4,3));
    c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);
  await p.goto(U + "?a", { wait: 1000 });
  T.ok("bouton « Aide » dans l’en-tête", (await p.text("#btn-aide")) === "Aide");
  // un vrai clic donne le focus au bouton avant d'ouvrir ; element.click() ne le fait pas
  await p.focus("#btn-aide"); await p.click("#btn-aide"); await sleep(200);
  T.ok("Aide : dialogue ouvert, focus dedans", (await p.ev(ouverte)) && (await p.ev(`document.getElementById("aide").contains(document.activeElement)`)));
  T.ok("Aide : sept parties (commencer, régler, projeter, widgets, sauvegarder, confidentialité)", (await p.ev(`document.querySelectorAll("#aide section").length`)) === 6);
  T.ok("Aide : typographie française", (await p.ev(typo(`document.getElementById("aide")`))).length === 0, JSON.stringify(await p.ev(typo(`document.getElementById("aide")`))));
  await p.key("Escape", "Escape", 27); await sleep(200);
  T.ok("Échap ferme l’aide, le focus revient au bouton", !(await p.ev(ouverte)) && (await p.ev(`document.activeElement.id`)) === "btn-aide");
  await p.click("#btn-aide"); await sleep(150);
  await p.click('#aide [data-aide="fermer"]'); await sleep(150);
  T.ok("« Fermer » ferme l’aide", !(await p.ev(ouverte)));
  T.ok("accueil : typographie française", (await p.ev(typo("document.body"))).length === 0, JSON.stringify(await p.ev(typo("document.body"))));
  // réglages : l'aide s'ouvre sur « Régler un screen »
  await p.goto(U + "?r#reglages/" + sid, { wait: 1000 });
  T.ok("réglages : typographie française", (await p.ev(typo("document.body"))).length === 0, JSON.stringify(await p.ev(typo("document.body"))));
  for (const o of ["fond", "deroule", "eleves"]) {
    await p.click("#onglet-" + o); await sleep(120);
    const r = await p.ev(typo(`document.getElementById("onglet")`));
    T.ok(`onglet ${o} : typographie française`, r.length === 0, JSON.stringify(r));
  }
  await p.ev(`(()=>{const e=document.querySelector("#grille .w");e.focus();e.dispatchEvent(new FocusEvent("focusin",{bubbles:true}))})()`); await sleep(120);
  T.ok("panneau d’un widget : typographie française", (await p.ev(typo(`document.getElementById("panneau")`))).length === 0, JSON.stringify(await p.ev(typo(`document.getElementById("panneau")`))));
  await p.click("#btn-aide"); await sleep(250);
  T.ok("depuis les réglages : l’aide montre « Régler un screen »", await p.ev(`(()=>{const s=document.getElementById("aide-reglages").getBoundingClientRect(),d=document.getElementById("aide").getBoundingClientRect();return s.top>=d.top&&s.top<d.top+140})()`));
  await p.key("Escape", "Escape", 27); await sleep(150);
  // apparence : automatique → claire → sombre → automatique, mémorisée, posée avant l'affichage
  await p.goto(U + "?t", { w: 1440, h: 900, scheme: "dark", wait: 900 });
  const fond = `getComputedStyle(document.body).backgroundColor`;
  T.ok("apparence : bouton « Auto » au départ, sans data-theme", (await p.text("#btn-theme")) === "Auto" && !(await p.ev(`document.documentElement.dataset.theme`)));
  await p.click("#btn-theme"); await sleep(100);
  T.ok("apparence : « Clair » force le clair malgré l’ordinateur en sombre", (await p.ev(`document.documentElement.dataset.theme`)) === "light" && (await p.ev(fond)) === "rgb(244, 240, 232)" && (await p.ev(`localStorage.getItem("pl-screen-theme-mode")`)) === "light");
  T.ok("apparence : barre du navigateur claire", (await p.ev(`[...document.querySelectorAll('meta[name="theme-color"]')].map(m=>m.content).join()`)) === "#f4f0e8,#f4f0e8");
  await p.goto(U + "?t2", { w: 1440, h: 900, scheme: "dark", wait: 900 });
  T.ok("apparence : gardée au rechargement", (await p.ev(`document.documentElement.dataset.theme`)) === "light" && (await p.text("#btn-theme")) === "Clair");
  await p.click("#btn-theme"); await sleep(100);
  T.ok("apparence : « Sombre »", (await p.ev(`document.documentElement.dataset.theme`)) === "dark" && (await p.ev(fond)) === "rgb(30, 34, 32)" && /sombre/.test(await p.ev(`document.getElementById("btn-theme").getAttribute("aria-label")`)));
  await p.click("#btn-theme"); await sleep(100);
  T.ok("apparence : retour à « Auto », préférence effacée", !(await p.ev(`document.documentElement.dataset.theme`)) && (await p.ev(`localStorage.getItem("pl-screen-theme-mode")`)) === null && (await p.text("#btn-theme")) === "Auto");
  T.ok("apparence : bouton ≥ 44 px", (await p.ev(`document.getElementById("btn-theme").getBoundingClientRect().height`)) >= 44);
  // projection : pas d'en-tête, donc pas de bouton Aide
  await p.goto(U + "?p#projection/" + sid, { wait: 1000 });
  T.ok("projection : bouton Aide masqué avec l’en-tête", (await p.ev(`document.getElementById("btn-aide").getClientRects().length`)) === 0);
  // charte : polices autohébergées réellement chargées, aucune requête vers une autre origine
  await p.goto(U + "?f", { wait: 1200 });
  T.ok("polices Atkinson Hyperlegible et Lexend chargées", await p.ev(`document.fonts.ready.then(()=>document.fonts.check('18px "Atkinson Hyperlegible"') && [...document.fonts].some(f=>/Atkinson/.test(f.family)&&f.status==="loaded") && [...document.fonts].some(f=>/Lexend/.test(f.family)&&f.status==="loaded"))`));
  const ext = await p.ev(`performance.getEntriesByType("resource").map(e=>e.name).filter(n=>!n.startsWith(location.origin)&&!n.startsWith("blob:")&&!n.startsWith("data:"))`);
  T.ok("aucune requête vers une autre origine (sans vidéo)", ext.length === 0, JSON.stringify(ext));
  T.ok("métadonnées : theme-color clair et sombre, langue fr", (await p.ev(`[...document.querySelectorAll('meta[name="theme-color"]')].map(m=>m.content).join()`)) === "#f4f0e8,#1e2220" && (await p.ev(`document.documentElement.lang`)) === "fr");
  T.ok("pied de page : auteure et licence", ((await p.text("footer")) || "").includes("CC BY-NC 4.0"));
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
  // rendu de l'aide
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c", { w, h, scheme, wait: 900 });
    await p.click("#btn-aide"); await sleep(200);
    T.ok(`aide ${w} px ${scheme} : pas de défilement horizontal`, !(await p.ev(`document.documentElement.scrollWidth>innerWidth || document.getElementById("aide").scrollWidth>document.getElementById("aide").clientWidth`)));
    if (CAPT) await p.shot(`${CAPT}/aide-${w}-${scheme}.png`);
  }
  const r = await p.ev(`[...document.querySelectorAll("#aide button, header button")].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim(),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<44)`);
  T.ok("cibles ≥ 44 px (aide, en-tête)", r.length === 0, JSON.stringify(r));
  T.ok("texte de l’aide ≥ 18 px", (await p.ev(`parseFloat(getComputedStyle(document.querySelector("#aide li")).fontSize)`)) >= 18);
});
T.fin();
