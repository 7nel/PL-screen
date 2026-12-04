// Tests de la couleur et de la taille du texte des widgets, et de l'édition du texte en projection. Chrome sans fenêtre, données fictives.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/texte.mjs [dossier-captures]
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ : couleur, taille et édition du texte");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const W0 = `${D}.charger().classes[0].screens[0]`;
/* l'enregistrement est différé de 300 ms : attendre avant de lire ou de modifier les données stockées */
const ENR = 450;
const choisir = (type) => `(()=>{const e=document.querySelector('#grille .w[data-type="${type}"]');e.focus();e.dispatchEvent(new FocusEvent("focusin",{bubbles:true}))})()`;
const regler = (id, v) => `(()=>{const f=document.getElementById("${id}");f.value="${v}";f.dispatchEvent(new Event("change",{bubbles:true}))})()`;
const k = (sel) => `parseFloat(document.querySelector('${sel}').style.getPropertyValue("--k"))`;

await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  const sid = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("9e T");c.eleves=["Alba","Bilal","Chloé"];
    const s=D.nouveauScreen("Texte");s.minute=false;
    s.etapes[0].widgets.push(D.nouveauWidget("consigne",0,0,6,4,{titre:"Lire",lignes:["Lis le texte.","Souligne les mots."]}),
      D.nouveauWidget("mode",6,0,4,2,{texte:"Seul·e"}),D.nouveauWidget("minuteur",6,2,4,3,{}),D.nouveauWidget("feu",0,5,3,3));
    s.etapes.push(D.nouvelleEtape ? D.nouvelleEtape("Deux") : {nom:"Deux",duree:600,widgets:[]});
    c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);

  // ----- réglages : couleur et taille -----
  await p.goto(U + "?r#reglages/" + sid, { wait: 1000 });
  await p.ev(choisir("consigne")); await sleep(150);
  T.ok("panneau : fieldset « Texte » avec couleur et taille", await p.ev(`!!document.getElementById("p-encre")&&!!document.getElementById("p-tt")`));
  T.ok("couleur auto : pas de mention de contraste", await p.ev(`document.getElementById("p-contraste").hidden`));
  await p.ev(regler("p-encre", "orange")); await sleep(ENR);
  T.ok("couleur orange : enregistrée", (await p.ev(`${W0}.etapes[0].widgets[0].reglages.encreTexte`)) === "orange");
  T.ok("couleur orange : appliquée au widget", await p.ev(`(()=>{const e=document.querySelector('#grille .w[data-type="consigne"]'),i=document.createElement("i");i.style.color="var(--warn)";e.appendChild(i);const a=getComputedStyle(i).color;i.remove();return e.dataset.encre==="orange"&&getComputedStyle(e).color===a})()`));
  const lis = await p.ev(`document.getElementById("p-contraste").textContent`);
  T.ok("contraste calculé et affiché (opaque clair, orange ≥ 4,5:1)", /^Lisible : contraste \d+,\d:1\.$/.test(lis), lis);
  await p.ev(regler("p-encre", "clair")); await sleep(ENR);
  const peu = await p.ev(`(()=>{const e=document.getElementById("p-contraste");return [e.textContent,e.classList.contains("avert"),e.hidden]})()`);
  T.ok("blanc cassé sur widget clair : « Peu lisible », mis en avant", /^Peu lisible/.test(peu[0]) && peu[1] && !peu[2], JSON.stringify(peu));
  // aspect transparent sur fond profond : le blanc cassé devient lisible
  await p.ev(`(()=>{const d=${D}.charger();const e=d.classes[0].screens[0].etapes[0];e.style="transparent";e.fond="profond";${D}.enregistrer(d)})()`);
  await p.goto(U + "?r2#reglages/" + sid, { wait: 1000 });
  await p.ev(choisir("consigne")); await sleep(150);
  const pr = await p.ev(`document.getElementById("p-contraste").textContent`);
  T.ok("blanc cassé, transparent sur fond profond : « Lisible »", /^Lisible/.test(pr), pr);
  // fond image : non calculé
  await p.ev(`(()=>{const e=document.querySelector("#fond");e.dataset.fond="image"})()`);
  await p.ev(regler("p-encre", "fonce")); await sleep(ENR);
  T.ok("sur une image : lisibilité non garantie", /image/.test(await p.ev(`document.getElementById("p-contraste").textContent`)));
  await p.ev(`(()=>{const d=${D}.charger();const e=d.classes[0].screens[0].etapes[0];e.style="opaque";e.fond="sable";e.widgets[0].reglages.encreTexte="auto";${D}.enregistrer(d)})()`);
  await p.goto(U + "?r3#reglages/" + sid, { wait: 1000 });
  // taille : plafond plus bas, le texte rapetisse
  const kAuto = await p.ev(k('#grille .w[data-type="consigne"]'));
  await p.ev(choisir("consigne")); await sleep(150);
  await p.ev(regler("p-tt", "petit")); await sleep(ENR);
  const kPetit = await p.ev(k('#grille .w[data-type="consigne"]'));
  T.ok("taille petite : texte plus petit qu’en auto, enregistrée", kPetit < kAuto && (await p.ev(`${W0}.etapes[0].widgets[0].reglages.tailleTexte`)) === "petit", kAuto + " → " + kPetit);
  await p.ev(regler("p-tt", "grand")); await sleep(ENR);
  const kGrand = await p.ev(k('#grille .w[data-type="consigne"]'));
  T.ok("taille grande : entre petite et auto", kGrand > kPetit && kGrand <= kAuto, [kPetit, kGrand, kAuto].join());
  // minuteur en anneau : pas de choix de taille ; en chiffres, oui
  await p.ev(choisir("minuteur")); await sleep(150);
  T.ok("minuteur en anneau : couleur oui, taille non", await p.ev(`!!document.getElementById("p-encre")&&!document.getElementById("p-tt")`));
  await p.ev(regler("p-affichage", "chiffres")); await sleep(ENR);
  T.ok("minuteur en chiffres : choix de taille", await p.ev(`!!document.getElementById("p-tt")`));
  await p.ev(choisir("feu")); await sleep(150);
  T.ok("feu : pas de réglage de texte", await p.ev(`!document.getElementById("p-encre")`));
  T.ok("valeur inconnue relue comme auto", await p.ev(`(()=>{const d=${D}.charger();d.classes[0].screens[0].etapes[0].widgets[1].reglages.encreTexte="fuchsia";${D}.enregistrer(d);return true})()`));
  await p.goto(U + "?r4#reglages/" + sid, { wait: 1000 });
  T.ok("couleur inconnue : aucune couleur posée", !(await p.ev(`document.querySelector('#grille .w[data-type="mode"]').dataset.encre`)));
  await p.ev(`(()=>{const d=${D}.charger();d.classes[0].screens[0].etapes[0].widgets[0].reglages.encreTexte="sauge";${D}.enregistrer(d)})()`);

  // ----- projection : couleur gardée, édition du texte -----
  await p.goto(U + "?p#projection/" + sid, { wait: 1000 });
  T.ok("projection : couleur et taille du widget appliquées", await p.ev(`(()=>{const e=document.querySelector('#grille-p .w[data-type="consigne"]');return e.dataset.encre==="sauge"&&e.dataset.tt==="grand"})()`));
  T.ok("projection : consigne et mode atteignables au clavier", await p.ev(`[...document.querySelectorAll('#grille-p .w[data-type="consigne"],#grille-p .w[data-type="mode"]')].every(e=>e.tabIndex===0&&/modifier le texte/.test(e.getAttribute("aria-label")))`));
  await p.ev(`document.querySelector('#grille-p .w[data-type="consigne"]').dispatchEvent(new MouseEvent("dblclick",{bubbles:true}))`); await sleep(150);
  T.ok("double-clic : champs d’édition, focus dans les étapes", await p.ev(`(()=>{const e=document.querySelector('#grille-p .w[data-type="consigne"]');return e.classList.contains("edition")&&document.activeElement===e.querySelector("textarea")&&e.querySelector(".ed-titre").value==="Lire"})()`));
  const tailles = await p.ev(`[...document.querySelectorAll('#grille-p .edition input,#grille-p .edition textarea')].map(e=>parseFloat(getComputedStyle(e).fontSize))`);
  T.ok("champs d’édition ≥ 18 px", tailles.every((x) => x >= 18), JSON.stringify(tailles));
  // les flèches écrivent, elles ne changent pas d'étape
  await p.key("ArrowRight", "ArrowRight", 39); await sleep(100);
  T.ok("flèche pendant l’édition : on reste à l’étape 1", await p.ev(`/Étape 1/.test(document.getElementById("scene-p").getAttribute("aria-label"))`));
  await p.send("Input.insertText", { text: "\nRéponds en une phrase." });
  await p.key("Enter", "Enter", 13, 2); await sleep(ENR);   // Ctrl + Entrée
  const lignes = await p.ev(`${W0}.etapes[0].widgets[0].reglages.lignes`);
  T.ok("Ctrl + Entrée : texte enregistré dans les données", JSON.stringify(lignes) === JSON.stringify(["Lis le texte.", "Souligne les mots.", "Réponds en une phrase."]), JSON.stringify(lignes));
  T.ok("après validation : widget redessiné, focus sur le widget", await p.ev(`(()=>{const e=document.querySelector('#grille-p .w[data-type="consigne"]');return !e.classList.contains("edition")&&e.querySelectorAll("li").length===3&&document.activeElement===e})()`));
  // Entrée sur le mode de travail, Échap annule et reste en projection
  await p.focus('#grille-p .w[data-type="mode"]'); await p.key("Enter", "Enter", 13); await sleep(150);
  T.ok("Entrée sur le mode : champ d’édition", await p.ev(`document.activeElement.classList.contains("ed-texte")`));
  await p.ev(`document.activeElement.value=""`); await p.send("Input.insertText", { text: "En silence" });
  await p.esc(); await sleep(ENR);
  T.ok("Échap : annulé, on reste en projection", (await p.ev(`${W0}.etapes[0].widgets[1].reglages.texte`)) === "Seul·e" && (await p.ev(`location.hash`)).startsWith("#projection") && !(await p.ev(`!!document.querySelector("#grille-p .edition")`)));
  await p.focus('#grille-p .w[data-type="mode"]'); await p.key("Enter", "Enter", 13); await sleep(150);
  await p.ev(`document.activeElement.value=""`); await p.send("Input.insertText", { text: "En silence" });
  await p.key("Enter", "Enter", 13); await sleep(ENR);
  T.ok("Entrée dans le champ du mode : enregistré", (await p.ev(`${W0}.etapes[0].widgets[1].reglages.texte`)) === "En silence");
  // boutons Valider / Annuler visibles même quand la pastille est cachée
  await p.ev(`document.querySelector('#grille-p .w[data-type="mode"]').dispatchEvent(new MouseEvent("dblclick",{bubbles:true}))`); await sleep(2800);
  T.ok("pastille cachée : Valider et Annuler restent visibles", await p.ev(`[...document.querySelectorAll('#grille-p [data-ed]')].every(b=>getComputedStyle(b).opacity==="1"&&b.getClientRects().length)`));
  if (CAPT) await p.shot(`${CAPT}/edition-projection.png`);
  await p.ev(`document.activeElement.value="Par deux"`);
  await p.click('#grille-p [data-ed="valider"]'); await sleep(ENR);
  T.ok("bouton Valider : enregistré", (await p.ev(`${W0}.etapes[0].widgets[1].reglages.texte`)) === "Par deux");
  // changement d'étape pendant l'édition : le texte est gardé
  await p.ev(`document.querySelector('#grille-p .w[data-type="mode"]').dispatchEvent(new MouseEvent("dblclick",{bubbles:true}))`); await sleep(120);
  await p.ev(`document.activeElement.value="En groupe"`);
  await p.click('#pastille [data-p="suivante"]'); await sleep(ENR);
  T.ok("changement d’étape pendant l’édition : texte gardé", (await p.ev(`${W0}.etapes[0].widgets[1].reglages.texte`)) === "En groupe" && /Étape 2/.test(await p.ev(`document.getElementById("scene-p").getAttribute("aria-label")`)));
  T.ok("après l’édition, les flèches changent à nouveau d’étape", await (async () => { await p.ev(`document.getElementById("scene-p").focus()`); await p.key("ArrowLeft", "ArrowLeft", 37); await sleep(150); return /Étape 1/.test(await p.ev(`document.getElementById("scene-p").getAttribute("aria-label")`)); })());
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?c" + w + scheme + "#projection/" + sid, { w, h, scheme, wait: 900 });
    await p.ev(`document.querySelector('#grille-p .w[data-type="consigne"]').dispatchEvent(new MouseEvent("dblclick",{bubbles:true}))`); await sleep(150);
    T.ok(`édition ${w} px ${scheme} : pas de défilement horizontal`, !(await p.ev(`document.documentElement.scrollWidth>innerWidth`)));
    if (CAPT) await p.shot(`${CAPT}/edition-${w}-${scheme}.png`);
  }
});
T.fin();
