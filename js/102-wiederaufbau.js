/* ================= v77: Neues Banner (Wiederaufbau) =================
   Sog-Lücke (Messbot, 3×60 Tage, v76): Nach einem schweren Rückschlag füllt die Kompanie mit
   Stufe-1-Rekruten auf, trifft aber weiter auf Gegner, die zum Kalender passen. Folge: Rückzug
   auf Rückzug, 20–24 Tage ohne jede Belohnung, oft bis zur Auslöschung.
   Solange die Kompanie deutlich unter ihrer früheren Stärke steht, hilft „Neues Banner“:
    a) Neue lernen schneller: Söldner unter der alten Stärke bekommen mehr EP.
    b) Gewöhnliche Gegner nehmen euch weniger ernst (Leben/Treffer etwas geringer) und
       kommen höchstens so zahlreich wie eure Eingesetzten. Nicht bei Krise, Aschenwende,
       Wagnis, Erzfeinden und Anführern.
    c) Sichtbar in der Zielleiste mit Fortschritt bis „Die Kompanie steht wieder“.
   Kein Druck, kein Verlust: rein unterstützend, endet von selbst. Zähler S.nb102n. */
const NB102={
  abSpitze:4,      // erst wenn die Kompanie einmal mindestens diese Ø-Stufe hatte
  start:.6,        // aktiv, wenn Ø-Stufe ≤ Spitze × start
  ende:.75,        // vorbei, wenn Ø-Stufe ≥ Spitze × ende (Abstand verhindert Flackern)
  ep:1.5,          // EP-Faktor für Söldner unter der Ziel-Stufe
  leben:.85, treffer:.88,
  deckelMin:2      // mindestens so viele Gegner bleiben
};
/** Ø-Stufe der Eingesetzten (kompStufe aus js/44). */
function nb102Stufe(){try{return typeof kompStufe==='function'?kompStufe():2}catch(e){errLog('neuesbanner',String(e),'stufe');return 2}}
/** Ziel-Stufe, ab der „Neues Banner“ endet. */
function nb102Ziel(){return Math.round(((S&&S.nb102&&S.nb102.spitze)||0)*NB102.ende*10)/10}
/** Zustand pflegen und zurückgeben, ob die Hilfe gerade wirkt. */
function nb102Aktiv(){try{if(!S||!(S.roster||[]).length)return false;const z=S.nb102||(S.nb102={spitze:0,an:false});
  const st=nb102Stufe();if(!z.an&&st>z.spitze)z.spitze=Math.round(st*10)/10;
  if(z.spitze<NB102.abSpitze)return false;
  if(!z.an&&st<=z.spitze*NB102.start){z.an=true;z.seit=S.day;try{chron('Unter einem neuen Banner sammelt sich die Kompanie. Die Alten lehren die Jungen.')}catch(e){errLog('neuesbanner',String(e),'chron')}}
  else if(z.an&&st>=z.spitze*NB102.ende){z.an=false;S.nb102n=(S.nb102n||0)+1;z.fertig=true;
    try{chron('Die Kompanie steht wieder. Das neue Banner hat sich bewährt.')}catch(e){errLog('neuesbanner',String(e),'chron2')}
    try{if(typeof toast==='function')toast('Die Kompanie steht wieder!')}catch(e){errLog('neuesbanner',String(e),'toast')}}
  return z.an}catch(e){errLog('neuesbanner',String(e),'aktiv');return false}}
/** Gilt die Gegner-Hilfe für diesen Auftrag? */
function nb102FuerKampf(c){return !!(c&&!c.crisis&&!c.ash&&!c.wag67&&nb102Aktiv())}

/* a) Neue lernen schneller */
const gainXp__102_vor=gainXp;
function gainXp__102(m,x,ups){
  try{if(m&&typeof x==='number'&&x>0&&nb102Aktiv()&&(m.lvl||1)<nb102Ziel())x=Math.round(x*NB102.ep)}
  catch(e){errLog('neuesbanner',String(e),'gainXp')}
  return gainXp__102_vor.call(this,m,x,ups)}
gainXp=gainXp__102;

/* b) Gegnerzahl deckeln */
const startBattle__102_vor=startBattle;
function startBattle__102(contract){const args=Array.prototype.slice.call(arguments);
  try{if(contract&&Array.isArray(contract.foes)&&nb102FuerKampf(contract)){
    const n=Math.max(NB102.deckelMin,(S.roster||[]).filter(m=>m.deployed).length||S.roster.length);
    if(contract.foes.length>n){const boss=contract.foes.filter(k=>FOES[k]&&FOES[k].boss),rest=contract.foes.filter(k=>!(FOES[k]&&FOES[k].boss));
      const neu=boss.concat(rest).slice(0,Math.max(n,boss.length));args[0]=Object.assign({},contract,{foes:neu,nb102:contract.foes.length-neu.length})}}}
  catch(e){errLog('neuesbanner',String(e),'startBattle')}
  return startBattle__102_vor.apply(this,args)}
startBattle=startBattle__102;

/* b) Gegner etwas schwächer */
const unitFromFoe__102_vor=unitFromFoe;
function unitFromFoe__102(k){const u=unitFromFoe__102_vor.apply(this,arguments);
  try{const f=FOES[k]||{};if(u&&!f.boss&&!u.nem&&!u.frueh&&B&&nb102FuerKampf(B.contract)){
    const hp=Math.max(1,Math.round(u.hpMax*NB102.leben));u.hp=Math.min(u.hp,hp);u.hpMax=hp;
    u.ms=Math.round(u.ms*NB102.treffer);u.rs=Math.round(u.rs*NB102.treffer);u.nb102=true}}
  catch(e){errLog('neuesbanner',String(e),'unitFromFoe')}
  return u}
unitFromFoe=unitFromFoe__102;

/* c) Zielleiste */
if(typeof zlQuelle59==='function')zlQuelle59(()=>{if(!nb102Aktiv())return[];const st=nb102Stufe(),z=nb102Ziel();
  return[{id:'nb102',stufe:0,sym:'⚑',art:'nb',txt:`<b>Neues Banner</b> · bis Ø-Stufe ${String(z).replace('.',',')}`,tip:`Neue lernen ${String(NB102.ep).replace('.',',')}× schneller, gewöhnliche Gegner nehmen euch weniger ernst.`,
    a:Math.round(st*10),b:Math.max(1,Math.round(z*10)),einh:'',erreicht:'Die Kompanie steht wieder'}]});
{const _sx=window.SOG_EXTRA;window.SOG_EXTRA=()=>(_sx?_sx():0)+((typeof S!=='undefined'&&S&&S.nb102n)||0)}
