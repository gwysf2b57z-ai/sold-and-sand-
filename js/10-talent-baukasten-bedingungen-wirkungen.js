'use strict';
/* Sold und Stahl – Talent-Baukasten: Bedingungen × Wirkungen (Teil 10, Reihenfolge zählt) */
/* ================= Talent-Baukasten: Bedingungen × Wirkungen ================= */
const TCOND={
  up:['steht tiefer als der Gegner',(me,fo)=>hDiff(me.c,me.r,fo)<0],
  above:['steht höher als der Gegner',(me,fo)=>hDiff(me.c,me.r,fo)>0],
  hill:['steht auf einer Anhöhe',me=>hgt(me.c,me.r)>0],
  forest:['steht im Wald',me=>tileAt(me.c,me.r).t==='wald'],
  swamp:['steht im Morast',me=>tileAt(me.c,me.r).t==='sumpf'],
  foeForest:['der Gegner steht im Wald',(me,fo)=>tileAt(fo.c,fo.r).t==='wald'],
  flank:['der Gegner ist flankiert',(me,fo)=>B.units.some(x=>!x.dead&&x!==me&&team(x)===team(me)&&udist(x,fo)===1)],
  flanked:['mindestens 2 Feinde stehen neben ihm',me=>foesOf(me).filter(f=>udist(f,me)===1).length>=2],
  surrounded:['3 oder mehr Feinde stehen neben ihm',me=>foesOf(me).filter(f=>udist(f,me)===1).length>=3],
  duel:['im Zweikampf',me=>duelOf(me)],
  alone:['kein Verbündeter steht in 2 Feldern Nähe',me=>!B.units.some(x=>!x.dead&&x!==me&&team(x)===team(me)&&udist(x,me)<=2)],
  pack:['mindestens 2 Verbündete stehen neben ihm',me=>B.units.filter(x=>!x.dead&&x!==me&&team(x)===team(me)&&udist(x,me)===1).length>=2],
  r1:['in der ersten Runde',()=>B.round===1],
  late:['ab Runde 4',()=>B.round>=4],
  still:['hat sich in diesem Zug nicht bewegt',me=>!me.moved],
  moved:['hat sich in diesem Zug bewegt',me=>!!me.moved],
  low:['unter halbem Leben',me=>me.hp<me.hpMax/2],
  crit:['unter einem Viertel Leben',me=>me.hp<me.hpMax/4],
  bare:['seine Rüstung ist zerstört',me=>me.armor<=0],
  foeLow:['der Gegner hat weniger als halbes Leben',(me,fo)=>fo.hp<fo.hpMax/2],
  foeFull:['der Gegner ist unverletzt',(me,fo)=>fo.hp>=fo.hpMax],
  foeArm:['der Gegner trägt noch Rüstung',(me,fo)=>fo.armor>0],
  foeBare:['der Gegner hat keine Rüstung mehr',(me,fo)=>fo.armor<=0],
  beast:['gegen Bestien',(me,fo)=>isBeast(fo)],
  human:['gegen Menschen',(me,fo)=>!isBeast(fo)],
  boss:['gegen Anführer und Erfahrene',(me,fo)=>!!(fo.foe&&FOES[fo.foe]&&FOES[fo.foe].boss)||!!fo.vet],
  near:['auf ein Feld Abstand',(me,fo)=>udist(me,fo)===1],
  reach2:['auf genau 2 Felder Abstand',(me,fo)=>udist(me,fo)===2],
  far:['ab 4 Feldern Abstand',(me,fo)=>udist(me,fo)>=4],
  melee:['im Nahkampf',(me,fo,w)=>!w.ranged],
  ranged:['im Fernkampf',(me,fo,w)=>!!w.ranged],
  vsRanged:['gegen Fernkämpfer',(me,fo)=>!!WEAPONS[fo.weapon].ranged],
  vsMelee:['gegen Nahkämpfer',(me,fo)=>!WEAPONS[fo.weapon].ranged],
  faster:['der Gegner hat weniger Initiative',(me,fo)=>(me.init||0)>(fo.init||0)],
  losing:['seine Seite ist in der Unterzahl',me=>alive(me.side).length<foesOf(me).length],
};
const TFX_SELF=['hill','forest','swamp','flanked','surrounded','duel','alone','pack','r1','late','still','moved','low','crit','bare','losing'];
const TFX={};
const TSTAT_N={hp:'Leben',ms:'Nahkampf',rs:'Fernkampf',md:'Nahkampfabwehr',rd:'Fernkampfabwehr',init:'Initiative',armor:'Rüstung',mor:'Moral',ap:'Aktionspunkte'};
function tSlug(n){return 't_'+n.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z]+/g,'')}
function tDesc(f){
  const c=(f.c?f.c.split(' '):[]).map(k=>TCOND[k][0]);const e=[];
  if(f.st)e.push(Object.entries(f.st).map(([k,v])=>`+${v} ${TSTAT_N[k]}`).join(', '));
  if(f.hit)e.push(`+${f.hit} Treffer`);if(f.dmg)e.push(`+${f.dmg} % Schaden`);if(f.arm)e.push(`+${f.arm} % Rüstungsschaden`);if(f.pen)e.push(`+${f.pen} % des Schadens durch die Rüstung`);
  if(f.def)e.push(`+${f.def} Abwehr, wenn er angegriffen wird`);if(f.dred)e.push(`−${f.dred} % erlittener Schaden`);if(f.apc)e.push('Angriffe kosten 1 AP weniger');
  const tr=(o,pre)=>{const x=[];if(o.ap)x.push(`+${o.ap} AP`);if(o.heal)x.push(`heilt ${o.heal} Leben`);if(o.mor)x.push(`+${o.mor} Moral`);if(o.gold)x.push(`+${o.gold} Gold`);return pre+x.join(', ')};
  if(f.turn)e.push(tr(f.turn,'zu Beginn seines Zuges '));if(f.kill)e.push(tr(f.kill,'bei jedem Kill '));
  const s=e.join('; ');const cs=c.length?c.join(' und '):'';
  return (cs?cs.charAt(0).toUpperCase()+cs.slice(1)+': ':'')+(cs?s:s.charAt(0).toUpperCase()+s.slice(1))+'.'}
