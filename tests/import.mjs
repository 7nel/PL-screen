// Tests de la spécification d'import (IMPORT.md) et du skill pl-screen-deroule. Chrome sans fenêtre, données fictives.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/import.mjs [dossier-captures]
// L'exemple de la partie 9 d'IMPORT.md doit s'importer tel quel, sans correction, et s'afficher sans débordement.
import { withChrome, suite, sleep } from "../../direction-artistique/cdp.mjs";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const T = suite("PL-screen’ : spécification d’import et skill");
const U = process.env.PLSCREEN || "http://localhost:8790/";
const CAPT = process.argv[2] || "";
const D = "window.PLScreenDonnees";
const md = readFileSync("IMPORT.md", "utf8");
const blocs = [...md.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => m[1]);
const exemple = blocs[blocs.length - 1];

// le skill porte la même spécification que le dépôt, et l'archive à téléverser est à jour
T.ok("skill : IMPORT.md identique à celui du dépôt", readFileSync("skill/pl-screen-deroule/IMPORT.md", "utf8") === md);
for (const f of ["SKILL.md", "IMPORT.md", "verifier.py"]) {
  const dansZip = execFileSync("unzip", ["-p", "skill/pl-screen-deroule.zip", "pl-screen-deroule/" + f]).toString("utf8");
  T.ok(`archive du skill : ${f} à jour`, dansZip === readFileSync("skill/pl-screen-deroule/" + f, "utf8"));
}
T.ok("SKILL.md : en-tête name et description", /^---\nname: pl-screen-deroule\ndescription: .{40,1024}\n---\n/.test(readFileSync("skill/pl-screen-deroule/SKILL.md", "utf8")));
let ok = true; try { JSON.parse(exemple); } catch (e) { ok = false; }
T.ok("exemple : JSON valide", ok);
// le script de vérification du skill accepte l'exemple (python3 est fourni avec macOS)
let sortie = "";
try { sortie = execFileSync("python3", ["skill/pl-screen-deroule/verifier.py", "/dev/stdin"], { input: exemple }).toString(); } catch (e) { sortie = String(e.stdout || e); }
T.ok("verifier.py : exemple accepté, 45 min", /total 45 min 00 s/.test(sortie) && /\nOK\n/.test(sortie), sortie);

await withChrome(async (p) => {
  await p.goto(U, { wait: 800 });
  await p.ev(`(()=>{localStorage.clear();const d=${D}.charger();const c=${D}.nouvelleClasse("9e A");c.eleves=["Alba","Bilal","Chloé","Dario"];d.classes.push(c);${D}.enregistrer(d)})()`);
  await p.goto(U + "?i", { wait: 1000 });
  const diffs = await p.ev(`(()=>{const brut=${JSON.stringify(exemple)};const o=JSON.parse(brut);const r=${D}.lireSauvegarde(brut);if(r.erreur)return [r.erreur];
    const a=o.donnees.modeles[0].screen,b=r.donnees.modeles[0].screen,out=[];
    if(a.titre!==b.titre||a.minute!==b.minute)out.push("screen");
    [["gardes",a.gardes,b.gardes]].concat(a.etapes.map((e,i)=>["étape "+(i+1),e.widgets,b.etapes[i].widgets])).forEach(([n,x,y])=>x.forEach((w,j)=>["type","x","y","w","h"].forEach(k=>{if(w[k]!==y[j][k])out.push(n+" widget "+(j+1)+" "+k)})));
    a.etapes.forEach((e,i)=>["nom","duree","fond","style","couleur"].forEach(k=>{if(e[k]!==b.etapes[i][k])out.push("étape "+(i+1)+" "+k)}));
    return out})()`);
  T.ok("exemple : lu sans aucune correction par l’outil", diffs.length === 0, JSON.stringify(diffs));
  await p.ev(`(()=>{const f=new File([${JSON.stringify(exemple)}],"fractions.json",{type:"application/json"});const i=document.getElementById("f-sauvegarde");const dt=new DataTransfer();dt.items.add(f);i.files=dt.files;i.dispatchEvent(new Event("change",{bubbles:true}))})()`);
  await sleep(500);
  await p.click('[data-s="ajouter"]'); await sleep(900);
  T.ok("import « Ajouter » : un modèle, aucune classe en plus", await p.ev(`(()=>{const d=${D}.charger();return d.classes.length===1&&d.modeles.length===1&&d.modeles[0].nom==="Fractions · 45 min"})()`));
  T.ok("annonce : modèle ajouté, où le trouver", /1 modèle ajouté.*Mes modèles/.test(await p.ev(`document.getElementById("statut-sauvegarde").textContent`)));
  await p.click('[data-a="ouvrir-modeles"]'); await sleep(300);
  await p.click('[data-a="creer-mien"]'); await sleep(600);
  const sid = await p.ev(`${D}.charger().classes[0].screens[0]?.id`);
  T.ok("screen créé depuis le modèle dans la classe", !!sid);
  for (const [w, h] of [[1440, 900], [500, 900]]) {
    const trop = [];
    await p.goto(U + "?p" + w + "#projection/" + sid, { w, h, wait: 1000 });
    for (let e = 0; e < 5; e++) {
      if (e) { await p.key("ArrowRight", "ArrowRight", 39); await sleep(250); }
      const d = await p.ev(`[...document.querySelectorAll("#grille-p .w")].filter(x=>x.dataset.type!=="autocollant"&&(x.scrollHeight>x.clientHeight+1||x.scrollWidth>x.clientWidth+1||x.classList.contains("trop"))).map(x=>x.dataset.type)`);
      if (d.length) trop.push("étape " + (e + 1) + " : " + d.join());
      if (CAPT && w === 1440) await p.shot(`${CAPT}/import-etape${e + 1}.png`);
    }
    T.ok(`projection ${w} px : 5 étapes, aucun widget ne déborde`, trop.length === 0, JSON.stringify(trop));
  }
  T.ok("groupes : faits avec les élèves de la classe", await (async () => { await p.goto(U + "?g#projection/" + sid, { wait: 900 }); for (let k = 0; k < 2; k++) { await p.key("ArrowRight", "ArrowRight", 39); await sleep(200); } return /Alba|Bilal/.test(await p.ev(`document.querySelector('#grille-p .w[data-type="groupes"]').textContent`)); })());
  T.ok("0 erreur console", p.errors.length === 0, JSON.stringify(p.errors));
});
T.fin();
