'use strict';
/* Sold und Stahl – Talentbaum: wächst mit der Spielweise (Teil 9, Reihenfolge zählt) */
/* ================= Talentbaum: wächst mit der Spielweise ================= */
const STYLES={
  reach:{name:'Zweite Reihe',what:'Angriffe über 2 Felder aus der zweiten Reihe'},
  far:{name:'Fernschuss',what:'Schüsse auf 5 oder mehr Felder'},
  near:{name:'Nahschuss',what:'Schüsse auf 3 oder weniger Felder'},
  front:{name:'Front',what:'Züge, die du direkt am Feind beendest'},
  flank:{name:'Flanke',what:'Nahkampfangriffe mit Verbündeten am Ziel'},
  breaker:{name:'Rüstung brechen',what:'Treffer mit mindestens 15 Rüstungsschaden'},
};
const TIER_NEED=[5,12,22,35,50,70,95,125,160,200];
const TREE=[
  {style:'reach',title:'Pikenier',nodes:[
    {id:'langerarm',name:'Langer Arm',desc:'+10 Treffer bei Angriffen über 2 Felder.'},
    {id:'schulter',name:'Über die Schulter',desc:'+20 % Schaden bei Angriffen über 2 Felder.'},
    {id:'pikenier',name:'Pikenier',desc:'+5 Nahkampf. Waffen mit Reichweite 2 kosten 1 AP weniger.'},
    {id:'hebel',name:'Hebelwirkung',desc:'Angriffe über 2 Felder: +20 % Rüstungsschaden.'},
    {id:'lanzenmeister',name:'Lanzenmeister',desc:'Mit Reichweite-2-Waffen: +10 Treffer und +10 % Schaden, auch auf ein Feld.'}]},
  {style:'far',title:'Scharfschütze',nodes:[
    {id:'ruhig',name:'Ruhige Hand',desc:'Malus für Entfernung halbiert.'},
    {id:'adlerauge',name:'Adlerauge',desc:'+5 Fernkampf und +1 Reichweite.'},
    {id:'sniper',name:'Scharfschütze',desc:'+25 % Schaden ab 5 Feldern Entfernung.'},
    {id:'durchschlag',name:'Durchschlag',desc:'Fernangriffe: +15 % des Schadens gehen durch die Rüstung.'},
    {id:'todesschuss',name:'Todesschuss',desc:'Fernangriffe: 15 % Chance auf doppelten Schaden.'}]},
  {style:'near',title:'Waldläufer',nodes:[
    {id:'schnell',name:'Schnellschuss',desc:'Fernangriffe kosten 1 AP weniger.'},
    {id:'kalt',name:'Kaltblütig',desc:'Darf auch neben Feinden schießen (Bedrängt −10). Ohne dieses Talent ist das unmöglich.'},
    {id:'laeufer',name:'Waldläufer',desc:'+1 Aktionspunkt und +10 Initiative.'},
    {id:'pirsch',name:'Pirschgang',desc:'Wald und Hügel kosten beim Laufen 1 AP weniger. Schüsse durch Wald: nur −5 statt −15 je Waldfeld.'},
    {id:'schatten',name:'Schatten',desc:'+10 Fernkampfabwehr und +5 Nahkampfabwehr.'}]},
  {style:'front',title:'Bollwerk',nodes:[
    {id:'fell',name:'Dickes Fell',desc:'+10 Leben.'},
    {id:'standhaft',name:'Standhaft',desc:'+5 Nahkampfabwehr und +15 Rüstung.'},
    {id:'bollwerk',name:'Bollwerk',desc:'Schaden auf Leben −20 %.'},
    {id:'eisenhaut',name:'Eisenhaut',desc:'+15 Rüstung und +10 Leben.'},
    {id:'unbeugsam',name:'Unbeugsam',desc:'Einmal pro Kampf überlebt er einen tödlichen Treffer mit 1 Leben.'}]},
  {style:'flank',title:'Meuchler',nodes:[
    {id:'gemeinsam',name:'Gemeinsam',desc:'Flankenbonus +10 statt +5 je Verbündetem.'},
    {id:'luecke',name:'Lücke finden',desc:'+15 % Schaden, wenn das Ziel flankiert ist.'},
    {id:'meuchler',name:'Meuchler',desc:'Wer einen Feind tötet, bekommt einmal pro Zug 3 AP zurück.'},
    {id:'schwachstelle',name:'Schwachstelle',desc:'+10 Treffer gegen flankierte Ziele.'},
    {id:'blutrausch',name:'Blutrausch',desc:'Jeder Kill: +10 % Schaden bis Kampfende (bis zu dreimal).'}]},
  {style:'breaker',title:'Henker',nodes:[
    {id:'wucht',name:'Schwerer Hieb',desc:'+15 % Rüstungsschaden.'},
    {id:'sprenger',name:'Kettensprenger',desc:'+10 % Schaden geht immer durch die Rüstung.'},
    {id:'henker',name:'Henker',desc:'+25 % Schaden gegen Ziele unter halbem Leben.'},
    {id:'zertruemmern',name:'Zertrümmern',desc:'Jeder Treffer senkt die Nahkampfabwehr des Ziels um 5 (bis −15).'},
    {id:'vollstrecker',name:'Vollstrecker',desc:'Ein Treffer, der das Ziel unter 20 % Leben drückt, tötet es.'}]},
  {cnt:'block',div:1,sname:'Abwehr',what:'Nahkampfangriffe abgewehrt',title:'Schildmeister',nodes:[
    {id:'parade',name:'Parade',desc:'+5 Nahkampfabwehr.'},
    {id:'gegenwehr',name:'Gegenwehr',desc:'Nach einem abgewehrten Nahkampfangriff: +10 Treffer für den nächsten eigenen Angriff.'},
    {id:'schulterschluss',name:'Schulterschluss',desc:'+5 Nahkampfabwehr je angrenzendem Verbündeten (bis +15).'},
    {id:'stahlnerv',name:'Stahlnerv',desc:'+10 Fernkampfabwehr und +10 Moral.'},
    {id:'unerschuetterlich',name:'Unerschütterlich',desc:'Kann nicht flankiert werden und verliert keine Moral.'}]},
  {cnt:'aid',div:1,sname:'Kameradschaft',what:'Züge an der Seite verwundeter Kameraden',title:'Feldwebel',nodes:[
    {id:'zuspruch',name:'Zuspruch',desc:'+10 Moral.'},
    {id:'beistand',name:'Beistand',desc:'Verbündete direkt neben ihm: +5 Treffer.'},
    {id:'erstehilfe',name:'Erste Hilfe',desc:'Zu Beginn seines Zuges heilen angrenzende Verbündete 4 Leben.'},
    {id:'vorbild',name:'Vorbild',desc:'Verbündete bis 2 Felder entfernt verlieren nur halb so viel Moral.'},
    {id:'feldherr',name:'Feldherr',desc:'Er und Verbündete bis 2 Felder entfernt: +5 Treffer und +5 Abwehr.'}]},
  {cnt:'duel',div:1,sname:'Zweikampf',what:'Angriffe im Zweikampf (genau ein Feind daneben)',title:'Duellant',nodes:[
    {id:'fussarbeit',name:'Fußarbeit',desc:'Im Zweikampf: +5 Treffer.'},
    {id:'finte',name:'Finte',desc:'Im Zweikampf: +10 % Schaden.'},
    {id:'ausfall',name:'Ausfall',desc:'Im Zweikampf kosten Nahkampfangriffe 1 AP weniger.'},
    {id:'klingentanz',name:'Klingentanz',desc:'Im Zweikampf: +10 Nahkampfabwehr.'},
    {id:'meisterklinge',name:'Meisterklinge',desc:'Im Zweikampf: 15 % Chance auf doppelten Schaden.'}]},
  {cnt:'taken',div:10,sname:'Einstecken',what:'× 10 Leben eingesteckt',title:'Raufbold',nodes:[
    {id:'harterschaedel',name:'Harter Schädel',desc:'+8 Leben.'},
    {id:'wut',name:'Wut',desc:'Unter halbem Leben: +15 % Schaden.'},
    {id:'abgehaertet',name:'Abgehärtet',desc:'Schaden auf Leben −10 %.'},
    {id:'zorn',name:'Zorn',desc:'Jeder eingesteckte Treffer: +5 Treffer für den nächsten Angriff (bis +15).'},
    {id:'berserker',name:'Berserker',desc:'Unter einem Viertel Leben: +1 AP je Zug und kein Moralverlust.'}]},
];
const brVal=(m,br)=>br.hab?br.hab.reduce((s,k)=>s+((m.hab||{})[k]||0),0):br.cnt?Math.floor((mcnt(m)[br.cnt]||0)/(br.div||1)):(m.style[br.style]||0);
const brName=br=>br.sname||STYLES[br.style].name,brWhat=br=>br.what||STYLES[br.style].what;

