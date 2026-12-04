// Tests du widget PDF (PDF.js copié dans lib/pdfjs/). Chrome sans fenêtre, profil jetable.
// Le PDF de test (2 pages) est fabriqué dans la page : aucun fichier externe.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/pdf.mjs [dossier-captures]
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ widget PDF");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const ENR = 450;
/* PDF minimal de n pages (texte « Page k » et un rectangle), table xref calculée */
const FAB = `window.fabPdf=(n)=>{const o=[];o.push("<< /Type /Catalog /Pages 2 0 R >>");
  const kids=[];for(let k=0;k<n;k++)kids.push((3+2*k)+" 0 R");
  o.push("<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+n+" >>");
  for(let k=0;k<n;k++){const c="0.18 0.43 0.39 rg 72 120 450 260 re f BT /F1 64 Tf 90 520 Td (Page "+(k+1)+") Tj ET";
    o.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 "+(3+2*n)+" 0 R >> >> /Contents "+(4+2*k)+" 0 R >>");
    o.push("<< /Length "+c.length+" >>\\nstream\\n"+c+"\\nendstream");}
  o.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  let t="%PDF-1.4\\n";const off=[];o.forEach((x,i)=>{off.push(t.length);t+=(i+1)+" 0 obj\\n"+x+"\\nendobj\\n"});
  const xr=t.length;t+="xref\\n0 "+(o.length+1)+"\\n0000000000 65535 f \\n"+off.map(v=>String(v).padStart(10,"0")+" 00000 n \\n").join("");
  t+="trailer\\n<< /Size "+(o.length+1)+" /Root 1 0 R >>\\nstartxref\\n"+xr+"\\n%%EOF";return new TextEncoder().encode(t)};
  window.deposer=(sel,f)=>{const i=document.querySelector(sel);const dt=new DataTransfer();dt.items.add(f);i.files=dt.files;i.dispatchEvent(new Event("change",{bubbles:true}));return true};true`;
const W1 = `document.querySelector('#grille .w[data-type="pdf"]')`;
const P1 = `document.querySelector('#grille-p .w[data-type="pdf"]')`;
const choisir = `(()=>{const e=${W1};e.focus();e.dispatchEvent(new FocusEvent("focusin",{bubbles:true}));return !!e})()`;
/* le canevas a-t-il été dessiné (pixels sauge présents) ? */
const dessine = (sel) => `(()=>{const c=${sel}.querySelector("canvas");if(!c||c.width<20)return false;const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-46)<12&&Math.abs(d[i+1]-110)<12&&Math.abs(d[i+2]-99)<12)n++;return n>50})()`;
const attendre = async (p, expr, ms = 6000) => { for (let t = 0; t < ms; t += 150) { if (await p.ev(expr)) return true; await sleep(150); } return false; };

