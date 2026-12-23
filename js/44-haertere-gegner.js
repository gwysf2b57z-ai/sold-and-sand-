'use strict';
/* Sold und Stahl – Härtere Gegner (Teil 44, v62)
   Meiks Auswahl aus dem Schwierigkeits-Test vom 10.12.2026:
   1 Gegner wachsen mit der Kompanie-Stufe · 3 Fähigkeiten für normale Gegner · 4 klügere Gegner-KI
   5 Drill begrenzt · 6 Rückzug mit Folgen · 8 Elite-Gegner auf Gefahr 5 und 6
   Alle Stellschrauben stehen gesammelt in HART. */

/** Stellschrauben der Schwierigkeit (Daten statt verstreuter Zahlen). */
const HART={
  stufeAb:2,          // ab dieser Ø-Stufe der Kompanie wachsen Gegner mit
  jeStufe:1,          // Wertezuwachs der Gegner je Ø-Stufe darüber (Angriff, Leben); Abwehr die Hälfte
  bossAnteil:.6,      // Anführer wachsen nur zu diesem Anteil mit
  eliteAb:5,          // Gefahrenstufe, ab der Elite-Gegner auftauchen
  eliteChance:{5:.3,6:.5},
  elite:{ms:12,rs:12,md:6,rd:6,hp:25,armor:1.25,mor:15,xp:2},
  faehigAb:2,         // Gefahrenstufe, ab der normale Gegner Fähigkeiten nutzen
  faehigPause:2,      // Wuchtschlag/Gezielter Schuss nur alle so viele Runden
  wall:{guard:15,ap:4},
  ruf:{hit:6,mor:10,ap:3,weite:4},
  drill:{alleTage:3,kostenJeStufe:10,ab5:.5,ab8:.25},
  rueckzug:{zurueck:.35,ruf:-6,moral:10,tage:3},
};

/** Durchschnittsstufe der eingesetzten Söldner (höchstens MAX_DEP). */
function kompStufe(){const d=(S.roster||[]).filter(m=>m.deployed).slice(0,MAX_DEP);return d.length?d.reduce((a,m)=>a+(m.lvl||1),0)/d.length:2}
/** Wertezuwachs der Gegner durch die Stärke der Kompanie (Punkt 1). */
function kompZuwachs(){const d=(S.roster||[]).filter(m=>m.deployed).slice(0,MAX_DEP);const st=d.length?d.reduce((a,m)=>a+zaehlStufe341(m),0)/d.length:kompStufe();return Math.round(Math.max(0,st-HART.stufeAb)*HART.jeStufe)}

/* ---------- 1 + 8: Gegner wachsen mit, Elite auf hoher Gefahr ---------- */
const unitFromFoe__44_vor=unitFromFoe;
function unitFromFoe__44(k){const u=unitFromFoe__44_vor.apply(this,arguments);
  try{const f=FOES[k]||{};let s=kompZuwachs();if(f.boss)s=Math.round(s*HART.bossAnteil);
    if(s>0){u.ms+=s;u.rs+=s;u.md+=Math.round(s/2);u.rd+=Math.round(s/2);u.hp+=s;u.hpMax+=s;u.kz=s}
    const ch=HART.eliteChance[Math.min(6,FOE_TIER)]||0;
    if(!f.boss&&FOE_TIER>=HART.eliteAb&&k!=='wolf'&&Math.random()<ch){const E=HART.elite;
      u.elite=true;u.vet=true;u.ms+=E.ms;u.rs+=E.rs;u.md+=E.md;u.rd+=E.rd;u.hp+=E.hp;u.hpMax+=E.hp;
      u.armor=Math.round(u.armor*E.armor);u.armorMax=u.armor;u.morale=Math.min(100,(u.morale||55)+E.mor);u.xp=Math.round((u.xp||15)*E.xp);
      u.name=f.name+' (Elite)';u.short=f.name[0]}
  }catch(e){errLog&&errLog('schwierigkeit',String(e),'unitFromFoe')}
  return u}
unitFromFoe=unitFromFoe__44;

const startBattle__44_vor=startBattle;
function startBattle__44(){const r=startBattle__44_vor.apply(this,arguments);
  try{if(B&&B.units){const e=B.units.filter(u=>u.side==='e');const s=Math.max(0,...e.map(u=>u.kz||0)),el=e.filter(u=>u.elite).length;
    if(s>0)addLog(`Der Ruf der Kompanie eilt ihr voraus: Die Feinde sind gewappnet (+${s} auf ihre Werte).`,'sys');
    if(el)addLog(`${el} ${el>1?'Elitekämpfer stehen':'Elitekämpfer steht'} in den feindlichen Reihen.`,'sys')}}catch(e){}
  return r}
startBattle=startBattle__44;