const TATEN=[
  {id:'firstblood',name:'Erstes Blut',desc:'Den ersten Feind getötet',ok:m=>(m.kills||0)>=1},
  {id:'kills25',name:'Schlächter',desc:'25 Feinde getötet',ok:m=>(m.kills||0)>=25},
  {id:'kills75',name:'Blutiger Ruf',desc:'75 Feinde getötet',ok:m=>(m.kills||0)>=75},
  {id:'kills150',name:'Legende',desc:'150 Feinde getötet',ok:m=>(m.kills||0)>=150},
  {id:'boss',name:'Bosstöter',desc:'Einen Anführer eigenhändig getötet',ok:(m,u)=>!!bsOf(u).boss||(m.bossKills||0)>=1},
  {id:'bosses3',name:'Fluch der Anführer',desc:'3 Anführer eigenhändig getötet',ok:m=>(m.bossKills||0)>=3},
  {id:'downed',name:'Vom Tod zurück',desc:'Niedergestreckt worden und wieder aufgestanden',ok:(m,u)=>!!bsOf(u).downed},
  {id:'odds',name:'Gegen die Übermacht',desc:'Gesiegt gegen mindestens doppelt so viele Feinde, wie eigene Leute kämpften',ok:(m,u,win)=>win&&B.units.filter(x=>x.side==='e').length>=2*B.units.filter(x=>x.side==='p').length},
  {id:'clean',name:'Unberührt',desc:'Gesiegt gegen 5 oder mehr Feinde, ohne ein einziges Leben zu verlieren',ok:(m,u,win)=>win&&B.units.filter(x=>x.side==='e').length>=5&&bsOf(u).dmg===0&&bsOf(u).att>0},
  {id:'multi',name:'Wirbelsturm',desc:'4 Feinde in einem einzigen Kampf getötet',ok:(m,u)=>bsOf(u).kills>=4},
  {id:'lastman',name:'Letzter Mann',desc:'Einen Kampf als einziger Stehender seiner Seite gewonnen',ok:(m,u,win)=>win&&!u.dead&&B.units.filter(x=>x.side==='p'&&!x.dead).length===1&&B.units.filter(x=>x.side==='p').length>1},
  {id:'tank',name:'Amboss',desc:'In einem Kampf 100 Leben eingesteckt und überlebt',ok:(m,u)=>!u.dead&&bsOf(u).dmg>=100},
  {id:'lucky',name:'Glückspilz',desc:'3 Treffer mit höchstens 35 % Chance in einem Kampf',ok:(m,u)=>bsOf(u).lucky>=3},
  {id:'dodger',name:'Unantastbar',desc:'4 sicheren Treffern (60 % und mehr) in einem Kampf entgangen',ok:(m,u)=>bsOf(u).dodge>=4},
  {id:'master',name:'Meister seines Fachs',desc:'Eine Meisterlaufbahn erreicht',ok:m=>jobTier(m.job)===3},
];
const FIGHT_TP=[3,8,15,25,40,60,85,115,150,200];
const TP_MAX=FIGHT_TP.length+TATEN.length;
const deedCount=m=>Object.keys(m.deeds||{}).length;
const fightTp=m=>FIGHT_TP.filter(n=>(m.fights||0)>=n).length;
const tpEarned=m=>fightTp(m)+deedCount(m);
function tatenCheck(u,win,notes){const m=u.ref;if(!m)return;m.deeds=m.deeds||{};
  if(bsOf(u).att>0){const b=fightTp(m);m.fights=(m.fights||0)+1;if(fightTp(m)>b){m.tp=(m.tp||0)+1;bioAdd(m,m.fights+' Kämpfe bestanden.');notes.push(`${m.name} hat ${m.fights} Kämpfe bestanden. +1 Talentpunkt.`)}}
  for(const t of TATEN){if(m.deeds[t.id])continue;let ok=false;try{ok=t.ok(m,u,win)}catch(e){}
    if(ok){m.deeds[t.id]=S.day;m.tp=(m.tp||0)+1;bioAdd(m,'Tat: '+t.name+' ('+t.desc+').');notes.push(`${m.name} vollbringt eine Tat: ${t.name} (${t.desc}). +1 Talentpunkt.`)}}}
