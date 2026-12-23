'use strict';
/* Sold und Stahl – Schwierigkeit nach echter Stärke (Teil 341, v98)
   Befund (Messung v96 gegen v97, 23.12.2026):
   1) Seit v97 bringt eine Stufe das Anderthalbfache, die Gegner zählten aber weiter nur Stufen und wuchsen zu langsam mit.
      Stufen seit v97 zählen für sie deshalb anderthalbfach (js/08 merkt sie in m.st97). Alte Stufen zählen wie bisher.
   2) Schadensboni (Talente, Laufbahn, legendäre Waffe, Schmied, Runen) multiplizieren sich bis zum Sechsfachen. Was über eine
      freie Grenze hinausgeht, wirkt nur noch zum Teil.
   3) Eingespielte Kompanien liegen weit über dem Üblichen, und nichts antwortete darauf. Mit wachsendem Ruhm wappnen sich
      die Gegner auf gefährlichem Boden, höchstens so weit, wie der Vorsprung der Kompanie trägt. Neue Kompanien merken nichts. */

/** Stellschrauben (Schwierigkeit). */
const SW341={
  stufe97:1.5,        // so viel zählt eine Stufe, die seit v97 erspielt wurde
  schadenFrei:1.75,   // bis zu diesem Vielfachen des Waffenschadens wirken Boni voll
  schadenRest:.5,     // Anteil dessen, was darüber hinausgeht
  abGefahr:3,         // ab dieser Gefahrenstufe wappnen sich gewöhnliche Gegner
  leben:.35,ruestung:.2,wucht:.25,wert:6, // je Punkt Wappnung: Anteil mehr Leben, Rüstung, Schaden; Punkte auf Angriff (Abwehr die Hälfte)
  hoechst:2.5,        // stärkste Wappnung
  ruhm:[150,1500],    // Ruhm, ab dem sich Gegner wappnen, und Ruhm für die volle Wappnung
  ueblich:[57,4],     // üblicher Angriffswert einer Kompanie: Grundwert und Zuwachs je Stufe (gemessen)
  vorsprungVoll:30,   // Vorsprung, der die volle Wappnung zulässt
  auftrag:.85,        // Anteil bei gewöhnlichen Aufträgen und Banden
  asche:.35,          // Asche misst sich schon an Stufe und Talenten, daher nur dieser Anteil
  wagnis:1.2,         // Wagnis sucht der Spieler sich aus, dort darf es härter sein
};

/** Stufe, wie die Gegner sie zählen. */
function zaehlStufe341(m){return (m.lvl||1)+(SW341.stufe97-1)*(m.st97||0)}

/** Angriffswert, um den die Kompanie über dem liegt, was für ihre Stufe üblich ist. Ausrüstung zählt nicht mit. */
function vorsprung341(){const d=(S&&S.roster||[]).filter(m=>m.deployed).slice(0,MAX_DEP);if(!d.length)return 0;
  return d.reduce((a,m)=>{const e=eff(m);return a+Math.max(e.ms,e.rs)-SW341.ueblich[0]-SW341.ueblich[1]*zaehlStufe341(m)},0)/d.length}
/** Wappnung der Gegner von 0 bis SW341.hoechst: wächst mit dem Ruhm, aber nie weiter, als der Vorsprung der Kompanie trägt.
    Nach einem Rückschlag lässt sie so von selbst nach. Bessere Ausrüstung erhöht sie nicht und lohnt sich deshalb immer. */
function wappnung341(){const h=SW341.hoechst,[ab,voll]=SW341.ruhm;const ruhm=h*Math.sqrt(clamp(((S&&S.renown||0)-ab)/(voll-ab),0,1));
  return ruhm>0?clamp(h*vorsprung341()/SW341.vorsprungVoll,0,ruhm):0}

/** Dämpft übergroße Schadensboni der eigenen Leute. D = Schaden nach allen Boni, w = Waffe. */
function schadenDaempfen341(D,w){const mitte=w?(w.min+w.max)/2:0;if(!(mitte>0))return D;const frei=mitte*SW341.schadenFrei;
  return D>frei?Math.round(frei+(D-frei)*SW341.schadenRest):D}

const unitFromFoe__341_vor=unitFromFoe;
/** Schicht 341: Gegner wappnen sich gegen eine berühmte, überlegene Kompanie. */
function unitFromFoe__341(k){const u=unitFromFoe__341_vor.apply(this,arguments);
  try{const c=B&&B.contract||{},asche=!!(FOES[k]||{}).ash;let r=0;
    if(asche)r=wappnung341()*SW341.asche;else if(c.wag67)r=wappnung341()*SW341.wagnis;else if(FOE_TIER>=SW341.abGefahr)r=wappnung341()*SW341.auftrag;
    if(u&&r>0){const p=Math.round(r*SW341.wert);u.hp=u.hpMax=Math.round(u.hpMax*(1+r*SW341.leben));u.armor=u.armorMax=Math.round(u.armorMax*(1+r*SW341.ruestung));
      u.ms+=p;u.rs+=p;u.md+=Math.round(p/2);u.rd+=Math.round(p/2);u.wucht341=1+r*SW341.wucht;u.wa341=r}}
  catch(e){errLog('schwierigkeit',String(e&&e.message||e),'unitFromFoe__341')}
  return u}
unitFromFoe=unitFromFoe__341;

const applyDamage__341_vor=applyDamage;
function applyDamage__341(t,D,w){const a=LEG_ATK;if(a&&a.wucht341&&a.side==='e'&&t&&t.side!=='e')D=Math.round(D*a.wucht341);return applyDamage__341_vor.call(this,t,D,w)}
applyDamage=applyDamage__341;

const startBattle__341_vor=startBattle;
function startBattle__341(){const r=startBattle__341_vor.apply(this,arguments);
  try{if(B&&B.units&&B.units.some(u=>u.side==='e'&&u.wa341>=.3))addLog('Eure Taten sind bekannt. Diese Feinde haben sich gewappnet.','sys')}catch(e){errLog('schwierigkeit',String(e&&e.message||e),'startBattle__341')}
  return r}
startBattle=startBattle__341;
