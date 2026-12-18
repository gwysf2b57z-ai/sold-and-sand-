/* Sold und Stahl – Frühspiel-Bogen (js/64)
 * Befund (Bot-Messung dev/sog-messung.js): 2–3 von 4 Kompanien vor Tag 25 ausgelöscht,
 * oft im leichtesten Auftrag oder durch Krisenbanden; erste Stufe oft erst an Tag 7.
 * Sanfte Hilfe nur für die ersten Tage und Stufen, das Spätspiel bleibt unverändert:
 *  a) Grünschnabel-Eifer: mehr EP für Söldner unter Stufe 4 (gainXp-Schicht).
 *  b) Gegner gegen eine kleine Kompanie in den ersten Tagen etwas schwächer (unitFromFoe-Schicht).
 *  c) Keine Krise und keine Erzfeind-Jagdtrupps, solange die Kompanie früh und klein ist.
 * Hängt sich an Ketten aus js/08, js/23, js/02, js/40, js/44, js/55 – ruft beim Laden nichts auf.
 */

/** Stellschrauben des Frühspiel-Bogens. */
const FRUEH={
  eifer:{1:1.6,2:1.4,3:1.2},  // EP-Faktor je Stufe (ab Stufe 4: 1)
  tage:12,                     // Gegner schwächer bis vor diesen Tag
  stufeUnter:3,                // „kleine Kompanie“: Ø-Stufe der Eingesetzten darunter
  leben:.85,                   // Faktor auf Leben gegnerischer Einheiten
  treffer:.88,                 // Faktor auf Nah-/Fernkampfwert gegnerischer Einheiten
  krisenAb:15,                 // Krise und Jagdtrupps frühestens ab diesem Tag (bei kleiner Kompanie)
};

/** Ø-Stufe der Kompanie; nutzt kompStufe aus js/44, sonst Ersatzrechnung. */
function fruehStufe(){
  if(typeof kompStufe==='function')return kompStufe();
  const d=(S.roster||[]).filter(m=>m.deployed);return d.length?d.reduce((a,m)=>a+(m.lvl||1),0)/d.length:2}
/** Ist die Kompanie noch früh und klein? (Grenztag als Parameter) */
function fruehKlein(bisTag){return !!(S&&S.day<bisTag&&fruehStufe()<FRUEH.stufeUnter)}

/* ---------- a) Grünschnabel-Eifer ---------- */
const gainXp__64_vor=gainXp;
function gainXp__64(m,x,ups){
  try{if(m&&typeof x==='number'&&x>0){const f=FRUEH.eifer[m.lvl||1];if(f&&f!==1)x=Math.round(x*f)}}
  catch(e){errLog('fruehspiel',String(e),'gainXp')}
  return gainXp__64_vor.call(this,m,x,ups)}
gainXp=gainXp__64;

/* ---------- b) Schwächere Gegner gegen eine kleine Kompanie ---------- */
const unitFromFoe__64_vor=unitFromFoe;
function unitFromFoe__64(k){const u=unitFromFoe__64_vor.apply(this,arguments);
  try{const f=FOES[k]||{};
    if(u&&!f.boss&&fruehKlein(FRUEH.tage)){
      const hp=Math.max(1,Math.round(u.hpMax*FRUEH.leben));u.hp=Math.min(u.hp,hp);u.hpMax=hp;
      u.ms=Math.round(u.ms*FRUEH.treffer);u.rs=Math.round(u.rs*FRUEH.treffer);u.frueh=true}
  }catch(e){errLog('fruehspiel',String(e),'unitFromFoe')}
  return u}
unitFromFoe=unitFromFoe__64;

/* ---------- c) Krise und Jagdtrupps nicht zu früh ---------- */
const startCrisis__64_vor=startCrisis;
function startCrisis__64(){
  try{if(fruehKlein(FRUEH.krisenAb))return}catch(e){errLog('fruehspiel',String(e),'startCrisis')}
  return startCrisis__64_vor.apply(this,arguments)}
startCrisis=startCrisis__64;

/* Ungezwungene Erzfeind-Bande (nemDay): früh nur als Gefolge, nicht als Jagdtrupp.
 * Ein erzwungener Aufbruch (Köder, Verschleppung) bleibt unverändert. */
const nemSpawnBand__64_vor=nemSpawnBand;
function nemSpawnBand__64(n,force){
  let met=null;
  try{if(!force&&n&&n.met>0&&fruehKlein(FRUEH.krisenAb)){met=n.met;n.met=0}}catch(e){errLog('fruehspiel',String(e),'nemSpawnBand')}
  try{return nemSpawnBand__64_vor.apply(this,arguments)}
  finally{if(met!=null)n.met=met}}
nemSpawnBand=nemSpawnBand__64;