function tatenHTML(m){const d=m.deeds||{},nx=FIGHT_TP.find(n=>(m.fights||0)<n);return `<p class="hint">Talentpunkte gibt es nur im Kampf: <b>${tpEarned(m)} von ${TP_MAX}</b> verdient. ${m.fights||0} Kämpfe bestanden (mit eigenem Angriff)${nx?`, nächster Punkt bei ${nx}`:''}. Dazu je 1 Punkt pro Tat.</p><div class="taten">${TATEN.map(t=>`<div class="tat ${d[t.id]?'done':''}"><b>${d[t.id]?'✓':'○'} ${t.name}</b><small>${t.desc}${d[t.id]?' · Tag '+d[t.id]:''}</small></div>`).join('')}</div>`}
const duelOf=u=>foesOf(u).filter(f=>udist(f,u)===1).length===1;
const allyNear=(u,id,d)=>!!B&&B.units.some(x=>!x.dead&&x!==u&&team(x)===team(u)&&has(x,id)&&udist(x,u)<=d);
function talHit(a,t,w){const o=[],mel=!w.ranged;
  if(mel&&w.range>1&&has(a,'lanzenmeister'))o.push(['Lanzenmeister',10]);
  if(mel&&has(a,'schwachstelle')&&B.units.some(x=>!x.dead&&x!==a&&team(x)===team(a)&&udist(x,t)===1))o.push(['Schwachstelle',10]);
  if(a.gw)o.push(['Gegenwehr',a.gw]);if(a.zorn)o.push(['Zorn',a.zorn]);
  if(allyNear(a,'beistand',1))o.push(['Beistand',5]);
  if(has(a,'feldherr')||allyNear(a,'feldherr',2))o.push(['Feldherr',5]);
  if(mel&&has(a,'fussarbeit')&&duelOf(a))o.push(['Fußarbeit',5]);
  if(mel&&has(t,'schulterschluss')){const n=Math.min(3,B.units.filter(x=>!x.dead&&x!==t&&team(x)===team(t)&&udist(x,t)===1).length);if(n)o.push(['Schulterschluss (Ziel)',-5*n])}
  if(has(t,'feldherr')||allyNear(t,'feldherr',2))o.push(['Feldherr (Ziel)',-5]);
  if(mel&&has(t,'klingentanz')&&duelOf(t))o.push(['Klingentanz (Ziel)',-10]);
  o.push(...tHit(a,t,w));return o}
