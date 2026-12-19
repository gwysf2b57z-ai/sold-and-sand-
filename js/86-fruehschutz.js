/* Sold und Stahl – Frühschutz gegen Wolfs-Auslöschung (js/86)
 * Befund (dev/kampagne.js, dev/fruehwolf.js): Kompanien gingen an Tag 4–6 in Wolfskämpfen unter
 * („Wölfe an der Weide“ aus js/48, „Wolfsrudel“-Banden aus js/29, Saga-Rudel aus js/13).
 * Ein Wolfskampf ist meist zu gewinnen, kostet einen Trupp von drei Stufe-1-Leuten aber oft einen
 * Toten; dazu jagt jede Bande im Umkreis von 5 Feldern die Kompanie (moveBands, 65 %).
 * Nur solange die Kompanie früh und klein ist (Ø-Stufe < FRUEH.stufeUnter, js/64):
 *  a) Wolfsdeckel: nie mehr Wölfe als eingesetzte Söldner minus FS86.abzug (bis Tag FS86.tage).
 *  b) Junge Wölfe beißen schwächer (Faktor FS86.biss auf Nahkampfschaden).
 *  c) Wolfsrudel-Banden jagen nicht (Schritte auf die Kompanie zu werden zurückgenommen).
 *  d) „Der Hirte und die Wölfe“ bietet einen Ausweg ohne Kampf und ohne Strafe.
 * Krisen-, Erzfeind- und Boss-Kämpfe bleiben unverändert. Hängt sich an Ketten aus js/23, js/29,
 * js/48 – ruft beim Laden nichts aus späteren Dateien auf. FS86.aus=true schaltet alles ab (Messung).
 */

/** Stellschrauben des Frühschutzes. */
const FS86={
  aus:false,       // nur für Messungen (dev/fruehwolf.js)
  tage:15,         // Deckel und Biss gelten vor diesem Tag
  abzug:1,         // höchstens (eingesetzte Söldner − abzug) Wölfe
  mindest:1,       // aber mindestens so viele Wölfe
  biss:.8,         // Faktor auf Nahkampfschaden früher Wölfe
  tier:'wolf',     // betroffener Gegnertyp
};

/** Gilt der Schutz gerade? (bisTag optional; ohne Tagesgrenze nur die Stufe) */
function fs86Aktiv(bisTag){
  try{if(FS86.aus||!S||!(S.roster||[]).length)return false;
    if(bisTag!=null&&!(S.day<bisTag))return false;
    return fruehStufe()<FRUEH.stufeUnter}
  catch(e){errLog('fruehschutz',String(e&&e.message||e),'aktiv');return false}}

/** Kappt die Wölfe einer Gegnerliste auf die Truppgröße; gibt eine neue Liste zurück. */
function fs86Deckel(foes,trupp){
  if(!Array.isArray(foes))return foes;
  const max=Math.max(FS86.mindest,trupp-FS86.abzug);let n=0;
  return foes.filter(k=>k!==FS86.tier||++n<=max)}

/* ---------- a) + b) Wolfsdeckel und schwächerer Biss ---------- */
const startBattle__86_vor=startBattle;
function startBattle__86(contract){
  const args=Array.prototype.slice.call(arguments);
  try{if(contract&&Array.isArray(contract.foes)&&!contract.crisis&&!contract.ash&&fs86Aktiv(FS86.tage)){
      const trupp=(S.roster||[]).filter(m=>m.deployed).length||S.roster.length;
      const neu=fs86Deckel(contract.foes,trupp);
      if(neu.length<contract.foes.length){args[0]=Object.assign({},contract,{foes:neu,fs86:contract.foes.length-neu.length});
        chron('Ein Teil des Rudels bleibt im Unterholz zurück.')}}}
  catch(e){errLog('fruehschutz',String(e&&e.message||e),'startBattle')}
  return startBattle__86_vor.apply(this,args)}
startBattle=startBattle__86;

const unitFromFoe__86_vor=unitFromFoe;
function unitFromFoe__86(k){const u=unitFromFoe__86_vor.apply(this,arguments);
  try{if(u&&k===FS86.tier&&fs86Aktiv(FS86.tage)){u.md=Math.max(1,Math.round(u.md*FS86.biss));u.fs86=true}}
  catch(e){errLog('fruehschutz',String(e&&e.message||e),'unitFromFoe')}
  return u}
unitFromFoe=unitFromFoe__86;

/* ---------- c) Wolfsrudel jagen nicht ---------- */
function fs86Wolfsbande(b){return !!(b&&!b.crisis&&!b.war&&b.nem==null&&Array.isArray(b.foes)&&b.foes.length&&b.foes.every(k=>k===FS86.tier))}
const moveBands__86_vor=moveBands;
function moveBands__86(){let alt=null;
  try{if(fs86Aktiv()&&S.party)alt=(S.bands||[]).filter(fs86Wolfsbande).map(b=>[b,b.c,b.r,hdist(b.c,b.r,S.party.c,S.party.r)])}
  catch(e){errLog('fruehschutz',String(e&&e.message||e),'moveBands vor')}
  const r=moveBands__86_vor.apply(this,arguments);
  try{if(alt)for(const[b,c,rr,d]of alt)if(hdist(b.c,b.r,S.party.c,S.party.r)<d){b.c=c;b.r=rr}}
  catch(e){errLog('fruehschutz',String(e&&e.message||e),'moveBands nach')}
  return r}
moveBands=moveBands__86;

/* ---------- d) Ausweg beim Hirten ---------- */
const FS86_AUSWEG={t:'Feuer entfachen und die Wölfe vertreiben',a:'list',fs86:true,ok:()=>fs86Aktiv(),
  run:n=>'Die Kompanie schürt Feuer rund um die Weide und schlägt auf Töpfe. Die Wölfe heulen in der Ferne und ziehen weiter. Der Hirte nickt nur müde.'};
try{const h=(typeof WEGE!=='undefined'&&Array.isArray(WEGE))?WEGE.find(w=>w&&w.id==='hirte'):null;
  if(h&&Array.isArray(h.o)&&!h.o.some(o=>o.fs86))h.o.splice(1,0,FS86_AUSWEG)}
catch(e){errLog('fruehschutz',String(e&&e.message||e),'Ausweg')}