function G(name,f){const id=tSlug(name);if(TFX[id])throw new Error('Talent doppelt: '+id);f.cs=f.c?f.c.split(' ').map(k=>TCOND[k][1]):[];TFX[id]=f;if(f.st)TAL_STATS[id]=f.st;return{id,name,desc:tDesc(f)}}
function tOk(f,me,fo,w){for(const g of f.cs)if(!g(me,fo,w||WEAPONS[me.weapon]))return false;return true}
function tList(u){if(!u.tal&&!u.talents)return[];if(u._tl&&u._tn===(u.tal?u.tal.size:u.talents.length))return u._tl;const ids=u.tal?[...u.tal]:u.talents;u._tn=ids.length;return u._tl=ids.map(i=>TFX[i]).filter(Boolean)}
function tHit(a,t,w){const o=[];for(const f of tList(a))if(f.hit&&tOk(f,a,t,w))o.push([f.n,f.hit]);for(const f of tList(t))if(f.def&&tOk(f,t,a,w))o.push([f.n+' (Ziel)',-f.def]);return o}
function tDmg(a,t,w){let m=1;for(const f of tList(a))if(f.dmg&&tOk(f,a,t,w))m*=1+f.dmg/100;for(const f of tList(t))if(f.dred&&tOk(f,t,a,w))m*=1-f.dred/100;return m}
function tWeap(a,t,w){for(const f of tList(a))if((f.arm||f.pen)&&tOk(f,a,t,w)){if(f.arm)w.armor*=1+f.arm/100;if(f.pen)w.pen+=f.pen/100}}
function tApc(u){for(const f of tList(u))if(f.apc&&f.cs.length&&tOk(f,u,u))return 1;return 0}
function tGive(u,o,why){if(o.ap){u.ap+=o.ap;float(u,'+'+o.ap+' AP '+why,'#e3b866',.8)}if(o.heal&&u.hp<u.hpMax){const h=Math.min(o.heal,u.hpMax-u.hp);u.hp+=h;float(u,'+'+h,'#9cc46a',.8)}if(o.mor)changeMorale(u,o.mor);if(o.gold&&u.side==='p'){S.gold+=o.gold;float(u,'+'+o.gold+' Gold','#e3b866',.8)}}
function tTurn(u){for(const f of tList(u))if(f.turn&&tOk(f,u,u))tGive(u,f.turn,f.n)}
function tKill(a,t){if(!a||a.dead)return;for(const f of tList(a))if(f.kill&&tOk(f,a,t))tGive(a,f.kill,f.n)}
const EXT={
  reach:[G('Speerspitze',{c:'reach2',dmg:10}),G('Abstandhalter',{c:'reach2',def:5}),G('Schaftschlag',{c:'near melee',arm:20}),G('Igelstellung',{c:'still',def:10}),G('Lanzenwall',{c:'reach2 still',hit:10,dmg:15})],
  far:[G('Weitblick',{st:{rs:5}}),G('Hoher Bogen',{c:'above ranged',hit:10}),G('Stiller Jäger',{c:'still ranged',dmg:10}),G('Kalter Atem',{c:'far',pen:10}),G('Meisterauge',{c:'far',hit:10,dmg:10})],
  near:[G('Laubtarnung',{c:'forest',def:10}),G('Aus dem Dickicht',{c:'forest',hit:10}),G('Hetzjagd',{c:'moved ranged',hit:5,dmg:5}),G('Zweiter Pfeil',{kill:{ap:2}}),G('Grüner Schatten',{c:'forest',dred:15,dmg:10})],
  front:[G('Breite Schultern',{st:{hp:10}}),G('Mauer',{c:'still',dred:10}),G('Nicht weichen',{c:'surrounded',def:10}),G('Eisenwille',{st:{mor:15}}),G('Letzte Bastion',{c:'crit',dred:25})],
  flank:[G('Rückenstich',{c:'flank',dmg:10}),G('Auflauern',{c:'r1',dmg:15}),G('Leise Sohlen',{st:{init:15}}),G('Gnadenstoß',{c:'foeLow',hit:10}),G('Rudelmord',{c:'flank',pen:15})],
  breaker:[G('Knochenbrecher',{c:'foeBare',dmg:15}),G('Plattenspalter',{c:'foeArm',arm:20}),G('Wuchtiger Stand',{c:'still melee',dmg:10}),G('Schlächter',{kill:{mor:10,heal:5}}),G('Richtschwert',{c:'foeLow melee',dmg:15,hit:5})],
  block:[G('Schildwand',{c:'pack',def:10}),G('Gegen den Pfeilhagel',{c:'vsRanged',def:10}),G('Eherne Ruhe',{c:'still',dred:10}),G('Schildstoß',{c:'near melee',hit:5,arm:15}),G('Festung',{c:'surrounded',dred:20})],
  aid:[G('Lagerfeuer',{turn:{mor:5}}),G('Wundnaht',{c:'low',turn:{heal:5}}),G('Sammeln',{c:'losing',hit:10,def:5}),G('Kampfgeschrei',{kill:{mor:10}}),G('Standarte',{st:{mor:10,md:5}})],
  duel:[G('Blick des Fechters',{c:'duel',def:5,hit:5}),G('Konterstellung',{c:'duel still',def:10}),G('Klingenbindung',{c:'duel',pen:15}),G('Erster Treffer',{c:'duel foeFull',dmg:15}),G('Ehrenkampf',{c:'duel boss',dmg:20,hit:10})],
  taken:[G('Narbenhaut',{st:{hp:10}}),G('Schmerz ist Treibstoff',{c:'low',hit:10}),G('Blutiger Grinser',{c:'low',def:5,dred:10}),G('Faust und Stirn',{c:'near melee',dmg:10}),G('Unkaputtbar',{c:'crit',dmg:20,hit:10})],
};
const NEWBR=[
  {hab:['below'],sname:'Bergauf',what:'Angriffe von unten nach oben',title:'Gipfelstürmer',nodes:[
    G('Bergauf',{c:'up',hit:10}),G('Unterlauf',{c:'up melee',dmg:10}),G('Gegen den Hang',{c:'up',def:10}),G('Kniekehle',{c:'up melee',pen:15}),G('Sturm auf die Höhe',{c:'up moved',hit:10,dmg:10}),
    G('Fußvolk',{st:{ms:5}}),G('Unten ist Deckung',{c:'up vsRanged',def:15}),G('Bergwut',{c:'up foeLow',dmg:20}),G('Fels zermalmen',{c:'up',arm:25}),G('Gipfelstürmer',{c:'up',hit:10,dmg:15})]},
  {hab:['above'],sname:'Höhe',what:'Angriffe von oben herab',title:'Höhenherr',nodes:[
    G('Überblick',{c:'above',def:5}),G('Von oben herab',{c:'above melee',dmg:10}),G('Steilschuss',{c:'above ranged',dmg:10}),G('Hangwacht',{c:'above vsMelee',def:10}),G('Lawine',{c:'above moved',dmg:15}),
    G('Thron',{c:'above still',dred:15}),G('Adlerhorst',{c:'above far',hit:10}),G('Abwärtshieb',{c:'above melee',arm:20}),G('Königsblick',{c:'hill',turn:{ap:1,mor:5}}),G('Herr der Höhen',{c:'above',hit:10,dmg:10})]},
  {hab:['forest'],sname:'Wald',what:'Taten im Wald',title:'Waldgänger',nodes:[
    G('Rindenhaut',{c:'forest',dred:10}),G('Zweigbrecher',{c:'forest melee',dmg:10}),G('Blätterdach',{c:'forest vsRanged',def:15}),G('Wurzelgriff',{c:'forest',def:5,hit:5}),G('Jagd im Unterholz',{c:'foeForest ranged',hit:15}),
    G('Moosgang',{c:'forest',apc:1}),G('Harz und Rauch',{c:'forest',pen:10}),G('Grünes Blut',{c:'forest',turn:{heal:4}}),G('Waldesstille',{c:'forest still',dmg:15}),G('Herr des Waldes',{c:'forest',hit:10,dmg:10,def:5})]},
  {hab:['swamp'],sname:'Morast',what:'Taten im Morast',title:'Moorgänger',nodes:[
    G('Schlammhaut',{c:'swamp',def:10}),G('Sumpfhieb',{c:'swamp melee',dmg:10}),G('Nebelatem',{c:'swamp',dred:10}),G('Moorfieber',{c:'swamp',turn:{heal:3}}),G('Zäher Grund',{c:'swamp',hit:10}),
    G('Blutegel',{kill:{heal:8}}),G('Irrlicht',{c:'swamp ranged',dmg:10}),G('Versinken lassen',{c:'swamp',arm:20}),G('Totes Wasser',{c:'swamp foeLow',dmg:20}),G('Moorkönig',{c:'swamp',hit:10,dmg:10,def:10})]},
  {hab:['beast'],sname:'Bestien',what:'Angriffe gegen Bestien',title:'Bestienjäger',nodes:[
    G('Fährtenleser',{c:'beast',hit:5}),G('Fellspalter',{c:'beast',dmg:10}),G('Wolfsblick',{c:'beast',def:10}),G('Fangeisen',{c:'beast near',hit:10}),G('Hetzmeister',{c:'beast flank',dmg:10}),
    G('Pelzjäger',{c:'beast ranged',dmg:15}),G('Kein Zurückweichen',{c:'beast',dred:15}),G('Trophäe',{c:'beast',kill:{mor:10,ap:1}}),G('Rudelbrecher',{c:'beast flanked',def:15}),G('Bestienschreck',{c:'beast',hit:10,dmg:15})]},
  {hab:['human'],sname:'Menschen',what:'Angriffe gegen Menschen',title:'Kopfgeldjäger',nodes:[
    G('Menschenkenner',{c:'human',hit:5}),G('Kehlschnitt',{c:'human melee',dmg:10}),G('Finten lesen',{c:'human vsMelee',def:10}),G('Söldnerblick',{c:'human foeArm',arm:15}),G('Kopfgeld',{c:'human',kill:{gold:10}}),
    G('Fallensteller',{c:'human r1',dmg:15}),G('Schützenjagd',{c:'human vsRanged',hit:10}),G('Anführer zuerst',{c:'boss',dmg:20}),G('Abschreckung',{c:'human',dred:10}),G('Kopfgeldjäger',{c:'human',hit:10,dmg:10})]},
  {hab:['first'],sname:'Vorhut',what:'Angriffe in der ersten Runde',title:'Vorhut',nodes:[
    G('Frühaufsteher',{st:{init:10}}),G('Erster Stoß',{c:'r1',hit:10}),G('Sturmlauf',{c:'r1 moved',dmg:10}),G('Schneller als der Tod',{c:'faster',def:5}),G('Vorpreschen',{c:'r1',turn:{ap:2}}),
    G('Überrumpeln',{c:'foeFull',dmg:10}),G('Keil',{c:'r1',def:10}),G('Schwung',{c:'faster melee',hit:10}),G('Durchbruch',{c:'r1',pen:15}),G('Erster und Letzter',{c:'r1',dmg:20,hit:5})]},
  {hab:['still'],sname:'Ruhe',what:'Fernangriffe ohne vorher zu laufen',title:'Ruhepol',nodes:[
    G('Tiefer Atem',{c:'still',hit:5}),G('Gelassenheit',{st:{mor:10}}),G('Fester Stand',{c:'still',def:5}),G('Lauern',{c:'still',dmg:10}),G('Geduld',{c:'still ranged',pen:10}),
    G('Zielen',{c:'still ranged',hit:10}),G('Stoische Ruhe',{c:'still',dred:10}),G('Wie ein Fels',{c:'still flanked',def:10}),G('Die Zeit ist mein',{c:'late',hit:10}),G('Ruhepol',{c:'still',hit:10,dmg:10})]},
  {hab:['lowhp'],sname:'Verzweiflung',what:'Angriffe mit weniger als einem Drittel Leben',title:'Letztes Gefecht',nodes:[
    G('Zähne zusammen',{c:'low',def:5}),G('Trotz',{c:'low',hit:5}),G('Blutdurst',{c:'low',kill:{heal:8}}),G('Mit dem Rücken zur Wand',{c:'surrounded',hit:10}),G('Todesmut',{c:'crit',dmg:20}),
    G('Letzte Kraft',{c:'crit',turn:{ap:1}}),G('Verbissen',{c:'low',dred:10}),G('Nichts zu verlieren',{c:'losing',dmg:15}),G('Einer gegen alle',{c:'alone',hit:10,def:10}),G('Letzter Stand',{c:'crit',hit:15,def:10,dred:15})]},
  {hab:['dodgeM','dodgeR'],sname:'Ausweichen',what:'Angriffe, die ihn verfehlt haben',title:'Tänzer',nodes:[
    G('Leichtfüßig',{st:{md:3,rd:3}}),G('Ausweichschritt',{c:'vsMelee',def:5}),G('Pfeilen ausweichen',{c:'vsRanged',def:5}),G('Wirbel',{c:'moved',def:10}),G('Abrollen',{c:'flanked',def:10}),
    G('Katzenhaft',{c:'bare',def:10}),G('Schneller Fuß',{st:{init:10}}),G('Spott',{c:'foeFull',def:10}),G('Tanz der Klingen',{c:'moved melee',hit:10}),G('Unfassbar',{def:10})]},
  {hab:['outnum'],sname:'Umzingelt',what:'Züge mit 2 oder mehr Feinden daneben',title:'Fels in der Brandung',nodes:[
    G('Breitbeinig',{c:'flanked',def:5}),G('Viele Ziele',{c:'flanked melee',hit:10}),G('Stachelpanzer',{c:'flanked',arm:10}),G('Wut der Umzingelten',{c:'surrounded',dmg:15}),G('Nicht allein zu Fall',{c:'surrounded',kill:{ap:2}}),
    G('Eisenrücken',{c:'flanked',dred:10}),G('Brandung',{c:'surrounded',def:10}),G('Wellenbrecher',{c:'flanked',pen:10}),G('Trotzburg',{c:'flanked',turn:{mor:10}}),G('Fels in der Brandung',{c:'flanked',hit:10,dmg:10,def:10})]},
];
TREE.forEach(br=>{const k=br.style||br.cnt;if(EXT[k])br.nodes.push(...EXT[k])});
TREE.push(...NEWBR);
for(const br of TREE)for(const n of br.nodes)if(TFX[n.id])TFX[n.id].n=n.name;
const STYLE_SEED={holzfaeller:{breaker:3},dieb:{flank:3},soeldner:{front:3,flank:2},moench:{front:1},spielmann:{near:1},jaeger:{far:3,near:1},bauer:{reach:3},waechter:{front:3,flank:1},schmied:{breaker:3,front:1},knappe:{front:3,flank:3},tageloehner:{flank:2}};
function ensureMerc(m){
  if(!m.style){m.style={reach:0,far:0,near:0,front:0,flank:0,breaker:0};Object.assign(m.style,STYLE_SEED[m.bg]||{})}
  if(!m.traits){m.traits=rollTraits(m.bg)}if(!m.story){m.story=pick(BGS[m.bg].story).replace('{ort}',pick(PLACES))}
  if(!m.talents)m.talents=[];if(!m.injuries)m.injuries=[];if(!m.tend)m.tend={};if(!m.bio)m.bio=[];if(m.tp==null){m.tp=0;m.tp5=1}if(!m.tp5){m.tp5=1;m.tp=Math.max(0,tpEarned(m)-(m.talents||[]).length)}return m;
}
const has=(u,id)=>!!(u.tal?u.tal.has(id):u.talents&&u.talents.includes(id));
function talBonus(m){const o={hp:0,ms:0,rs:0,md:0,rd:0,init:0,armor:0,ap:0,mor:0};(m.talents||[]).forEach(id=>{const b=TAL_STATS[id];if(b)for(const k in b)o[k]+=b[k]});return o}
function nodeState(m,bi,ti){
  const br=TREE[bi],n=br.nodes[ti];
  if(m.talents.includes(n.id))return'learned';
  if(ti>0&&!m.talents.includes(br.nodes[ti-1].id))return'locked';
  if(brVal(m,br)<TIER_NEED[ti])return'style';
  return m.tp>0?'open':'nopoints';
}
function mercTitle(m){
  if(m.ptitle)return m.ptitle;
  let best=null;TREE.forEach(br=>{const k=br.nodes.filter(n=>m.talents.includes(n.id)).length;if(k&&(!best||k>best.k))best={k,t:br}});
  if(best&&best.k===best.t.nodes.length)return best.t.title;
  if(best)return 'Auf dem Weg zum '+best.t.title;
  const top=Object.entries(m.style||{}).sort((a,b)=>b[1]-a[1])[0];return top&&top[1]>=TIER_NEED[0]?'Neigung: '+STYLES[top[0]].name:'';
}
function availableCount(m){let n=0;TREE.forEach((br,bi)=>br.nodes.forEach((x,ti)=>{const s=nodeState(m,bi,ti);if(s==='open'||s==='nopoints')n++}));return n}
let treeFor=null;
let treeBr=0;
function openTree(id){treeFor=id;const m=S.roster.find(x=>x.id===id);if(m){let best=0,bv=-1;TREE.forEach((br,bi)=>{const op=br.nodes.some((x,ti)=>nodeState(m,bi,ti)==='open');const v=(op?1e6:0)+br.nodes.filter(x=>m.talents.includes(x.id)).length*1e3+brVal(m,br);if(v>bv){bv=v;best=bi}});treeBr=best}renderTree()}
function renderTree(){
  const m=S.roster.find(x=>x.id===treeFor);if(!m){closeOverlay();return}
  const lab={learned:'Gelernt',open:'Lernen',nopoints:'Kein Talentpunkt',locked:'Erst vorige Stufe',style:''};
  const TN=TIER_NEED[TIER_NEED.length-1];
  const list=TREE.map((br,bi)=>{const n=br.nodes.filter(x=>m.talents.includes(x.id)).length,op=br.nodes.some((x,ti)=>nodeState(m,bi,ti)==='open')||(br.caps||[]).some((x,ci)=>capState(m,bi,ci)==='open'),cp=(br.caps||[]).some(x=>m.talents.includes(x.id));return `<button class="tb-it ${bi===treeBr?'on':''} ${op?'op':''}" data-tbr="${bi}"><b>${cp?'✦ ':''}${br.title}</b><small>${brName(br)} · ${brVal(m,br)}</small><span class="tb-n num">${n}/${br.nodes.length}</span></button>`}).join('');
  const cols=TREE.map((br,bi)=>{if(bi!==treeBr)return '';const sc=brVal(m,br);const pct=clamp(sc/TN*100,0,100);
    return `<div class="branch"><div class="br-head"><h3>${br.title}</h3><span class="label">${brName(br)}</span>
      <div class="br-bar"><span style="width:${pct}%"></span>${TIER_NEED.map(t=>`<i style="left:${t/TN*100}%"></i>`).join('')}</div>
      <p class="hint">${sc} ${brWhat(br)}</p>${brBonusHTML(m,br)}</div>
      <div class="tb-nodes">${br.nodes.map((n,ti)=>{const st=nodeState(m,bi,ti);return `<div class="node ${st}">
        <div class="card-row"><strong>${n.name}</strong><span class="num muted">Stufe ${ti+1}</span></div><p>${n.desc}</p>
        ${st==='open'?`<button class="primary" data-tal="${n.id}">Lernen (1 Punkt)</button>`:`<span class="state">${st==='style'?`Braucht ${TIER_NEED[ti]} × ${brName(br)} (bisher ${sc})`:lab[st]}</span>`}</div>`}).join('')}</div>${capsHTML(m,br,bi)}
    </div>`}).join('');
  showOverlay(`<div class="tree-head"><div class="merc-head"><span class="fig">${figureSVG(figOf(m))}</span><div class="who"><h2 style="font-size:1.6rem">${esc(m.name)}</h2><p class="sub">${JOBS[m.job].name} · Stufe ${m.lvl}${mercTitle(m)?' · '+esc(mercTitle(m)):''}</p></div></div>
    <div style="display:flex;align-items:center;gap:.8rem"><div><span class="label">Talentpunkte</span><div class="num" style="font-size:1.5rem;color:var(--brass)">${m.tp}</div></div><button id="tree-close-top" class="${m.tp>0?'small':'primary'}" type="button">${m.tp>0?'✕':'Fertig · Schließen'}</button></div></div>
    <p class="muted">Jeder Ast wächst mit der Spielweise. Was ein Söldner im Kampf oft tut, schaltet die Stufen frei. Talentpunkte gibt es nur im Kampf: ${FIGHT_TP.length} für bestandene Kämpfe (bei ${FIGHT_TP.slice(0,4).join(', ')} … ${FIGHT_TP[FIGHT_TP.length-1]}) und ${TATEN.length} für besondere Taten (siehe Reiter Wesen). Höchstens ${TP_MAX}, bisher verdient: ${tpEarned(m)}. Höhere Stufen wirken stärker, ab 5 und ab 10 Talenten eines Astes gibt es einen Ast-Bonus. Wer einen Ast ganz lernt, kann eines von zwei <b>Sonder-Talenten</b> meistern (${CAP_COST} Punkte). Mit ${TP_MAX} Punkten reicht es für höchstens zwei. Bei ${TREE.reduce((a,b)=>a+b.nodes.length,0)} Talenten muss sich jeder Söldner entscheiden, wer er ist.</p>
    <div class="tree2"><div class="tb-list">${list}</div><div class="tb-main">${cols}</div></div><button id="tree-close">Schließen</button>`,true);
  {const on=document.querySelector('.tb-it.on'),l=on&&on.parentElement;if(l){if(l.scrollWidth>l.clientWidth)l.scrollLeft=on.offsetLeft-l.offsetLeft-8;else l.scrollTop=on.offsetTop-l.offsetTop-8}}
  $('tree-close').onclick=$('tree-close-top').onclick=()=>{treeFor=null;closeOverlay();if(window.__afterTree){const f=window.__afterTree;window.__afterTree=null;f()}else renderCamp()};
}
function initTree(){$('overlay-root').addEventListener('click',e=>{const tb=e.target.closest('button[data-tbr]');if(tb&&treeFor!=null){treeBr=+tb.dataset.tbr;renderTree();return}const b=e.target.closest('button[data-tal]');if(!b||treeFor==null)return;const m=S.roster.find(x=>x.id===treeFor);const id=b.dataset.tal;
  TREE.forEach((br,bi)=>br.nodes.forEach((n,ti)=>{if(n.id===id&&nodeState(m,bi,ti)==='open'){const h0=talBonus(m).hp;m.talents.push(id);m.tp--;m.hp+=talBonus(m).hp-h0;chron(m.name+' lernt '+n.name+'.')}}));save();renderTree()});}
function bumpStyle(u,k){if(u.side!=='p')return;const m=u.ref;const before=availableCount(m);m.style[k]=(m.style[k]||0)+1}