function talDmg(a,t,w){let m=1;const mel=!w.ranged,du=mel&&duelOf(a);
  if(mel&&w.range>1&&has(a,'lanzenmeister'))m*=1.1;if(a.blood)m*=1+.1*a.blood;if(du&&has(a,'finte'))m*=1.1;if(has(a,'wut')&&a.hp<a.hpMax/2)m*=1.15;
  if(((w.ranged&&has(a,'todesschuss'))||(du&&has(a,'meisterklinge')))&&Math.random()<.15){m*=2;float(a,'Kritisch!','#ffd27a',.9,1)}
  return m*tDmg(a,t,w)}
function talAfterHit(a,t,r){
  if(t.hp>0&&t.hp<t.hpMax*.2&&has(a,'vollstrecker')){t.hp=0;float(a,'Vollstreckt!','#ffd27a',.9,1)}
  if(t.hp>0&&has(a,'zertruemmern')&&(t.crush||0)<15){t.crush=(t.crush||0)+5;t.md-=5}
  if(t.hp>0&&r.hp>0&&has(t,'zorn'))t.zorn=Math.min(15,(t.zorn||0)+5)}
const TAL_STATS={schatten:{rd:10,md:5},eisenhaut:{armor:15,hp:10},parade:{md:5},stahlnerv:{rd:10,mor:10},zuspruch:{mor:10},harterschaedel:{hp:8},langerarm:{},pikenier:{ms:5},adlerauge:{rs:5},laeufer:{init:10,ap:1},fell:{hp:10},standhaft:{md:5,armor:15}};
