'use strict';
/* Sold und Stahl – Verdeckte Prägungen: wachsen allein aus dem tatsächlichen Spielstil (Teil 8, Reihenfolge zählt) */
/* ================= Verdeckte Prägungen: wachsen allein aus dem tatsächlichen Spielstil ================= */
/* Zähler sind unsichtbar. Erst wenn eine Prägung durchbricht, erfährt man davon. */
const PRAEG={
  hang:{name:'Hangkämpfer',hab:'above',need:12,desc:'Höhenvorteil bringt zusätzlich +5 Treffer.',bio:'Sucht im Kampf instinktiv die Anhöhe.'},
  wald:{name:'Waldgänger',hab:'forest',need:15,desc:'Im Wald −10 Treffer für Feinde, die dieses Ziel angreifen. Eigene Schüsse durch Wald: nur −5 statt −15 je Waldfeld.',bio:'Bewegt sich zwischen Bäumen, als wäre es dort aufgewachsen.'},
  moor:{name:'Moorläufer',hab:'swamp',need:10,desc:'Kein Malus im Morast, dort selbst schwerer zu treffen.',bio:'Kennt den Morast und seine Tücken.'},
  rudel:{name:'Rudeljäger',hab:'flank',need:20,desc:'Flankenbonus +5 je Verbündetem zusätzlich.',bio:'Greift am liebsten an, wenn andere den Feind schon binden.'},
  front:{name:'Frontschwein',hab:'front',need:25,desc:'+5 Abwehr, wenn zwei oder mehr Feinde angrenzen.',bio:'Steht vorne. Immer.'},
  kuehn:{name:'Kühn',hab:'outnum',need:12,desc:'Verliert keine Moral mehr, wenn umzingelt.',bio:'Lässt sich von Übermacht nicht mehr beeindrucken.'},
  zaeh:{name:'Zähes Biest',hab:'lowhp',need:8,desc:'+15 % Schaden unter 35 % Leben.',bio:'Wird gefährlicher, je mehr Blut fließt.'},
  geduld:{name:'Geduldig',hab:'wait',need:10,desc:'+8 Initiative.',bio:'Wartet auf den richtigen Moment.'},
  laeufer:{name:'Läufer',hab:'moveAp',need:400,desc:'+1 Aktionspunkt.',bio:'Ist ständig in Bewegung und wird darin unermüdlich.'},
  erst:{name:'Erstschlag',hab:'first',need:15,desc:'+10 Treffer in der ersten Runde.',bio:'Schlägt zu, bevor der Feind sich ordnet.'},
  knochen:{name:'Knochenbrecher',hab:'breaker',need:700,desc:'+15 % Schaden an Rüstung.',bio:'Hat ein Gespür dafür, wo Stahl nachgibt.'},
  ruhe:{name:'Ruhepuls',hab:'still',need:25,desc:'+5 Treffer für Fernschüsse ohne Bewegung.',bio:'Atmet aus, bevor die Sehne losgelassen wird.'},
  konter:{name:'Ausweicher',hab:'dodgeM',need:20,desc:'+5 Nahkampfabwehr.',bio:'Ist schwer zu fassen.'},
  dick:{name:'Dickfell',hab:'taken',need:400,desc:'+10 Leben.',bio:'Hat so viel eingesteckt, dass kaum noch etwas wehtut.'},
  retter:{name:'Retter',hab:'healed',need:300,desc:'Heilungen +5.',bio:'Hat mehr Leben gerettet, als man zählen kann.'},
  bestie:{name:'Bestienjäger',hab:'beast',need:6,desc:'+15 % Schaden gegen Tiere.',bio:'Riecht Wölfe, bevor sie heulen.'},
  menschen:{name:'Räuberschreck',hab:'human',need:25,desc:'+10 % Schaden gegen Menschen.',bio:'Unter Banditen spricht man diesen Namen leise.'},
};
/* Stille Übung: Werte wachsen unmerklich mit dem, was jemand tut */
const DRIFT={melee:['ms',25,10],ranged:['rs',25,10],taken:['hpMax',90,12],dodgeM:['md',12,8],dodgeR:['rd',12,8],moveAp:['init',120,10]};
const DRIFT_N={ms:'Nahkampf',rs:'Fernkampf',hpMax:'Leben',md:'Abwehr N',rd:'Abwehr F',init:'Initiative'};
function habit(x,k,n){const m=x&&x.ref;if(!m||x.side!=='p')return;m.hab=m.hab||{};m.hab[k]=(m.hab[k]||0)+(n||1)}
const pr=(x,k)=>{const m=jm(x);return !!(m&&m.praeg&&m.praeg.includes(k))};
function drift(m){const o={};for(const[h,[st,per,cap]]of Object.entries(DRIFT))o[st]=(o[st]||0)+Math.min(cap,Math.floor(((m.hab||{})[h]||0)/per));return o}
function praegCheck(m,notes){
  m.praeg=m.praeg||[];const h=m.hab||{};
  for(const[k,P]of Object.entries(PRAEG)){if(m.praeg.includes(k))continue;if((h[P.hab]||0)>=P.need){m.praeg.push(k);notes.push(`Prägung bei ${m.name}: ${P.name}. ${P.desc}`);bioAdd(m,P.bio);chron(`${m.name} ist geprägt: ${P.name}.`)}}
  const d=drift(m),old=m.driftSeen||{};const up=Object.entries(d).filter(([k,v])=>v>(old[k]||0));
  if(up.length)notes.push(`${m.name} ist durch Übung gewachsen: ${up.map(([k,v])=>`+${v-(old[k]||0)} ${DRIFT_N[k]}`).join(', ')}.`);m.driftSeen=d;
}
function praegHTML(m){const p=m.praeg||[],d=drift(m),ds=Object.entries(d).filter(([k,v])=>v);
  if(!p.length&&!ds.length)return'';
  return `<div class="injs">${p.map(k=>`<span class="chip praeg" title="${esc(PRAEG[k].bio)}">${PRAEG[k].name} <span class="num">${esc(PRAEG[k].desc)}</span></span>`).join('')}${ds.length?`<span class="chip drift" title="Wächst unmerklich mit dem, was im Kampf getan wird">Übung <span class="num">${ds.map(([k,v])=>`+${v} ${DRIFT_N[k]}`).join(', ')}</span></span>`:''}</div>`}