/* ---------- 3: Fähigkeiten für normale Gegner ---------- */
const istGegner=u=>u&&u.side==='e'&&u.nem==null&&!!u.foe;
const faehigAktiv=u=>istGegner(u)&&FOE_TIER>=HART.faehigAb;
/** Anführer, die einmal je Kampf zum Sammeln rufen. */
const rufer=u=>{const f=FOES[u.foe]||{};return !!f.boss||u.foe==='hauptmann'||u.foe==='raubritter'||u.elite};
/** Welche Angriffs-Fähigkeit ein Gegner nutzt: Gezielter Schuss (Fernkampf) oder Wuchtschlag (schwere Nahkampfwaffe). */
function gegnerAngriff(u,t){const w=WEAPONS[u.weapon];if(!w||w.natural||w.mdef)return null;
  if(!u.vet&&!u.elite&&!(FOES[u.foe]||{}).boss)return null; // nur Erfahrene, Elite und Anführer
  if(u.abNext&&B.round<u.abNext)return null;
  if(apCost(u)*2<=u.ap)return null; // zwei normale Hiebe sind besser
  const ab=w.ranged?{...ABIL.aim,key:'aim',name:'Gezielter Schuss'}:{...ABIL.smash,key:'smash',name:'Wuchtschlag'};
  if(u.ap<apCost(u,ab)||!canHit(u,u.c,u.r,t,ab))return null;
  if(hitChance(u,t,ab).chance<35)return null;return ab}

const doAttack__44_vor=doAttack;
async function doAttack__44(a,t,abil){
  if(!abil&&faehigAktiv(a)&&t&&!B.over){try{const ab=gegnerAngriff(a,t);if(ab){float(a,ab.name,'#e3b866',.9,1);a.abNext=B.round+HART.faehigPause;abil=ab}}catch(e){}}
  return doAttack__44_vor.call(this,a,t,abil)}
doAttack=doAttack__44;

const hitChance__44_vor=hitChance;
function hitChance__44(a,t,abil){const r=hitChance__44_vor.apply(this,arguments);
  try{if(B&&a&&a.rufBis>=B.round){r.mods.push(['Sammelruf',HART.ruf.hit]);r.chance=clamp(r.chance+HART.ruf.hit,5,95)}}catch(e){}
  return r}
hitChance=hitChance__44;

/** Schildwall und Sammelruf zu Beginn des gegnerischen Zugs. */
function gegnerVorZug(u){
  const P=foesOf(u),adj=P.filter(f=>udist(f,u)===1).length,w=WEAPONS[u.weapon]||{};
  if(rufer(u)&&!u.rufDa&&u.ap>=HART.ruf.ap+2){const al=alive('e').filter(x=>x!==u&&udist(x,u)<=HART.ruf.weite);
    if(al.length>=2){u.rufDa=true;u.ap-=HART.ruf.ap;[u,...al].forEach(x=>{x.rufBis=B.round+1;changeMorale(x,HART.ruf.mor)});
      float(u,'Sammelruf!','#e3b866',1,1);addLog(`${u.name} brüllt einen Sammelruf: Die Seinen schlagen entschlossener zu.`,'sys')}}
  if(w.mdef&&!u.guard&&u.ap>=HART.wall.ap+apCost(u)&&(adj>=2||(adj>=1&&u.hp<u.hpMax*.5))){
    u.guard=HART.wall.guard;u.ap-=HART.wall.ap;float(u,'Schildwall','#9cc3d8',.9,1);addLog(`${u.name} geht hinter den Schild (+${HART.wall.guard} Abwehr).`,'sys')}
}

/* ---------- 4: Klügere Gegner-KI ---------- */
const targetValue__44_vor=targetValue;
function targetValue__44(u,t){const v=targetValue__44_vor.apply(this,arguments);
  try{if(!istGegner(u)||!t)return v;let b=0;
    b+=(1-t.hp/Math.max(1,t.hpMax))*15;                               // Verwundete erledigen
    if(WEAPONS[t.weapon]&&WEAPONS[t.weapon].ranged)b+=10;               // Schützen zuerst
    if(t.ref&&mercAbils(t).includes('heal'))b+=8;                       // Feldscher ausschalten
    b+=B.units.filter(x=>!x.dead&&x!==u&&team(x)===team(u)&&udist(x,t)===1).length*5; // dort angreifen, wo schon Verbündete stehen
    if(t.guard)b-=6;return v+b}catch(e){return v}}
targetValue=targetValue__44;

/** Kann u in diesem Zug noch zuschlagen (am Platz oder nach einer Bewegung)? */
function kannZuschlagen(u){const w=WEAPONS[u.weapon],F=foesOf(u);if(F.some(f=>canHit(u,u.c,u.r,f)))return true;
  for(const[k,v]of reach(u)){if(!v.prev||u.ap-v.cost<apCost(u))continue;const[c,r]=unkey(k);if(F.some(f=>canHit(u,c,r,f)))return true}return false}
/** Vorpreschen vermeiden: In den ersten Runden wartet, wer seinen Leuten weit voraus ist und noch nicht zuschlagen kann. */
function sollWarten(u){const w=WEAPONS[u.weapon];if(!w||w.ranged||B.round>2)return false;
  const P=foesOf(u);if(!P.length)return false;const dn=x=>Math.min(...P.map(f=>udist(f,x)));
  const al=alive('e').filter(x=>x!==u&&!WEAPONS[x.weapon].ranged);if(!al.length)return false;
  const ds=al.map(dn).sort((a,b)=>a-b),med=ds[ds.length>>1];
  return dn(u)+2<=med&&!kannZuschlagen(u)}