let fichier = "";
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  const sid = await p.ev(`(()=>{localStorage.clear();const D=${D};const d=D.charger();const c=D.nouvelleClasse("11CO");
    const W=(type,x,y,w,h,r)=>({type,x,y,w,h,reglages:r||{}});
    const s=D.copieScreen({titre:"Lecture",minute:false,gardes:[],etapes:[{nom:"Texte",duree:600,widgets:[W("pdf",0,0,6,8),W("consigne",6,0,6,3,{titre:"Lis",lignes:["Lis la page."]})]},{nom:"Après",duree:600,widgets:[]}]});
    c.screens.push(s);d.classes.push(c);D.enregistrer(d);return s.id})()`);
  T.ok("le type pdf est connu (mini 2 × 2)", await p.ev(`${D}.TYPES.includes("pdf") && ${D}.MINI.pdf.join()==="2,2"`));
  await p.goto(U + "?r#reglages/" + sid, { wait: 900 });
  await p.ev(FAB);
  T.ok("menu Widgets : PDF", await p.ev(`!!document.querySelector('[data-ajouter="pdf"]')`));
  T.ok("widget vide : invitation à choisir un PDF", /Choisis un PDF/.test(await p.ev(`${W1}.textContent`)));
  await p.ev(choisir); await sleep(100);
  T.ok("panneau : bouton d’import, aucun PDF", await p.ev(`!!document.querySelector('[data-p="importer-pdf"]') && /Aucun PDF/.test(document.getElementById("panneau").textContent)`));
  await p.ev(`deposer("#p-import-pdf",new File(["pas un pdf"],"note.txt",{type:"text/plain"}))`); await sleep(400);
  T.ok("fichier non PDF refusé avec un message", /pas un PDF/.test(await p.text("#statut-reglages")), await p.text("#statut-reglages"));
  await p.ev(`deposer("#p-import-pdf",new File([fabPdf(2)],"Texte du jour.pdf",{type:"application/pdf"}))`);
  T.ok("PDF importé : 2 pages, choisi pour le widget", await attendre(p, `/Texte du jour/.test(document.getElementById("panneau").textContent)`) && /2 pages/.test(await p.text("#statut-reglages")), await p.text("#statut-reglages"));
  T.ok("aperçu des réglages : la page 1 est dessinée", await attendre(p, dessine(W1)));
  await sleep(ENR);
  const r = await p.ev(`(()=>{const w=${D}.charger().classes[0].screens[0].etapes[0].widgets.find(x=>x.type==="pdf");return w.reglages})()`);
  T.ok("enregistré : id du document et page 1 (pas le PDF lui-même)", /^d/.test(r.doc) && r.page === 1 && JSON.stringify(r).length < 80, JSON.stringify(r));
  T.ok("bibliothèque : 1 document dans IndexedDB", await p.ev(`new Promise(ok=>{const q=indexedDB.open("pl-screen-documents");q.onsuccess=()=>{const t=q.result.transaction("documents").objectStore("documents").getAll();t.onsuccess=()=>ok(t.result.length===1&&t.result[0].pages===2)}})`));
  await p.ev(`(()=>{const e=document.getElementById("p-page");e.value="2";e.dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
  await sleep(ENR);
  T.ok("page de départ 2 enregistrée", (await p.ev(`${D}.charger().classes[0].screens[0].etapes[0].widgets.find(x=>x.type==="pdf").reglages.page`)) === 2);
  for (const [w, h] of [[1440, 900], [500, 900]]) for (const scheme of ["light", "dark"]) {
    await p.goto(U + "?r" + w + scheme + "#reglages/" + sid, { w, h, scheme, wait: 900 });
    T.ok(`réglages ${w} ${scheme} : page dessinée, pas de défilement horizontal`, (await attendre(p, dessine(W1))) && (await p.ev(`document.documentElement.scrollWidth<=innerWidth`)));
    if (CAPT) await p.shot(`${CAPT}/pdf-reglages-${w}-${scheme}.png`);
  }
  /* ----- projection ----- */
  await p.goto(U + "?p#projection/" + sid, { wait: 1000 });
  T.ok("projection : page 2 / 2 au départ", (await attendre(p, dessine(P1))) && (await p.ev(`${P1}.querySelector("[data-num]").textContent`)) === "2 / 2");
  await p.click('#grille-p .w[data-type="pdf"] [data-act="page-prec"]');
  T.ok("‹ : page 1 / 2", await attendre(p, `${P1}.querySelector("[data-num]").textContent==="1 / 2"`));
  await p.click('#grille-p .w[data-type="pdf"] [data-act="page-prec"]'); await sleep(100);
  T.ok("‹ sur la première page : reste à 1, annoncé", (await p.ev(`${P1}.querySelector("[data-num]").textContent`)) === "1 / 2" && /Première page/.test(await p.text("#annonce-p")));
  T.ok("page affichée non enregistrée", (await p.ev(`${D}.charger().classes[0].screens[0].etapes[0].widgets.find(x=>x.type==="pdf").reglages.page`)) === 2);
  T.ok("navigation cachée avec la pastille", await p.ev(`(()=>{const s=document.getElementById("projection");s.classList.add("repos");const v=getComputedStyle(${P1}.querySelector(".nav-pdf")).pointerEvents==="none";s.classList.remove("repos");return v})()`));
  if (CAPT) for (const scheme of ["light", "dark"]) { await p.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] }); await sleep(300); await p.shot(`${CAPT}/pdf-projection-${scheme}.png`); }
  await p.right(); await sleep(300); await p.key("ArrowLeft", "ArrowLeft", 37);
  T.ok("retour à l’étape : la page 1 est retrouvée", await attendre(p, `${P1}&&${P1}.querySelector("[data-num]").textContent==="1 / 2"`));
  await p.goto(U + "?p500#projection/" + sid, { w: 500, h: 900, wait: 1000 });
  T.ok("projection 500 px : page dessinée", await attendre(p, dessine(P1)));
  if (CAPT) await p.shot(`${CAPT}/pdf-projection-500.png`);
  /* ----- sauvegarde : le PDF est dans le fichier ----- */
  const ex = await p.ev(`Documents.exporter().then(l=>({n:l.length,b:l[0]&&l[0].base64.length>100,pg:l[0]&&l[0].pages}))`);
  T.ok("export : le document est en base64", ex.n === 1 && ex.b && ex.pg === 2, JSON.stringify(ex));
  fichier = await p.ev(`Documents.exporter().then(l=>JSON.stringify(${D}.fichierSauvegarde(${D}.charger(),[],l)))`);
  await p.goto(U + "?acc", { wait: 900 });
  T.ok("accueil : la section Sauvegarde annonce le poids des PDF", /PDF de la bibliothèque/.test(await p.text("#etat-sauvegarde")), await p.text("#etat-sauvegarde"));
  /* ----- retirer le PDF de la bibliothèque ----- */
  await p.goto(U + "?r2#reglages/" + sid, { wait: 900 });
  await p.ev(choisir); await sleep(150);
  await p.click('[data-p="retirer-pdf"]'); await sleep(50);
  T.ok("retirer : confirmation demandée, usage indiqué", /Confirmer/.test(await p.text('[data-p="retirer-pdf"]')) && /deviendront vides/.test(await p.text("#panneau")));
  await p.click('[data-p="retirer-pdf"]'); await sleep(ENR + 200);
  T.ok("retiré : widget vide, réglage effacé", /Choisis un PDF/.test(await p.ev(`${W1}.textContent`)) && (await p.ev(`${D}.charger().classes[0].screens[0].etapes[0].widgets.find(x=>x.type==="pdf").reglages.doc`)) === "");
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
/* ----- import de la sauvegarde dans un profil vierge : le PDF revient et s'affiche ----- */
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  await p.ev(`localStorage.clear();true`);
  await p.goto(U + "?vierge", { wait: 900 });
  await p.ev(`(()=>{const i=document.getElementById("f-sauvegarde");const dt=new DataTransfer();dt.items.add(new File([${JSON.stringify(fichier)}],"s.json",{type:"application/json"}));i.files=dt.files;i.dispatchEvent(new Event("change",{bubbles:true}));return true})()`);
  await sleep(500);
  T.ok("import : le bilan compte 1 PDF", /1 PDF/.test(await p.text("#import-sauvegarde")), await p.text("#import-sauvegarde"));
  await p.click('[data-s="ajouter"]'); await sleep(800);
  T.ok("import : PDF ajouté à la bibliothèque", /1 PDF ajouté/.test(await p.text("#statut-sauvegarde")) && (await p.ev(`Documents.liste().length`)) === 1, await p.text("#statut-sauvegarde"));
  const sid = await p.ev(`${D}.charger().classes[0].screens[0].id`);
  await p.goto(U + "?p2#projection/" + sid, { wait: 1000 });
  T.ok("import : le widget affiche le PDF importé", await attendre(p, dessine(P1)));
  T.ok("import : 0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