const isBeast=t=>t.foe&&FOES[t.foe]&&FOES[t.foe].weapons.some(w=>w==='biss'||w==='reissen');

/** Aufstiege: Seit v97 braucht eine Stufe ab Stufe 3 das 2,5-Fache an Erfahrung und bringt das Anderthalbfache.
    Die ersten beiden Stufen steigen sanfter, damit die erste Laufbahn nicht lange auf sich warten lässt.
    Die Stärke über einen Feldzug bleibt dadurch ungefähr gleich, sie kommt nur in weniger, größeren Schritten. */
const AUFSTIEG={bedarf:2.5,anfang:{1:1.5,2:2}};
const xpNeed=l=>Math.round((50+l*35+l*l*5)*(AUFSTIEG.anfang[l]||AUFSTIEG.bedarf));
/** Zuschlag je erspielter Stufe zu levelStats: zusammen das Anderthalbfache (halbe Punkte alle zwei Stufen). */
function stufenZuschlag(m){m.st97=(m.st97||0)+1;const g=m.lvl%2===0?1:0;m.hpMax+=1+g;m.ms++;m.rs++;m.init++;m.md+=g;m.rd+=g}
function gainXp(m,x,ups){x=Math.round(x*traitMul(m,'xp')*(1+tfx(m,'xp'))*(1+lvlU('uebung')*.1));m.xp+=x;while(m.xp>=xpNeed(m.lvl)){m.xp-=xpNeed(m.lvl);m.lvl++;levelStats(m);stufenZuschlag(m);m.hp=Math.min(m.hpMax,m.hp+4);ups&&ups.push(m.name+' erreicht Stufe '+m.lvl+(m.lvl===2&&m.job==='rekrut'?' und kann eine Laufbahn wählen':'')+'. Steigerung im Lager vergeben.')}}
function chron(t){S.log.unshift('Tag '+S.day+': '+t);S.log=S.log.slice(0,30)}

const MAX_DEP=6,MAX_ROSTER=8;
function newGame(){
  if(W.cc)W.cc.clear();W.cam=null;W.mm=null;S={seed:R(1,1e9),gold:550,food:30,day:1,hours:8,nextId:1,roster:[],stash:[],log:[],wins:0,active:null,bands:[]};
  genWorld();
  S.roster.push(makeMerc('waechter',{weapon:'schild',lvl:2,job:'schildtraeger'}));
  S.roster.push(makeMerc('bauer',{lvl:2,job:'haudegen'}));
  S.roster.push(makeMerc('jaeger',{lvl:2,job:'schuetze'}));
  S.roster.forEach(m=>{m.hp=m.hpMax;m.bio=[{d:1,t:'Gehört zu den Gründern der Kompanie.'}]});
  const home=S.towns[0];S.party={c:home.c,r:home.r};landRecalc();
  ensureFactions();ensureVoelker();ensureTowns();ensureStory();HOUSES.forEach(h=>{const ts=S.towns.filter(t=>t.faction===h.id&&t.id!==0);if(ts.length&&!ts.some(t=>t.size>=4))rollTown(pick(ts),5)});S.towns.forEach(refreshTown);for(let i=0;i<4;i++)spawnBand();
  chron('Das Graue Banner wird in '+home.name+' neu gehisst. Drei Leute, ein Karren, 550 Gold und Mutter Wendel.');
  save();
}
/** Neues Spiel aus der Oberfläche (v87.1): erzeugt den neuen Spielstand, speichert ihn und lädt die Seite frisch.
 *  So bleibt nichts aus dem alten Spiel im Arbeitsspeicher (Zwischenspeicher, offene Erzfeind-Meldungen,
 *  Neustart-Abbild, Zielleisten-Blitze, gewählter Söldner, laufende Reise, Kampf usw.) und alle Module
 *  richten sich wie beim ersten Start neu ein. Tests rufen weiter newGame() direkt auf. */