const runAI__44_vor=runAI;
async function runAI__44(u){
  if(istGegner(u)&&B&&!B.over&&!u.dead){
    try{if(faehigAktiv(u))gegnerVorZug(u)}catch(e){errLog&&errLog('schwierigkeit',String(e),'gegnerVorZug')}
    let warten=false;try{warten=sollWarten(u)}catch(e){}
    if(warten){B.busy=true;renderPanel();await sleep(D(250));if(!B||B.over)return;addLog(`${u.name} wartet auf die Seinen.`,'sys');B.busy=false;endTurn();return}
  }
  return runAI__44_vor.apply(this,arguments)}
runAI=runAI__44;

/* ---------- 5: Drill begrenzen ---------- */
/** Drill kostet 40 Gold je Söldner plus 10 je Stufe über 3. */
drillCost=function drillCost__44(){return S.roster.filter(m=>m.deployed).reduce((a,m)=>a+40+HART.drill.kostenJeStufe*Math.max(0,(m.lvl||1)-3),0)};
const drillFrei=()=>!S.drillTag||S.day>=S.drillTag+HART.drill.alleTage;
let DRILL_AN=false;
const gainXp__44_vor=gainXp;
function gainXp__44(m,x,ups){if(DRILL_AN&&m){const l=m.lvl||1;x=Math.round(x*(l>=8?HART.drill.ab8:l>=5?HART.drill.ab5:1))}return gainXp__44_vor.call(this,m,x,ups)}
gainXp=gainXp__44;
const townAct__44_vor=townAct;
function townAct__44(act,T){
  if(act==='drill'){if(!drillFrei())return true;const g0=S.gold;DRILL_AN=true;let r;try{r=townAct__44_vor.apply(this,arguments)}finally{DRILL_AN=false}if(S.gold<g0)S.drillTag=S.day;return r}
  return townAct__44_vor.apply(this,arguments)}
townAct=townAct__44;
const stadtPane__44_vor=stadtPane;
function stadtPane__44(T){let h=stadtPane__44_vor.apply(this,arguments);
  try{if(!drillFrei()){const n=S.drillTag+HART.drill.alleTage-S.day;h=h.replace(/<button data-act="drill"[^>]*>[^<]*<\/button>/,`<span class="muted">Die Kompanie ist noch zerschunden vom letzten Drill. Wieder möglich in ${n} Tag${n>1?'en':''}.</span>`)}
    else h=h.replace(/(<button data-act="drill"[^>]*>[^<]*)(<\/button>)/,'$1$2<p class="hint">Ab Stufe 5 bringt der Drill nur die halbe, ab Stufe 8 ein Viertel der Erfahrung. Danach 3 Tage Pause.</p>')}catch(e){}
  return h}
stadtPane=stadtPane__44;

/* ---------- 6: Rückzug mit Folgen ---------- */
const baseMorale__44_vor=baseMorale;
function baseMorale__44(m){const v=baseMorale__44_vor.apply(this,arguments);return S&&S.schmachBis&&S.day<S.schmachBis?clamp(v-HART.rueckzug.moral,20,100):v}
baseMorale=baseMorale__44;
const finishBattle__44_vor=finishBattle;
function finishBattle__44(outcome){
  if(outcome==='retreat'&&B&&!B.over){const R0=HART.rueckzug,lines=[];
    try{const c=B.contract||{};
      for(const u of B.units.filter(x=>x.side==='p'&&x.dead&&x.downed&&x.ref)){if(Math.random()<R0.zurueck){u.downed=false;lines.push(`${u.name} lag zu weit vorn und musste zurückgelassen werden.`)}}
      S.schmachBis=S.day+R0.tage;lines.push(`Die Schmach des Rückzugs drückt ${R0.tage} Tage auf die Moral (−${R0.moral}).`);
      if(!c.bandId&&!c.travAtk&&!c.travRob&&!c.event){const f=c.faction||(typeof nearestTown==='function'&&nearestTown()?nearestTown().faction:null);if(f){changeRep(f,R0.ruf);lines.push(`${house(f).name} hält wenig von Söldnern, die weichen: Ruf ${R0.ruf}.`)}}
      lines.forEach(l=>chron(l));B.hartHTML=`<ul>${lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`}catch(e){errLog&&errLog('schwierigkeit',String(e),'Rückzug')}}
  return finishBattle__44_vor.apply(this,arguments)}
finishBattle=finishBattle__44;
const showOverlay__44_vor=showOverlay;
function showOverlay__44(html,wide){try{if(B&&B.over&&B.hartHTML&&/^\s*<h2>Rückzug<\/h2>/.test(html)){const i=html.indexOf('</ul>');html=i>=0?html.slice(0,i+5)+B.hartHTML+html.slice(i+5):html.replace('</h2>','</h2>'+B.hartHTML);B.hartHTML=''}}catch(e){}
  return showOverlay__44_vor.call(this,html,wide)}
showOverlay=showOverlay__44;
