// Tests du format de données (phase 1). Chrome sans fenêtre, profil jetable, données fictives.
// Lancer : python3 -m http.server 8790 (dans le dossier PL-screen), puis node tests/donnees.mjs
// Dépend de ../direction-artistique/cdp.mjs (outil commun, hors dépôt).
import { withChrome, suite } from "../../direction-artistique/cdp.mjs";
const T = suite("PL-screen’ phase 1 : données");
const U = process.env.PLSCREEN || "http://localhost:8790/";
await withChrome(async (p) => {
  await p.goto(U, { wait: 1200 });
  const ev = (s) => p.ev(`(()=>{const D=window.PLScreenDonnees;localStorage.clear?0:0;${s}})()`);
  T.ok("0 erreur console au chargement", p.errors.length === 0, JSON.stringify(p.errors));
  // 1. vide
  let r = await ev(`localStorage.clear();const d=D.charger();return {v:d.version,c:d.classes.length,m:d.modeles.length,ro:D.etat.lectureSeule}`);
  T.ok("donnée absente → format vide v1", r.v === 1 && r.c === 0 && r.m === 0 && !r.ro, JSON.stringify(r));
  // 2. corrompue
  r = await ev(`localStorage.clear();localStorage.setItem(D.CLES.donnees,"{pas du json");const d=D.charger();return {c:d.classes.length,sec:localStorage.getItem(D.CLES.secours),ro:D.etat.lectureSeule}`);
  T.ok("donnée corrompue → vide, copie de secours gardée", r.c === 0 && r.sec === "{pas du json" && !r.ro, JSON.stringify(r));
  r = await ev(`localStorage.setItem(D.CLES.donnees,"42");const d=D.charger();return d.classes.length`);
  T.ok("donnée non objet → vide sans plantage", r === 0, r);
  // 3. incomplète / hors bornes
  r = await ev(`localStorage.clear();localStorage.setItem(D.CLES.donnees,JSON.stringify({classes:[{nom:"9e A",eleves:["Léa"," léa ","",5,"Noé  B"],screens:[{titre:"Lundi",etapes:[{widgets:[{type:"inconnu",x:15,y:-3,w:40,h:0,reglages:{titre:"T",futur:1}},{id:"dup"},{id:"dup"}]}]},{}]},null]}));const d=D.charger();const c=d.classes[0],s=c.screens[0],w=s.etapes[0].widgets;return {nc:d.classes.length,el:c.eleves,aff:c.affichage,ns:c.screens.length,s2:c.screens[1].etapes.length,et:s.etapes[0].nom,du:s.etapes[0].duree,w0:w[0],ids:w[1].id!==w[2].id,c1:d.classes[1].nom}`);
  T.ok("champs manquants remplis par défaut", r.nc === 2 && r.aff === "prenoms" && r.et === "Étape 1" && r.du === 600 && r.c1 === "Nouvelle classe", JSON.stringify(r));
  T.ok("prénoms nettoyés (vides et doublons retirés)", JSON.stringify(r.el) === JSON.stringify(["Léa","5","Noé B"]), JSON.stringify(r.el));
  T.ok("screen sans étape → une étape", r.s2 === 1);
  // taille bornée (taille minimale du type, au plus la grille), puis position recalée pour que le widget tienne
  T.ok("widget ramené dans la grille 12 × 8, taille minimale respectée", r.w0.type === "consigne" && r.w0.w === 12 && r.w0.h === 1 && r.w0.x === 0 && r.w0.y === 0, JSON.stringify(r.w0));
  T.ok("réglages inconnus d'un widget gardés", r.w0.reglages.futur === 1);
  T.ok("ids en double remplacés", r.ids);
  // 4. écriture + rechargement
  r = await ev(`localStorage.clear();const d=D.charger();const c=D.nouvelleClasse("11CO");c.eleves=["Ana","Ben"];const s=D.nouveauScreen("Mardi");s.minute=true;s.gardes.push(D.nouveauWidget("horloge",9,0,3,2));s.etapes[0].widgets.push(D.nouveauWidget("minuteur",0,0,6,3,{source:"etape"}));s.etapes.push(D.nouvelleEtape("Bilan",300));c.screens.push(s);d.classes.push(c);return D.enregistrer(d)`);
  T.ok("enregistrer renvoie vrai", r === true, r);
  await p.goto(U + "?recharge", { wait: 900 });
  r = await ev(`const d=D.charger();const s=d.classes[0].screens[0];return {nom:d.classes[0].nom,el:d.classes[0].eleves.length,min:s.minute,g:s.gardes[0].type,e:s.etapes.length,w:s.etapes[0].widgets[0].reglages.source,v:JSON.parse(localStorage.getItem(D.CLES.donnees)).version}`);
  T.ok("après rechargement : données intactes", r.nom === "11CO" && r.el === 2 && r.min === true && r.g === "horloge" && r.e === 2 && r.w === "etape" && r.v === 1, JSON.stringify(r));
  // 5. copie de screen
  r = await ev(`const d=D.charger();const s=d.classes[0].screens[0];const c=D.copieScreen(s);return {diff:c.id!==s.id&&c.gardes[0].id!==s.gardes[0].id&&c.etapes[0].id!==s.etapes[0].id&&c.etapes[0].widgets[0].id!==s.etapes[0].widgets[0].id,same:c.titre===s.titre&&c.etapes.length===s.etapes.length,indep:(c.etapes[0].widgets[0].reglages.source="x",s.etapes[0].widgets[0].reglages.source)}`);
  T.ok("copie d'un screen : nouveaux ids, contenu identique, indépendante", r.diff && r.same && r.indep === "etape", JSON.stringify(r));
  // 6. version future
  r = await ev(`const brut=JSON.stringify({version:99,classes:[{nom:"X"}],nouveauChamp:1});localStorage.setItem(D.CLES.donnees,brut);const d=D.charger();const ok=D.enregistrer(d);return {ro:D.etat.lectureSeule,ok,intact:localStorage.getItem(D.CLES.donnees)===brut,c:d.classes[0].nom}`);
  T.ok("version plus récente : lue, jamais écrasée", r.ro && r.ok === false && r.intact && r.c === "X", JSON.stringify(r));
  // 7. présents du jour
  r = await ev(`localStorage.clear();D.enregistrerPresents({classes:{c1:["Ana","Ana","Ben"]}});const a=D.chargerPresents();localStorage.setItem(D.CLES.presents,JSON.stringify({date:"2000-01-01",classes:{c1:["Ana"]}}));const b=D.chargerPresents();localStorage.setItem(D.CLES.presents,"}{");const c=D.chargerPresents();return {a:a.classes.c1,ad:a.date===D.aujourdhui(),b:Object.keys(b.classes).length,c:Object.keys(c.classes).length}`);
  T.ok("présents du jour gardés, dédoublonnés", JSON.stringify(r.a) === '["Ana","Ben"]' && r.ad, JSON.stringify(r));
  T.ok("présents d'un autre jour ou corrompus → remis à zéro", r.b === 0 && r.c === 0, JSON.stringify(r));
  // 8. initiales, clés
  r = await ev(`return [D.initiales("Marie-Lou"),D.initiales("Noé"),D.initiales("")]`);
  T.ok("initiales", JSON.stringify(r) === '["M.L.","N.",""]', JSON.stringify(r));
  r = await ev(`localStorage.clear();const d=D.charger();d.classes.push(D.nouvelleClasse("A"));D.enregistrer(d);D.enregistrerPresents({classes:{}});return Object.keys(localStorage).filter(k=>k.indexOf("pl-screen-")!==0)`);
  T.ok("seules des clés pl-screen- sont écrites", Array.isArray(r) && r.length === 0, JSON.stringify(r));
  T.ok("0 erreur console à la fin", p.errors.length === 0, JSON.stringify(p.errors));
});
// stockage indisponible : file:// avec localStorage bloqué n'est pas simulable simplement ; on teste un localStorage qui lève
await withChrome(async (p) => {
  await p.goto(U, { wait: 900 });
  const r = await p.ev(`(()=>{const D=window.PLScreenDonnees;const g=Storage.prototype.getItem,s=Storage.prototype.setItem;Storage.prototype.getItem=function(){throw new Error("bloqué")};Storage.prototype.setItem=function(){throw new Error("plein")};let out;try{const d=D.charger();out={c:d.classes.length,ok:D.enregistrer(d),p:D.enregistrerPresents({classes:{}}),pr:D.chargerPresents().date===D.aujourdhui(),st:D.etat.stockage}}catch(e){out={plante:String(e)}}Storage.prototype.getItem=g;Storage.prototype.setItem=s;return out})()`);
  T.ok("stockage qui lève : aucun plantage, écriture refusée proprement", r.c === 0 && r.ok === false && r.p === false && r.pr && r.st === false, JSON.stringify(r));
});
T.fin();
