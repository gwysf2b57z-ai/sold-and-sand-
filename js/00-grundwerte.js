'use strict';
/* Sold und Stahl – Grundwerte (Teil 0, Reihenfolge zählt) */
/* ================= Grundwerte ================= */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let SPEED=1;try{SPEED=+localStorage.getItem('soldundstahl-speed')||1}catch(e){}
const D=ms=>Math.round(ms*(RM?.35:1)/SPEED);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const WEAPONS={
  knueppel:{name:'Knüppel',min:15,max:25,pen:.15,armor:.6,hit:0,ap:4,range:1,price:40},
  beil:{name:'Beil',min:30,max:40,pen:.25,armor:1.3,hit:0,ap:4,range:1,price:220},
  speer:{name:'Speer',min:25,max:30,pen:.25,armor:.9,hit:20,ap:4,range:1,price:180},
  schild:{name:'Kurzschwert & Schild',min:25,max:35,pen:.2,armor:.75,hit:10,ap:4,range:1,price:320,mdef:10,rdef:15},
  gabel:{name:'Heugabel',min:30,max:45,pen:.3,armor:1.0,hit:5,ap:6,range:2,price:70},
  hammer:{name:'Kriegshammer',min:30,max:40,pen:.5,armor:2.0,hit:0,ap:5,range:1,price:750},
  langschwert:{name:'Langschwert',min:45,max:60,pen:.25,armor:1.0,hit:5,ap:6,range:1,price:950},
  bogen:{name:'Jagdbogen',min:30,max:45,pen:.35,armor:.55,hit:0,ap:5,range:6,price:260,ranged:true},
  armbrust:{name:'Armbrust',min:40,max:60,pen:.5,armor:.8,hit:10,ap:6,range:5,price:680,ranged:true},
  biss:{name:'Biss',min:20,max:35,pen:.4,armor:.7,hit:0,ap:4,range:1,price:0,natural:true},
};
const ARMORS={
  kleidung:{name:'Kleidung',val:10,init:0,price:0},
  wams:{name:'Gesteppter Wams',val:50,init:-2,price:120},
  leder:{name:'Lederharnisch',val:85,init:-5,price:320},
  kette:{name:'Kettenhemd',val:140,init:-10,price:950},
  platte:{name:'Plattenharnisch',val:210,init:-18,price:2200},
  fell:{name:'Fell',val:0,init:0,price:0,natural:true},
};
const BGS={
  tageloehner:{name:'Tagelöhner',hp:[45,55],ms:[40,48],rs:[30,38],md:[0,4],rd:[0,4],init:[90,100],cost:[70,100],wage:6,weapon:'knueppel',armor:'kleidung',w:4,pro:'Billig',con:'Durchschnitt in allem',story:['Hat in {ort} jeden Dreck geschleppt, der bezahlt wurde.','Lebte von der Hand in den Mund, bis der Hunger ihn zum Werber trieb.']},
  bauer:{name:'Bauer',hp:[52,62],ms:[44,52],rs:[30,38],md:[0,5],rd:[0,5],init:[88,98],cost:[110,150],wage:8,weapon:'gabel',armor:'kleidung',w:4,pro:'Zäh, kann mit der Heugabel umgehen',con:'Langsam',story:['Bestellte die Felder bei {ort}, bis Plünderer den Hof anzündeten.','Drei Missernten in Folge. Jetzt verkauft er seinen Arm statt Korn.']},
  holzfaeller:{name:'Holzfäller',hp:[58,68],ms:[46,54],rs:[28,34],md:[0,4],rd:[0,4],init:[85,95],cost:[150,190],wage:10,weapon:'beil',armor:'kleidung',w:3,pro:'Viel Leben, schwingt die Axt',con:'Schwerfällig, schlechter Schütze',story:['Hat in den Wäldern um {ort} mehr Bäume gefällt, als er zählen kann.','Ein Streit um Holzrechte endete blutig. Seitdem zieht er umher.']},
  dieb:{name:'Dieb',hp:[40,50],ms:[42,50],rs:[38,46],md:[4,9],rd:[6,11],init:[110,122],cost:[130,170],wage:10,weapon:'knueppel',armor:'kleidung',w:3,pro:'Schnell und schwer zu treffen',con:'Wenig Leben',story:['In {ort} sucht man ihn noch immer wegen eines Silberkelchs.','Wuchs in den Gassen auf und weiß, wann man zusticht.']},
  bettler:{name:'Bettler',hp:[38,46],ms:[34,42],rs:[28,34],md:[0,3],rd:[0,3],init:[85,95],cost:[30,50],wage:4,weapon:'knueppel',armor:'kleidung',w:3,pro:'Spottbillig',con:'Schwach in allem',story:['Saß jahrelang vor dem Tor von {ort}. Jeder Sold ist mehr als ein Almosen.','Hat nichts zu verlieren, und genau so kämpft er auch.']},
  spielmann:{name:'Spielmann',hp:[42,50],ms:[38,46],rs:[40,48],md:[2,6],rd:[2,6],init:[105,118],cost:[90,130],wage:8,weapon:'knueppel',armor:'kleidung',w:2,pro:'Hebt die Stimmung, flink',con:'Kein Kämpfer',story:['Sang auf den Märkten von {ort}, bis ihm die Lieder ausgingen.','Will die Heldentaten der Kompanie besingen, am liebsten aus sicherer Entfernung.'],moraleAura:true},
  moench:{name:'Wandermönch',hp:[46,54],ms:[38,46],rs:[30,36],md:[3,8],rd:[3,8],init:[90,100],cost:[110,150],wage:8,weapon:'knueppel',armor:'kleidung',w:2,pro:'Unerschütterlich, heilt nebenbei',con:'Schwacher Angreifer',story:['Verließ das Kloster bei {ort}, um die Welt zu sehen. Die Welt war grausamer als erwartet.','Betet vor jedem Kampf. Manche lachen, die Klugen beten mit.'],steady:true},
  jaeger:{name:'Jäger',hp:[45,55],ms:[40,48],rs:[52,60],md:[0,5],rd:[3,8],init:[105,115],cost:[190,240],wage:12,weapon:'bogen',armor:'kleidung',w:3,pro:'Guter Schütze',con:'Schwach im Nahkampf',story:['Jagte Rotwild in den Forsten um {ort}.','Trifft ein Kaninchen auf hundert Schritt. Menschen bewegen sich langsamer.']},
  schmied:{name:'Schmied',hp:[58,68],ms:[48,56],rs:[30,36],md:[2,6],rd:[0,4],init:[88,96],cost:[230,290],wage:14,weapon:'beil',armor:'wams',w:2,pro:'Stark, eigene Rüstung',con:'Langsam',story:['Hat in {ort} Hufeisen geschmiedet. Jetzt will er sehen, was Stahl wirklich aushält.','Seine Schmiede brannte nieder. Den Hammer hat er behalten.']},
  waechter:{name:'Stadtwächter',hp:[55,62],ms:[55,62],rs:[35,42],md:[6,10],rd:[5,9],init:[95,105],cost:[340,420],wage:18,weapon:'speer',armor:'wams',w:2,pro:'Ausgebildeter Kämpfer',con:'Teuer',story:['Stand zehn Jahre am Tor von {ort}. Der Sold war zu niedrig, die Langeweile zu groß.','Wurde aus der Wache geworfen, weil er den falschen Adligen festnahm.']},
  soeldner:{name:'Alter Söldner',hp:[56,64],ms:[58,64],rs:[42,48],md:[8,12],rd:[6,10],init:[95,105],cost:[450,560],wage:22,weapon:'beil',armor:'leder',w:1,pro:'Erfahren, unerschrocken',con:'Teuer, schon älter',story:['Hat unter drei Bannern gekämpft und zwei davon fallen sehen.','Kennt jeden Trick. Ob er noch schnell genug ist, wird sich zeigen.'],lvlBonus:1},
  knappe:{name:'Verstoßener Knappe',hp:[58,66],ms:[62,68],rs:[38,44],md:[10,14],rd:[8,12],init:[100,108],cost:[650,780],wage:28,weapon:'schild',armor:'leder',w:1,pro:'Ritterlich ausgebildet',con:'Sehr teuer',story:['Sein Herr in {ort} hat ihn verstoßen. Er will beweisen, dass das ein Fehler war.','Wurde zum Ritter erzogen und um den Ritterschlag betrogen.']},
};
/* Charakterzüge: jeder Söldner hat 1 bis 2 davon */
const TRAITS={
  mutig:{name:'Mutig',good:true,desc:'+15 Moral, +3 Abwehr N',mod:{md:3},morale:15},
  feige:{name:'Feige',good:false,desc:'−15 Moral, +5 Initiative',mod:{init:5},morale:-15},
  kraeftig:{name:'Kräftig',good:true,desc:'+8 Leben',mod:{hp:8}},
  schmaechtig:{name:'Schmächtig',good:false,desc:'−6 Leben, +5 Initiative',mod:{hp:-6,init:5}},
  flink:{name:'Flink',good:true,desc:'+10 Initiative',mod:{init:10}},
  schwerfaellig:{name:'Schwerfällig',good:false,desc:'−10 Initiative',mod:{init:-10}},
  scharfaeugig:{name:'Scharfäugig',good:true,desc:'+6 Fernkampf',mod:{rs:6}},
  kurzsichtig:{name:'Kurzsichtig',good:false,desc:'−6 Fernkampf',mod:{rs:-6}},
  harteknochen:{name:'Harte Knochen',good:true,desc:'Todesrisiko −15 %',death:-15},
  zerbrechlich:{name:'Zerbrechlich',good:false,desc:'Todesrisiko +15 %',death:15},
  lernbegierig:{name:'Lernbegierig',good:true,desc:'+25 % Erfahrung',xp:1.25},
  begriffsstutzig:{name:'Begriffsstutzig',good:false,desc:'−25 % Erfahrung',xp:.75},
  genuegsam:{name:'Genügsam',good:true,desc:'Sold −2',wage:-2},
  gierig:{name:'Gierig',good:false,desc:'Sold +3',wage:3},
  gluecklich:{name:'Glückspilz',good:true,desc:'+4 Abwehr N und F',mod:{md:4,rd:4}},
  pechvogel:{name:'Pechvogel',good:false,desc:'−4 Abwehr N und F',mod:{md:-4,rd:-4}},
  blutdurstig:{name:'Blutdurstig',good:true,desc:'+10 % Schaden, Moral steigt bei Toden',dmg:1.1},
  zoegerlich:{name:'Zögerlich',good:false,desc:'−5 Nahkampf',mod:{ms:-5}},
  trinker:{name:'Trinker',good:false,desc:'−4 Nahkampf und Fernkampf, +10 Moral',mod:{ms:-4,rs:-4},morale:10},
  eisern:{name:'Eiserner Wille',good:true,desc:'+20 Moral',morale:20},
};
const TRAIT_PAIRS=[['mutig','feige'],['kraeftig','schmaechtig'],['flink','schwerfaellig'],['scharfaeugig','kurzsichtig'],['harteknochen','zerbrechlich'],['lernbegierig','begriffsstutzig'],['genuegsam','gierig'],['gluecklich','pechvogel']];
const BG_TRAITS={dieb:['flink','gluecklich'],holzfaeller:['kraeftig','schwerfaellig'],bettler:['schmaechtig','pechvogel','genuegsam'],moench:['eisern','genuegsam'],spielmann:['trinker','flink'],soeldner:['mutig','gierig','trinker'],knappe:['mutig','gierig'],jaeger:['scharfaeugig'],waechter:['mutig'],tageloehner:['genuegsam']};
function rollTraits(bg){
  const out=[];const rn=Math.random(),n=rn<.78?0:rn<.97?1:2;let tries=0;
  while(out.length<n&&tries++<40){const pool=(BG_TRAITS[bg]&&Math.random()<.7)?BG_TRAITS[bg]:Object.keys(TRAITS);const t=pick(pool);
    if(out.includes(t))continue;const pair=TRAIT_PAIRS.find(p=>p.includes(t));if(pair&&pair.some(x=>out.includes(x)))continue;out.push(t)}
  return out;
}
const traitSum=(m,k)=>allTraits(m).reduce((a,t)=>a+(TRAITS[t][k]||0),0);
const traitMul=(m,k)=>allTraits(m).reduce((a,t)=>a*(TRAITS[t][k]||1),1);
function traitMod(m){const o={hp:0,ms:0,rs:0,md:0,rd:0,init:0};allTraits(m).forEach(t=>{const md=TRAITS[t].mod;if(md)for(const k in md)o[k]+=md[k]});return o}
function traitChips(m){const tp=typeof tempTraits==='function'?tempTraits(m):[];return `<div class="injs">${(m.traits||[]).map(t=>`<span class="chip trait ${TRAITS[t].good?'good':'bad'}" title="Dauerhaft. ${esc(TRAITS[t].desc)}">${TRAITS[t].name} <span class="num">${esc(TRAITS[t].desc)}</span></span>`).join('')}${tp.map(t=>`<span class="chip trait temp ${TRAITS[t].good?'good':'bad'}" title="Vorübergehend: wird bei ${TEND_PERM} dauerhaft, verblasst ohne Wiederholung">${TRAITS[t].name} ${m.tend[t].n}/${TEND_PERM} <span class="num">${esc(TRAITS[t].desc)}</span></span>`).join('')}</div>`}
/* Laufbahnen: das Jobsystem der Kompanie. Ab Stufe 2 frei im Lager wählbar. */
const JOBS={
  rekrut:{name:'Rekrut',desc:'Noch keine Laufbahn. Ab Stufe 2 wählbar.',bonus:{},ability:null},
  schildtraeger:{name:'Schildträger',desc:'+5 Leben, +5 Nahkampfabwehr. Fähigkeit: Schildwall.',bonus:{hp:5,md:5},ability:'wall'},
  haudegen:{name:'Haudegen',desc:'+5 Leben, +4 Nahkampf. Fähigkeit: Wuchtschlag.',bonus:{hp:5,ms:4},ability:'smash'},
  schuetze:{name:'Schütze',desc:'+6 Fernkampf, +3 Fernabwehr. Fähigkeit: Gezielter Schuss.',bonus:{rs:6,rd:3},ability:'aim'},
  feldscher:{name:'Feldscher',desc:'+5 Initiative, +2 Abwehr. Fähigkeit: Verbinden.',bonus:{init:5,md:2,rd:2},ability:'heal'},
};
const ABIL={
  wall:{name:'Schildwall',ap:4,desc:'+15 Abwehr bis zum nächsten eigenen Zug.',target:'self'},
  smash:{name:'Wuchtschlag',ap:6,desc:'Nahkampfangriff, −5 Treffer, ×1,5 Schaden.',target:'enemy',melee:true,hit:-5,mult:1.5},
  aim:{name:'Gezielter Schuss',ap:7,desc:'Fernangriff, +15 Treffer, ×1,2 Schaden.',target:'enemy',ranged:true,hit:15,mult:1.2},
  heal:{name:'Verbinden',ap:5,desc:'Heilt einen angrenzenden Verbündeten (oder sich selbst) um 15 + 2 je Stufe.',target:'ally'},
};
const FOES={
  dieb:{name:'Strauchdieb',hp:[45,55],ms:[42,50],rs:[30,35],md:[0,5],rd:[0,5],init:[90,100],weapons:['knueppel','beil','speer'],armors:['kleidung','wams'],xp:15},
  wilderer:{name:'Wilderer',hp:[40,50],ms:[38,45],rs:[48,56],md:[0,4],rd:[3,8],init:[100,110],weapons:['bogen'],armors:['kleidung'],xp:15},
  wolf:{name:'Grauwolf',hp:[40,50],ms:[52,58],rs:[0,0],md:[10,14],rd:[10,14],init:[125,135],weapons:['biss'],armors:['fell'],ap:12,xp:15},
  deserteur:{name:'Deserteur',hp:[55,65],ms:[55,62],rs:[35,40],md:[6,10],rd:[6,10],init:[95,105],weapons:['schild','speer','beil'],armors:['leder','wams'],xp:25},
  hauptmann:{name:'Abtrünniger Hauptmann',hp:[70,80],ms:[66,72],rs:[40,45],md:[12,15],rd:[10,12],init:[100,105],weapons:['langschwert','hammer'],armors:['kette'],xp:50},
};
const rep=(k,n)=>Array.from({length:n},()=>k);