function neuesSpielStarten(){
  try{if(typeof closeOverlay==='function')closeOverlay()}catch(e){}
  newGame();try{save()}catch(e){}
  try{window.scrollTo({top:0})}catch(e){}
  location.reload();
}
function refreshTown(t){
  const pool=[];Object.entries(BGS).forEach(([k,b])=>{const w=b.w?b.w+(b.w<=2&&tsz(t)>=4?1:0)+(b.w===1&&tsz(t)>=5?1:0):0;for(let i=0;i<w;i++)pool.push(k)});
  t.recruits=Array.from({length:hasG(t,'taverne')?Math.max(2,tsz(t)+R(0,1)):0},()=>makeMerc(pick(pool)));
  const used=new Set();t.contracts=[];t.stamp=S.day;
  const wantC=1+Math.ceil(tsz(t)/2)+(hasG(t,'gilde')?1:0);let guard=0;
  while(t.contracts.length<wantC&&guard++<40){
    const elig=CONTRACTS.map((c,k)=>k).filter(k=>(CONTRACTS[k].minDay||0)<=S.day);const i=pick(elig);if(used.has(i)&&used.size<elig.length)continue;used.add(i);
    const c=CONTRACTS[i];const target=pickTarget(t);if(!target)break;
    t.contracts.push({tpl:i,title:c.title,place:t.name,text:c.text.replace('{ort}',t.name).replace('{herr}',pick(LORDS)),diff:c.diff,
      reward:Math.round(R(...c.reward)*(hasG(t,'gilde')?1.15:1)*(1+dangerAt(target.c,target.r)*.35)/5)*5,target,tier:dangerAt(target.c,target.r),biome:S.world[target.r][target.c].t});
  }
}
const townHere=()=>S.towns.find(t=>t.c===S.party.c&&t.r===S.party.r);
const fameWage=()=>{const r=S.renown||0;return r>=500?.3:r>=250?.2:r>=100?.1:0};
const wagesPerDay=()=>Math.round(S.roster.reduce((a,m)=>a+m.wage,0)*(1+fameWage())*(1-lvlU('quartier')*.05)*(S.fest?.9:1));
const eff=m=>{const b=lineBonus(m),dr=drift(m),pg=m.praeg||[];for(const k of['ms','rs','md','rd','init'])b[k]=(b[k]||0)+tfx(m,k);b.hp=(b.hp||0)+tfx(m,'hp')+(dr.hpMax||0)+(pg.includes('dick')?10:0);b.ms=(b.ms||0)+(dr.ms||0);b.rs=(b.rs||0)+(dr.rs||0);b.md=(b.md||0)+(dr.md||0)+(pg.includes('konter')?5:0);b.rd=(b.rd||0)+(dr.rd||0);b.init=(b.init||0)+(dr.init||0)+(pg.includes('geduld')?8:0);const a=ARMORS[m.armor],t=talBonus(m),j=injMal(m),q=traitMod(m);return{hpMax:Math.max(10,m.hpMax+(b.hp||0)+t.hp+j.hp+q.hp+(a.lhp||0)),ms:m.ms+(b.ms||0)+t.ms+j.ms+q.ms,rs:m.rs+(b.rs||0)+t.rs+j.rs+q.rs,md:m.md+(b.md||0)+t.md+j.md+q.md+(a.lmd||0),rd:m.rd+(b.rd||0)+t.rd+j.rd+q.rd+(a.lrd||0),init:m.init+(b.init||0)+a.init+t.init+j.init+q.init,armor:Math.round(a.val*(1+.1*(m.aq||0)))+t.armor,ap:Math.max(5,9+t.ap+j.ap+(pg.includes('laeufer')?1:0))}};
