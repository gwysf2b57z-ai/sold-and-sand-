'use strict';
/* Sold und Stahl – v42: 100 legendäre Waffen und Rüstungen (Werte je Feldzug ausgewürfelt) (Teil 27, Reihenfolge zählt) */
/* ================= v42: 100 legendäre Waffen und Rüstungen (Werte je Feldzug ausgewürfelt) ================= */
const LEG_W=[
 ['langschwert','Morgenrot'],['langschwert','Aschenkuss'],['langschwert','Nebelklinge'],['langschwert','Königsmahd'],['langschwert','Letzter Schwur'],
 ['zweihaender','Grabesruh'],['zweihaender','Bergspalter'],['zweihaender','Schwarzer Mittag'],['zweihaender','Der Fünfzehnte Henker'],
 ['saebel','Steppenwind'],['saebel','Mondsichel'],['saebel','Rotes Lächeln'],['saebel','Fuchszahn'],
 ['dolch','Flüsterdorn'],['dolch','Natternzunge'],['dolch','Letzter Atem'],['dolch','Bettlers Rache'],
 ['beil','Wolfsbeil'],['beil','Holzfällers Groll'],['beil','Krähenkerbe'],['beil','Hungerbeil'],
 ['streitaxt','Schädelspalter'],['streitaxt','Eisbart'],['streitaxt','Donnerkeil'],['streitaxt','Torbrecher'],
 ['hammer','Ambosswut'],['hammer','Glockenschlag'],['hammer','Knochenmühle'],['hammer','Bischofsfaust'],
 ['flegel','Erntezorn'],['flegel','Kettenhund'],['flegel','Stummer Drescher'],
 ['picke','Rabenschrei'],['picke','Helmknacker'],['picke','Bergmannsfluch'],
 ['speer','Sonnenstich'],['speer','Pfahl des Grafen'],['speer','Wellenbrecher'],
 ['glefe','Sichelmond'],['glefe','Rossfeind'],['glefe','Turmwächterin'],
 ['schild','Eichenherz'],['schild','Ewige Wacht'],
 ['turmschild','Festungsmauer'],['turmschild','Wall der Witwen'],
 ['bogen','Krähenruf'],['bogen','Morgenpirsch'],['bogen','Schwalbenflug'],
 ['langbogen','Fernes Gewitter'],['langbogen','Sternenschütze'],['langbogen','Taubenfall'],
 ['armbrust','Bolzenkönigin'],['armbrust','Höllenwinde'],['armbrust','Stiller Richter'],
 ['schleuder','Hirtenzorn'],['wurfspeer','Blitzbündel'],
];
const LEG_A=[
 ['gambeson','Pilgermantel'],['gambeson','Bettlerseide'],['gambeson','Rotes Wams'],['gambeson','Fahnenträgers Rock'],['gambeson','Wandererschutz'],
 ['leder','Wolfshaut'],['leder','Nachtfell'],['leder','Bärenleder'],['leder','Schattenwams'],['leder','Gerberlohn'],
 ['schuppe','Drachenhaut'],['schuppe','Kleid des Fischkönigs'],['schuppe','Wurmpanzer'],['schuppe','Echsenhemd'],['schuppe','Kupferschuppen'],
 ['lamelle','Steppenfürst'],['lamelle','Tausend Plättchen'],['lamelle','Rostrot'],['lamelle','Eisenblätter'],['lamelle','Ahnenpanzer'],
 ['kette','Spinnennetz'],['kette','Silberringe'],['kette','Ring der Treuen'],['kette','Mondkette'],['kette','Kette des Büßers'],['kette','Leichter Morgen'],
 ['platte','Bollwerk'],['platte','Grauer Turm'],['platte','Sonnenharnisch'],['platte','Eherne Haut'],['platte','Totengräbers Wehr'],
 ['ritter','Ritter ohne Namen'],['ritter','Goldener Eid'],['ritter','Kaiserharnisch'],['ritter','Witwers Stolz'],['ritter','Letzte Bastion'],
];
const LEG_ORIG=['Geschmiedet in einer Nacht ohne Mond.','Aus dem Grab eines vergessenen Fürsten.','Ein Zwergenschmied soll daran sieben Jahre gearbeitet haben.','Gefunden im Schlamm eines alten Schlachtfelds.','Einst Beute eines Orkhäuptlings.','Ein Kloster hütete es, bis es brannte.','Es wechselte bei jedem Krieg den Besitzer.','Die Schmiede, die es schuf, gibt es nicht mehr.','Ein Hauptmann verspielte es beim Würfeln.','Es lag hundert Jahre unter dem Eis.','Ein König ließ es für seinen Leibwächter fertigen.','Händler schwören, es sei verflucht.'];
const LEG_RUM=['Man sagt, es kennt den Namen seines Trägers.','Wer es führt, schläft schlecht.','Die Alten spucken aus, wenn sie es sehen.','In kalten Nächten summt es leise.','Kein Rost hat es je berührt.','Es soll nie zweimal denselben Herrn gehabt haben.','Hunde knurren, wenn es in der Nähe ist.','Seine Spuren findet man in vielen Liedern.','Wer es trug, kehrte immer heim. Bis auf einen.','Die Kerben darin erzählen von alten Siegen.'];
const LEG_COL=[['#3a3f52','#14161f'],['#6b1f1f','#2a0b0b'],['#2f4d3a','#11201a'],['#7a6a3a','#3a2f12'],['#4a2f5a','#1d1024'],['#2d4a5e','#0f1d27'],['#8a8f96','#3a3e43'],['#5a3a22','#24160c'],['#9b7a2a','#4a3608']];
const LEG_TPL_W=look=>{let best=null;for(const[k,d]of Object.entries(WEAPONS)){if(d.legendary||d.natural||k.startsWith('__'))continue;if(((d.look||k)===look)&&(!best||(d.tier||0)>(best.tier||0)))best=d}return best};
const LEG_TPL_A=look=>{let best=null;for(const[k,d]of Object.entries(ARMORS)){if(d.legendary||d.natural||!d.price)continue;if(((d.look||k)===look)&&(!best||d.val>best.val))best=d}return best};
const LEG_FXW=['blut','brand','saug','krit','henk','schreck','stun','spalt','rausch','praez'];
const LEG_FXA=['dorn','regen','leben','wehr','zaeh','mut','leicht'];
const LEG_FIXED={graukling:{krit:.15},witwenmacher:{spalt:15},sturmbogen:{praez:8},eidbrecher:{henk:1.5},dornenspeer:{blut:7},schwurschild:{saug:.2},nachtharnisch:{leicht:8},lindwurm:{zaeh:.12}};
LEG_W.forEach(([look,name],i)=>{WEAPONS['lw'+(i+1)]={name,look,legendary:true,min:1,max:2,pen:.3,armor:1,hit:0,ap:4,range:1,price:5000}});
LEG_A.forEach(([look,name],i)=>{const k='la'+(i+1);ARMORS[k]={name,look,legendary:true,val:100,init:0,price:5000}});
let LEG_SEED=null;
function legRoll(seed){
  const rnd=mulberry(seed|0),U=(a,b)=>a+(b-a)*rnd(),I=(a,b)=>Math.floor(U(a,b+1)),P=a=>a[Math.floor(rnd()*a.length)];
  const pickFx=(pool,n)=>{const p=pool.slice(),o=[];while(o.length<n&&p.length)o.push(p.splice(Math.floor(rnd()*p.length),1)[0]);return o};
  const nfx=()=>rnd()<.25?3:2;
  const rollW=(fx,d,k)=>{const v={};for(const f of fx){
    if(f==='blut')v.blut=I(5,9);if(f==='brand')v.brand=I(4,7);if(f==='saug')v.saug=+U(.2,.35).toFixed(2);if(f==='krit')v.krit=+U(.12,.22).toFixed(2);
    if(f==='henk')v.henk=+U(1.4,1.7).toFixed(1);if(f==='schreck')v.schreck=I(8,15);if(f==='stun')v.stun=+U(.12,.22).toFixed(2);if(f==='spalt')v.spalt=I(10,20);
    if(f==='rausch')v.rausch=2;if(f==='praez')v.praez=I(6,12);}
    return v};
  LEG_W.forEach(([look],i)=>{const k='lw'+(i+1),b=LEG_TPL_W(look),d=WEAPONS[k];if(!b)return;
    const m=U(1.12,1.3);d.min=Math.round(b.min*m);d.max=Math.round(b.max*m*U(1.0,1.08));d.pen=+(b.pen+U(.03,.12)).toFixed(2);d.armor=+(b.armor*U(1.0,1.2)).toFixed(2);
    d.hit=(b.hit||0)+I(3,10);d.ap=b.ap;d.range=b.range;d.ranged=!!b.ranged;if(b.mdef){d.mdef=b.mdef+I(3,8);d.rdef=b.rdef+I(4,10)}else{delete d.mdef;delete d.rdef}
    let fx=pickFx(LEG_FXW,nfx());if(rnd()<.3&&b.ap>3){d.ap=b.ap-1;d.lap=1}else delete d.lap;
    if(b.ranged&&rnd()<.4){d.range=b.range+1;d.lrng=1}else delete d.lrng;
    d.lfx=rollW(fx,d,k);if(d.lfx.praez)d.hit+=d.lfx.praez;
    d.price=4000+I(0,20)*100;d.lore=P(LEG_ORIG)+' '+P(LEG_RUM)});
  LEG_A.forEach(([look],i)=>{const k='la'+(i+1),b=LEG_TPL_A(look),d=ARMORS[k];if(!b)return;
    d.val=Math.round(b.val*U(1.12,1.3));d.init=Math.round(b.init*U(.45,.8));delete d.lhp;delete d.lmd;delete d.lrd;
    const v={};for(const f of pickFx(LEG_FXA,nfx())){
      if(f==='dorn')v.dorn=+U(.2,.35).toFixed(2);if(f==='regen')v.regen=I(3,6);if(f==='leben'){v.leben=I(8,16);d.lhp=v.leben}
      if(f==='wehr'){v.wehr=I(5,10);d.lmd=v.wehr;d.lrd=v.wehr}if(f==='zaeh')v.zaeh=+U(.08,.15).toFixed(2);if(f==='mut')v.mut=I(10,20);
      if(f==='leicht'){v.leicht=I(6,12);d.init+=v.leicht}}
    d.lfx=v;d.price=4500+I(0,20)*100;d.lore=P(LEG_ORIG)+' '+P(LEG_RUM);ARMCOL[k]=P(LEG_COL)});
  for(const[k,fx]of Object.entries(LEG_FIXED)){const d=WEAPONS[k]||ARMORS[k];if(!d||d.lfx)continue;d.lfx=fx;if(fx.praez)d.hit+=fx.praez;if(fx.leicht)d.init+=fx.leicht}
  LEG_SEED=seed;
}
LEGENDARY=[...Object.keys(WEAPONS).filter(k=>WEAPONS[k].legendary).map(k=>({t:'w',k})),...Object.keys(ARMORS).filter(k=>ARMORS[k].legendary).map(k=>({t:'a',k}))];
legRoll(4242);
function legSync(){if(!S)return;if(!S.legSeed)S.legSeed=(((S.seed|0)^0x5bd1e995)>>>0)||7;if(LEG_SEED!==S.legSeed)legRoll(S.legSeed)}
const LEGFX_TXT={blut:v=>`Blutung ${v}/Rd`,brand:v=>`Brand ${v}/Rd (3 Rd)`,saug:v=>`Lebensraub ${Math.round(v*100)} %`,krit:v=>`${Math.round(v*100)} % Doppelschlag`,henk:v=>`×${v} gg. Verwundete`,schreck:v=>`Schrecken −${v} Moral`,stun:v=>`${Math.round(v*100)} % Betäuben`,spalt:v=>`Spaltet ${v} Rüstung`,rausch:()=>`Blutrausch +2 AP`,praez:v=>`Präzise +${v}`,
  dorn:v=>`Dornen ${Math.round(v*100)} %`,regen:v=>`+${v} Leben/Rd`,leben:v=>`+${v} Leben`,wehr:v=>`+${v} Abwehr`,zaeh:v=>`−${Math.round(v*100)} % Schaden`,mut:v=>`+${v} Moral`,leicht:v=>`Leicht +${v} Ini`};
const legFxText=d=>{if(!d||!d.lfx)return '';const l=Object.entries(d.lfx).map(([k,v])=>LEGFX_TXT[k]?LEGFX_TXT[k](v):'');if(d.lap)l.push('Leicht −1 AP');if(d.lrng)l.push('Weitschuss +1');return l.filter(Boolean).join(' · ')};
const itemStats__27_vor=itemStats;
function itemStats__27(it){const s=itemStats__27_vor(it),d=itemDef(it);const x=d&&d.legendary?legFxText(d):'';return x?s+' · ✦ '+x:s}
itemStats=itemStats__27;
const newGame__27_vor=newGame;
function newGame__27(){const r=newGame__27_vor.apply(this,arguments);S.legSeed=null;legSync();return r}
newGame=newGame__27;
let LEG_ATK=null;
const doAttack__27_vor=doAttack;
async function doAttack__27(a,t,abil){const p=LEG_ATK;LEG_ATK=a;try{return await doAttack__27_vor(a,t,abil)}finally{LEG_ATK=p}}
doAttack=doAttack__27;
const applyDamage__27_vor=applyDamage;
function applyDamage__27(t,D,w){
  const a=LEG_ATK,ok=!!(a&&w&&WEAPONS[a.weapon]&&w.name===WEAPONS[a.weapon].name),fx=(ok&&w.lfx)||{},tf=(ARMORS[t.armorKey]&&ARMORS[t.armorKey].lfx)||{};
  if(fx.krit&&Math.random()<fx.krit){D*=2;setTimeout(()=>B&&float(t,'Doppelschlag!','#ffd27a',.95,1),D_(120))}
  if(fx.henk&&t.hp<t.hpMax*.35)D*=fx.henk;
  if(tf.zaeh)D*=1-tf.zaeh;
  const r=applyDamage__27_vor(t,Math.round(D),w);
  if(!ok)return r;
  if(fx.spalt&&t.armor>0){const x=Math.min(t.armor,fx.spalt);t.armor-=x;r.arm+=x}
  if(t.hp>0){
    if(fx.blut){(t.dots=t.dots||[]).push({dmg:fx.blut,turns:2,name:'Blutet',src:a})}
    if(fx.brand){(t.dots=t.dots||[]).push({dmg:fx.brand,turns:3,name:'Brennt',src:a})}
    if(fx.stun&&!t.stun&&Math.random()<fx.stun){t.stun=1;setTimeout(()=>B&&float(t,'betäubt!','#e3b866',.9,1),D_(300));addLog(`${t.name} ist betäubt (${w.name}).`,'sys')}
    if(fx.schreck)changeMorale(t,-fx.schreck,w.name);
  }else if(fx.rausch){a.ap+=fx.rausch;setTimeout(()=>B&&float(a,'Blutrausch +'+fx.rausch+' AP','#ff7a4a',.85),D_(250))}
  if(fx.saug&&r.hp>0&&a.hp>0&&a.hp<a.hpMax){const h=Math.min(a.hpMax-a.hp,Math.max(1,Math.round(r.hp*fx.saug)));a.hp+=h;setTimeout(()=>B&&float(a,'+'+h,'#9cc46a',.8),D_(260))}
  if(tf.dorn&&!w.ranged&&r.hp>0&&a.hp>1){const x=Math.min(a.hp-1,Math.max(1,Math.round(r.hp*tf.dorn)));a.hp-=x;setTimeout(()=>B&&float(a,'−'+x+' Dornen','#c58cff',.8),D_(300))}
  return r}
applyDamage=applyDamage__27;
const unitFromMerc__27_vor=unitFromMerc;
function unitFromMerc__27(m){const u=unitFromMerc__27_vor(m),a=ARMORS[m.armor],fx=a&&a.lfx;if(u&&fx){if(fx.regen)u.regen=Math.max(u.regen||0,fx.regen);if(fx.mut)u.morale=Math.min(100,(u.morale||0)+fx.mut)}return u}
unitFromMerc=unitFromMerc__27;
/* ================= v55: Talentbäume ausgebaut, Ast-Boni, Sonder-Talente ================= */
const CAP_COST=2;
const tR5=v=>v<10?Math.round(v):Math.round(v/5)*5;
/* Höhere Stufen sind spürbar stärker: Stufe 1 ×1, Stufe 10 ×1,6 */
TREE.forEach(br=>br.nodes.forEach((n,ti)=>{const f=TFX[n.id];if(!f||f._sc)return;f._sc=1;const k=1+.07*ti;if(ti<2)return;
  for(const x of['hit','dmg','arm','pen','def','dred'])if(f[x])f[x]=tR5(f[x]*k);
  if(f.st)for(const x in f.st)if(x!=='ap')f.st[x]=tR5(f.st[x]*k);
  for(const o of[f.turn,f.kill])if(o)for(const x of['heal','mor','gold'])if(o[x])o[x]=tR5(o[x]*k);
  n.desc=tDesc(f)}));
/* Ast-Bonus: ab 5 und ab 10 gelernten Talenten eines Astes */
const BR_BONUS=[{ms:5},{rs:5},{init:10},{hp:10},{ms:3,init:5},{ms:5},{md:5},{mor:10},{ms:3,md:3},{hp:10},{ms:3,hp:5},{ms:3,rs:3},{rd:5,md:2},{hp:8},{ms:3,rs:3},{init:8},{init:10},{rs:5},{hp:8,mor:5},{md:3,rd:3},{armor:10,hp:5}];
TREE.forEach((br,i)=>br.bonus=BR_BONUS[i]||{hp:5});
const brBonTxt=b=>Object.entries(b).map(([k,v])=>`+${v} ${TSTAT_N[k]}`).join(', ');
const brLearned=(m,br)=>br.nodes.filter(n=>(m.talents||[]).includes(n.id)).length;
const brLevel=(m,br)=>{const n=brLearned(m,br);return n>=10?2:n>=5?1:0};
/* Sonder-Talente: Krönung eines Astes, zwei zur Wahl, nur eines je Ast */
const SPC_T={saug:v=>`heilt sich um ${Math.round(v*100)} % des verursachten Schadens`,blut:v=>`lässt das Ziel bluten (${v} je Runde, 2 Runden)`,gift:v=>`vergiftet das Ziel (${v} je Runde, 3 Runden)`,
  stun:v=>`${Math.round(v*100)} % Chance, das Ziel zu betäuben`,schreck:v=>`das Ziel verliert ${v} Moral`,spalt:v=>`spaltet zusätzlich ${v} Rüstung`,mark:v=>`markiert das Ziel (alle Verbündeten +${v} Treffer bis zur nächsten Runde)`,
  exec:v=>`ein Treffer, der das Ziel unter ${Math.round(v*100)} % Leben drückt, tötet es`,krit:v=>`${Math.round(v*100)} % Chance auf doppelten Schaden`,
  terror:v=>`jeder Kill: Feinde bis 3 Felder um das Opfer verlieren ${v} Moral`,ripost:()=>`kontert jeden verfehlten Nahkampfangriff gegen ihn`,
  auraHeal:v=>`zu Beginn seines Zuges heilen er und Verbündete bis 2 Felder ${v} Leben`,phx:v=>`einmal pro Kampf steht er nach einem tödlichen Treffer mit ${Math.round(v*100)} % Leben wieder auf`,
  dorn:v=>`Nahkämpfer, die ihn verletzen, erleiden ${Math.round(v*100)} % des Schadens selbst`};
const GIVE_N={unerschuetterlich:'Unerschütterlich (keine Flanke, kein Moralverlust)',pirsch:'Pirschgang (Wald und Hügel kosten 1 AP weniger, Schüsse durch Wald nur −5 je Feld)',kalt:'Kaltblütig (darf neben Feinden schießen)',adlerauge:'+1 Reichweite',meuchler:'Meuchler (Kill gibt einmal pro Zug 3 AP)',vorbild:'Vorbild (Verbündete bis 2 Felder verlieren halb so viel Moral)'};
function CAP(name,f,sp,gives){const n=G(name,f);const x=TFX[n.id];x.cap=1;x.n=name;x.sp=sp||{};x.gives=gives||[];
  x.scs=x.sp.c?x.sp.c.split(' ').map(k=>TCOND[k][1]):[];
  const fb={...f};delete fb.st;delete fb.cs;const stx=f.st?tDesc({st:f.st}):'';
  let base=(fb.hit||fb.dmg||fb.arm||fb.pen||fb.def||fb.dred||fb.turn||fb.kill||fb.apc)?tDesc(fb):'';
  const sc=x.sp.c?x.sp.c.split(' ').map(k=>TCOND[k][0]).join(' und '):'';
  const st=Object.entries(x.sp).filter(([k])=>k!=='c'&&k!=='aura'&&SPC_T[k]).map(([k,v])=>SPC_T[k](v));
  if(x.sp.aura){const a=x.sp.aura,p=[];if(a.hit)p.push(`+${a.hit} Treffer`);if(a.def)p.push(`+${a.def} Abwehr`);st.push(`er und Verbündete bis 2 Felder: ${p.join(' und ')}`)}
  let sx=st.join('; ');if(sx&&base&&(x.sp.c||'')===(f.c||'')&&f.c){base=base.replace(/\.$/,'; '+sx+'.');sx=''}
  if(sx)sx=(sc?sc.charAt(0).toUpperCase()+sc.slice(1)+': ':'')+(sc?sx:sx.charAt(0).toUpperCase()+sx.slice(1))+'.';
  const gx=(gives||[]).map(g=>'Erhält '+(GIVE_N[g]||g)+'.').join(' ');
  n.desc=[stx,base,sx,gx].filter(Boolean).join(' ');n.cap=1;return n}
const CAPS=[
  [CAP('Speerwald',{c:'reach2',hit:15,dmg:20},{c:'reach2',mark:15}),CAP('Pfähler',{c:'reach2',dmg:10},{c:'reach2',stun:.25,spalt:15})],
  [CAP('Falkenauge',{st:{rs:10}},{c:'ranged',krit:.25}),CAP('Kopfschuss',{c:'far',dmg:25},{c:'ranged',exec:.3})],
  [CAP('Pfeilsturm',{c:'ranged',hit:10,kill:{ap:3}}),CAP('Geisterläufer',{st:{init:15,rd:10},turn:{ap:1}})],
  [CAP('Eherner Wall',{st:{armor:30,hp:15},dred:15},null,['unerschuetterlich']),CAP('Stachelwall',{st:{armor:20,hp:10}},{dorn:.4})],
  [CAP('Schattenklinge',{c:'flank',dmg:25},{blut:8},['kalt']),CAP('Rudelführer',{c:'flank',hit:10},{aura:{hit:10}})],
  [CAP('Scharfrichter',{c:'foeLow',dmg:20},{exec:.35,terror:15}),CAP('Kettenbrecher',{c:'melee',arm:40},{c:'melee',spalt:20,stun:.15})],
  [CAP('Königsschild',{st:{md:10,rd:10}},{ripost:1}),CAP('Lebender Wall',{def:10},{aura:{def:10}})],
  [CAP('Kriegsherr',{turn:{mor:10}},{aura:{hit:10,def:5}}),CAP('Feldscher der Kompanie',{st:{mor:10}},{auraHeal:8})],
  [CAP('Fechtmeister',{c:'duel',def:15,hit:10},{ripost:1}),CAP('Ehrenhändel',{c:'duel',dmg:20,pen:20},{c:'duel',saug:.3})],
  [CAP('Unverwüstlich',{st:{hp:25},turn:{heal:6}}),CAP('Schmerzfresser',{c:'low',dmg:25},{c:'low',saug:.35})],
  [CAP('Bergsturm',{c:'up',hit:15,dmg:20},{c:'up',stun:.2}),CAP('Steinbock',{c:'up',def:15,st:{ms:10}},null,['pirsch'])],
  [CAP('Herr der Zinnen',{c:'above',hit:15,dmg:15},{c:'above',mark:10}),CAP('Sturzflug',{c:'above melee',dmg:30},{c:'above melee',stun:.25})],
  [CAP('Waldgeist',{c:'forest',def:20,dred:15,turn:{heal:6}}),CAP('Wilde Jagd',{c:'forest',dmg:20},{c:'forest',blut:7})],
  [CAP('Moorfluch',{c:'swamp',dmg:15},{gift:7}),CAP('Unter Wasser',{c:'swamp',dred:25,turn:{heal:6}},null,['pirsch'])],
  [CAP('Drachentöter',{c:'beast',dmg:25,hit:10},{c:'beast',exec:.3}),CAP('Rudelschreck',{c:'beast',def:15},{c:'beast',schreck:15,terror:10})],
  [CAP('Lebend oder tot',{c:'human',kill:{gold:40}},{c:'human',stun:.2}),CAP('Königsmörder',{c:'boss',dmg:30,hit:15},{c:'boss',krit:.15})],
  [CAP('Blitzangriff',{c:'r1',dmg:15,turn:{ap:3}}),CAP('Sturmbanner',{st:{init:20},c:'faster',dmg:15},{schreck:10})],
  [CAP('Auge des Sturms',{c:'still',hit:15,dmg:15},{c:'still',krit:.2}),CAP('Innere Ruhe',{st:{mor:20},c:'still',dred:20},null,['unerschuetterlich'])],
  [CAP('Nicht heute',{st:{hp:10}},{phx:.5}),CAP('Todesrausch',{c:'crit',dmg:40},{c:'low',saug:.4})],
  [CAP('Schattentanz',{def:15},{ripost:1}),CAP('Klingenwirbel',{c:'moved melee',dmg:25,hit:10,kill:{ap:2}})],
  [CAP('Unbezwingbar',{c:'flanked',dred:25,def:10},null,['unerschuetterlich']),CAP('Mahlstrom',{c:'flanked',dmg:20},{c:'flanked',dorn:.3})],
];
TREE.forEach((br,i)=>br.caps=CAPS[i]||[]);
const isCap=id=>!!(TFX[id]&&TFX[id].cap);
function capState(m,bi,ci){const br=TREE[bi],n=br.caps[ci];
  if(m.talents.includes(n.id))return'learned';
  if(br.caps.some(x=>x!==n&&m.talents.includes(x.id)))return'taken';
  if(brLearned(m,br)<br.nodes.length)return'locked';
  return (m.tp||0)>=CAP_COST?'open':'nopoints'}
/* Wirkung im Kampf */
const capList=u=>tList(u).filter(f=>f.cap);
const spOk=(f,me,fo,w)=>{for(const g of f.scs)if(!g(me,fo||me,w||WEAPONS[me.weapon]))return false;return true};
function capV(u,k,fo,w){let v=0;for(const f of capList(u))if(f.sp[k]&&spOk(f,u,fo,w))v=Math.max(v,f.sp[k]===true?1:f.sp[k]);return v}
const talBonus__27_vor=talBonus;
function talBonus__27(m){const o=talBonus__27_vor(m);for(const br of TREE){const l=brLevel(m,br);if(l)for(const k in br.bonus)o[k]=(o[k]||0)+br.bonus[k]*l}return o}
talBonus=talBonus__27;
const talHit__27_vor=talHit;
function talHit__27(a,t,w){const o=talHit__27_vor(a,t,w);if(!B)return o;
  const au=(side,k)=>{let b=0,nm='';for(const x of B.units){if(x.dead||team(x)!==team(side)||udist(x,side)>2)continue;for(const f of capList(x))if(f.sp.aura&&f.sp.aura[k]>b){b=f.sp.aura[k];nm=f.n}}return[b,nm]};
  const[h,hn]=au(a,'hit');if(h)o.push([hn+' (Aura)',h]);const[d,dn]=au(t,'def');if(d)o.push([dn+' (Aura, Ziel)',-d]);return o}
talHit=talHit__27;
const talDmg__27_vor=talDmg;
function talDmg__27(a,t,w){let m=talDmg__27_vor(a,t,w);const k=capV(a,'krit',t,w);if(k&&Math.random()<k){m*=2;float(a,'Sonder-Talent: Kritisch!','#ffd27a',.9,1)}return m}
talDmg=talDmg__27;
const talAfterHit__27_vor=talAfterHit;
function talAfterHit__27(a,t,r){const w=WEAPONS[a.weapon];
  if(t.hp>0){const ex=capV(a,'exec',t,w);if(ex&&t.hp<t.hpMax*ex){t.hp=0;float(a,'Hingerichtet!','#ffd27a',.95,1)}}
  if(t.hp>0){
    const bl=capV(a,'blut',t,w);if(bl)(t.dots=t.dots||[]).push({dmg:bl,turns:2,name:'Blutet',src:a});
    const gi=capV(a,'gift',t,w);if(gi)(t.dots=t.dots||[]).push({dmg:gi,turns:3,name:'Vergiftet',src:a});
    const sn=capV(a,'stun',t,w);if(sn&&!t.stun&&Math.random()<sn){t.stun=1;setTimeout(()=>B&&float(t,'betäubt!','#e3b866',.9,1),D_(300));addLog(`${t.name} ist betäubt.`,'sys')}
    const sc=capV(a,'schreck',t,w);if(sc)changeMorale(t,-sc,'Sonder-Talent');
    const sp=capV(a,'spalt',t,w);if(sp&&t.armor>0){const x=Math.min(t.armor,sp);t.armor-=x;r.arm+=x}
    const mk=capV(a,'mark',t,w);if(mk){t.markUntil=B.round+1;t.markV=Math.max(t.markV&&t.markUntil>=B.round?t.markV:0,mk)}}
  const sg=capV(a,'saug',t,w);if(sg&&r.hp>0&&a.hp>0&&a.hp<a.hpMax){const h=Math.min(a.hpMax-a.hp,Math.max(1,Math.round(r.hp*sg)));a.hp+=h;setTimeout(()=>B&&float(a,'+'+h,'#9cc46a',.8),D_(260))}
  return talAfterHit__27_vor(a,t,r)}
talAfterHit=talAfterHit__27;
const tKill__27_vor=tKill;
function tKill__27(a,t){tKill__27_vor(a,t);if(!a||!B)return;const v=capV(a,'terror',t);if(v)for(const x of B.units)if(!x.dead&&team(x)===team(t)&&udist(x,t)<=3)changeMorale(x,-v,'Schrecken')}
tKill=tKill__27;
const tTurn__27_vor=tTurn;
function tTurn__27(u){tTurn__27_vor(u);if(!B)return;if(capV(u,'ripost'))u.ripost=true;
  const h=capV(u,'auraHeal');if(h)for(const x of B.units)if(!x.dead&&team(x)===team(u)&&udist(x,u)<=2&&x.hp<x.hpMax){const d=Math.min(h,x.hpMax-x.hp);x.hp+=d;float(x,'+'+d,'#9cc46a',.8)}}
tTurn=tTurn__27;
const applyDamage__27b_vor=applyDamage;
function applyDamage__27b(t,D,w){const a=LEG_ATK;const r=applyDamage__27b_vor(t,D,w);if(!B)return r;
  if(t.hp<=0&&!t.phx){const p=capV(t,'phx');if(p){t.phx=1;t.hp=Math.max(1,Math.round(t.hpMax*p));setTimeout(()=>B&&float(t,'Nicht heute!','#ffd27a',1,1),D_(200));addLog(`${t.name} steht wieder auf.`,'sys')}}
  if(a&&a!==t&&!w.ranged&&r.hp>0&&a.hp>1){const dn=capV(t,'dorn',a,w);if(dn){const x=Math.min(a.hp-1,Math.max(1,Math.round(r.hp*dn)));a.hp-=x;setTimeout(()=>B&&float(a,'−'+x+' Dornen','#c58cff',.8),D_(320))}}
  return r}
applyDamage=applyDamage__27b;
const unitFromMerc__27b_vor=unitFromMerc;
function unitFromMerc__27b(m){const u=unitFromMerc__27b_vor(m);if(u&&u.tal)for(const id of(m.talents||[])){const f=TFX[id];if(f&&f.gives)f.gives.forEach(g=>u.tal.add(g))}if(u)u._tl=null;return u}
unitFromMerc=unitFromMerc__27b;
const mercTitle__27_vor=mercTitle;
function mercTitle__27(m){if(m.ptitle)return m.ptitle;const c=(m.talents||[]).filter(isCap);if(c.length)return TFX[c[c.length-1]].n;return mercTitle__27_vor(m)}
mercTitle=mercTitle__27;
const availableCount__27_vor=availableCount;
function availableCount__27(m){let n=availableCount__27_vor(m);TREE.forEach((br,bi)=>br.caps.forEach((c,ci)=>{const s=capState(m,bi,ci);if(s==='open'||s==='nopoints')n++}));return n}
availableCount=availableCount__27;
function capsHTML(m,br,bi){if(!br.caps||!br.caps.length)return '';
  const lab={learned:'Gemeistert',taken:'Anderer Weg gewählt',locked:`Erst alle ${br.nodes.length} Stufen lernen`,nopoints:`Braucht ${CAP_COST} Talentpunkte`};
  return `<div class="caps"><div class="caps-h"><b>✦ Sonder-Talent</b><small>Krönung des Astes. Nur eines der beiden, kostet ${CAP_COST} Punkte.</small></div><div class="tb-nodes">${br.caps.map((n,ci)=>{const st=capState(m,bi,ci);
    return `<div class="node cap ${st}"><div class="card-row"><strong>✦ ${n.name}</strong><span class="num muted">Sonder</span></div><p>${n.desc}</p>${st==='open'?`<button class="primary" data-cap="${n.id}">Meistern (${CAP_COST} Punkte)</button>`:`<span class="state">${lab[st]}</span>`}</div>`}).join('')}</div></div>`}
function brBonusHTML(m,br){const l=brLevel(m,br),n=brLearned(m,br);return `<p class="hint br-bon">Ast-Bonus: <b>${brBonTxt(br.bonus)}</b> ab 5 Talenten, noch einmal ab 10. ${l?`Aktiv: <b>${brBonTxt(Object.fromEntries(Object.entries(br.bonus).map(([k,v])=>[k,v*l])))}</b>`:`Noch ${5-n} Talent${5-n>1?'e':''} bis zum ersten Bonus`}.</p>`}
const initTree__27_vor=initTree;
function initTree__27(){initTree__27_vor();$('overlay-root').addEventListener('click',e=>{const b=e.target.closest('button[data-cap]');if(!b||treeFor==null)return;const m=S.roster.find(x=>x.id===treeFor);if(!m)return;const id=b.dataset.cap;
  TREE.forEach((br,bi)=>br.caps.forEach((n,ci)=>{if(n.id===id&&capState(m,bi,ci)==='open'){const h0=talBonus(m).hp;m.talents.push(id);m.tp-=CAP_COST;m.hp+=talBonus(m).hp-h0;chron(m.name+' meistert das Sonder-Talent '+n.name+'.');bioAdd(m,'Sonder-Talent gemeistert: '+n.name+'.')}}));save();renderTree()})}
initTree=initTree__27;
const TRINKETS={
  hasenpfote:{name:'Hasenpfote',icon:'paw',fx:{init:5},price:120,tier:0},
  wolfszahn:{name:'Wolfszahnkette',icon:'tooth',fx:{ms:4},price:150,tier:0},
  feldflasche:{name:'Feldflasche',icon:'flask',fx:{hp:8},price:140,tier:0},
  heiligenbild:{name:'Heiligenbild',icon:'icon',fx:{morale:10},price:160,tier:0},
  adlerfeder:{name:'Adlerfeder',icon:'feather',fx:{rs:5},price:400,tier:1},
  eisenring:{name:'Eisenring',icon:'ring',fx:{md:3,rd:3},price:450,tier:1},
  wetzstein:{name:'Wetzstein',icon:'stone',fx:{dmg:.05},price:500,tier:1},
  tagebuch:{name:'Kriegstagebuch',icon:'book',fx:{xp:.15},price:500,tier:1},
  siegelring:{name:'Silberner Siegelring',icon:'ring',metal:'#d9dde0',fx:{md:5,rd:5},price:1300,tier:2},
  baerenklaue:{name:'Bärenklaue',icon:'claw',fx:{ms:6,hp:6},price:1400,tier:2},
  falkenhaube:{name:'Falkenhaube',icon:'feather',metal:'#e0b64e',fx:{rs:8,init:4},price:1400,tier:2},
  reliquie:{name:'Reliquienkapsel',icon:'icon',metal:'#e0b64e',fx:{morale:20,hp:8},price:2500,tier:3},
  lindwurmzahn:{name:'Lindwurmzahn',icon:'tooth',metal:'#9fd0a0',fx:{ms:8,dmg:.08},price:2800,tier:3},
  gluecksmuenze:{name:'Glücksmünze',icon:'coin',fx:{init:8,md:4,rd:4},price:2600,tier:3},
  siegelkette:{name:'Siegelkette des Feldherrn',icon:'chain',fx:{ms:6,rs:6,md:6,rd:6},price:4800,tier:4},
};
const itemDef=it=>it.t==='w'?WEAPONS[it.k]:it.t==='a'?ARMORS[it.k]:TRINKETS[it.k];
const FX_N={ms:'Nahkampf',rs:'Fernkampf',md:'Abwehr N',rd:'Abwehr F',init:'Initiative',hp:'Leben',morale:'Moral'};
function fxText(fx){return Object.entries(fx||{}).map(([k,v])=>k==='dmg'?`+${Math.round(v*100)} % Schaden`:k==='xp'?`+${Math.round(v*100)} % Erfahrung`:`+${v} ${FX_N[k]}`).join(', ')}
const tfx=(m,k)=>{const t=m&&m.trinket&&TRINKETS[m.trinket];return t&&t.fx[k]||0};
function itemStats(it){const d=itemDef(it);if(it.t==='w')return `${d.min}–${d.max} Schaden · ${d.ap} AP${d.range>1?' · Reichw. '+d.range:''}${d.hit?` · ${d.hit>0?'+':''}${d.hit} Treffer`:''}${d.mdef?` · +${d.mdef}/${d.rdef} Abwehr`:''}`;if(it.t==='a')return `Rüstung ${d.val} · Ini ${d.init}`;return fxText(d.fx)}
const itemTier=it=>{const d=itemDef(it);return d.legendary?5:(d.tier||0)};
/* --- Grafiken für Gegenstände --- */
function weaponSVG2(k){
  const wood='#7a5530',st='#cfd6da',o=`stroke="${INK}" stroke-width=".9"`;
  const line=(x1,y1,x2,y2,c,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w+1.6}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  switch(k){
    case 'dolch':return line(44,51,46.5,44,'#4a3020',2.4)+line(46.8,43,51,30,'#e6ebee',2.4)+line(42.5,45,49.5,46.5,'#c9a24f',1.6)+`<circle cx="43.6" cy="52.5" r="1.6" fill="#c9a24f" ${o}/>`;
    case 'saebel':return line(44,51,46,45,'#4a3020',2.6)+`<path d="M46 44 Q57 33 53.5 9 Q51.5 30 44.6 42Z" fill="#e6ebee" ${o}/>`+line(42,44.5,50,47.5,'#c9a24f',1.8);
    case 'zweihaender':return line(43,60,46,48,'#4a3020',2.8)+line(46,47,57.5,0,'#e6ebee',3.4)+`<line x1="48" y1="40" x2="56.6" y2="3" stroke="#9aa3a8" stroke-width=".8"/>`+line(37,44,53,50,'#c9a24f',2.4)+`<circle cx="42.6" cy="62" r="2" fill="#c9a24f" ${o}/>`;
    case 'streitaxt':return line(43,61,51,8,wood,2.6)+`<path d="M50 10 Q60 2 62.5 6 Q61 14 62.5 24 Q58 26 50 19Z" fill="${st}" ${o}/><path d="M50.5 11 Q44 6 41 9 Q42.5 14 41.5 19 Q45 19 49.5 17Z" fill="${st}" ${o}/><path d="M62 7 Q60.5 15 62 23" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/>`;
    case 'flegel':return line(44,52,48.5,33,wood,2.6)+`<path d="M48.5 33 Q53 28 54 23" stroke="#555" stroke-width="1.4" stroke-dasharray="1.6 1.2" fill="none"/><circle cx="55" cy="19" r="5" fill="#6d7478" ${o}/><path d="M55 12.5 V14 M55 24 V25.5 M48.5 19 H50 M60 19 H61.5 M50.5 14.5 L51.5 15.5 M58.5 22.5 L59.5 23.5 M50.5 23.5 L51.5 22.5 M58.5 15.5 L59.5 14.5" stroke="${INK}" stroke-width="1.4"/>`;
    case 'picke':return line(44,52,51,13,wood,2.6)+`<path d="M43 11.5 L61 16 L58.5 18.5 L45 15.5Z" fill="${st}" ${o}/><rect x="48.8" y="11" width="4.4" height="6.5" rx="1" fill="#8a9196" ${o}/>`;
    case 'glefe':return line(45,62,51.5,12,wood,2.2)+`<path d="M50 15 Q59 7 54.5 -1 Q55 7 49 11Z" fill="${st}" ${o}/><path d="M49.5 13 L46.5 10.5" stroke="${st}" stroke-width="1.6"/>`;
    case 'langbogen':return `<path d="M50 0.5 Q67.5 32 50 63.5" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M50 0.5 Q67.5 32 50 63.5" stroke="#5e3f22" stroke-width="2.4" fill="none" stroke-linecap="round"/><line x1="50" y1="0.5" x2="50" y2="63.5" stroke="#e8e2d0" stroke-width=".8"/><path d="M56 30 Q58.5 32 56 34" stroke="#c9a24f" stroke-width="1.4" fill="none"/>`;
    case 'schleuder':return `<path d="M45.5 47.5 Q50 58 57 51 Q58.5 46 54 40" stroke="${INK}" stroke-width="2.4" fill="none"/><path d="M45.5 47.5 Q50 58 57 51 Q58.5 46 54 40" stroke="#8a6238" stroke-width="1.2" fill="none"/><circle cx="57" cy="51" r="2.4" fill="#8a8f92" ${o}/>`;
    case 'wurfspeer':return line(43,56,51,16,wood,1.8)+`<path d="M51.6 11 L53.6 17 L51.2 18 L49.4 16Z" fill="${st}" ${o}/>`+line(47,58,55,20,wood,1.8)+`<path d="M55.6 15 L57.6 21 L55.2 22 L53.4 20Z" fill="${st}" ${o}/>`;
    case 'turmschild':return line(45,46,53,18,st,2.4)+line(41,43,49,47,'#c9a24f',2)+`<path d="M5 27 Q16.5 24 28 27 L28 52 Q16.5 61 5 52Z" fill="#5a3a22" ${o}/><path d="M7.5 29 Q16.5 26.6 25.5 29 L25.5 51 Q16.5 58 7.5 51Z" fill="#7d2f22" stroke="#c9a24f" stroke-width="1"/><path d="M16.5 28 V57 M7.5 40 H25.5" stroke="#c9a24f" stroke-width="1.6"/>`;
    default:return '';
  }
}
function headSVG2(a,id,face){
  switch(a){
    case 'gambeson':return face+`<path d="M22.5 30 Q20.5 12 32 12 Q43.5 12 41.5 30 L39 23 Q38.5 17.5 32 17.5 Q25.5 17.5 25 23Z" fill="#7a3a28" stroke="${INK}" stroke-width="1"/><path d="M41 22 Q47 26 46 35" stroke="${INK}" stroke-width="3" fill="none"/><path d="M41 22 Q47 26 46 35" stroke="#7a3a28" stroke-width="1.8" fill="none"/>`;
    case 'schuppe':return face+`<path d="M25 20.5 Q25 11 32 11 Q39 11 39 20.5Z" fill="#8a9196" stroke="${INK}" stroke-width="1"/><path d="M19.5 21.5 Q32 16.5 44.5 21.5 L43 23.5 Q32 19.5 21 23.5Z" fill="#a7aeb3" stroke="${INK}" stroke-width=".9"/>`;
    case 'lamelle':return face+`<path d="M24 22 Q24 10.5 32 10.5 Q40 10.5 40 22Z" fill="#8f979c" stroke="${INK}" stroke-width="1"/><path d="M28 21.5 V12.3 M36 21.5 V12.3" stroke="#c9a24f" stroke-width="1"/><path d="M32 8.5 V11" stroke="${INK}" stroke-width="1.6"/><rect x="31.2" y="20" width="1.6" height="7" fill="#7f878c" stroke="${INK}" stroke-width=".4"/>`;
    case 'ritter':return `<path d="M23 12.5 H41 V30.5 Q32 34 23 30.5Z" fill="url(#${id}h)" stroke="${INK}" stroke-width="1.2"/><rect x="24.5" y="20.3" width="15" height="2.2" fill="#1d2124"/><path d="M32 13 V20 M32 23 V33" stroke="#7f8a91" stroke-width="1"/><g fill="#1d2124"><circle cx="35.5" cy="26" r=".6"/><circle cx="37.5" cy="26" r=".6"/><circle cx="35.5" cy="28" r=".6"/><circle cx="37.5" cy="28" r=".6"/></g><path d="M32 12.5 Q31 6 27 4 Q33 4.5 35 12.5" fill="#e0b64e" stroke="${INK}" stroke-width=".7"/>`;
    default:return null;
  }
}
function armorDetail2(a){
  switch(a){
    case 'gambeson':return `<path d="M25 35 V52 M28.5 34.2 V53 M32 34 V53.5 M35.5 34.2 V53 M39 35 V52" stroke="#5a2a1e" stroke-width=".7"/><path d="M21 41 Q32 43 43 41 M20.5 46 Q32 48 43.5 46" stroke="#5a2a1e" stroke-width=".6" fill="none"/>`;
    case 'schuppe':return `<g fill="none" stroke="#545038" stroke-width=".7">${[36,39,42,45,48].map((y,j)=>[23,26.5,30,33.5,37,40.5].map(x=>`<path d="M${x+(j%2?1.7:0)-1.7} ${y} Q${x+(j%2?1.7:0)} ${y+2.4} ${x+(j%2?1.7:0)+1.7} ${y}"/>`).join('')).join('')}</g>`;
    case 'lamelle':return `<path d="M21.5 38 Q32 40 42.5 38 M21 42 Q32 44 43 42 M20.5 46 Q32 48 43.5 46" stroke="#2e251c" stroke-width="1.1" fill="none"/><g fill="#c9a24f">${[40,44,48].map(y=>[24,28,32,36,40].map(x=>`<circle cx="${x}" cy="${y-1.2}" r=".55"/>`).join('')).join('')}</g>`;
    case 'ritter':return `<path d="M26 35.5 H38 L37.2 53 Q32 54.6 26.8 53Z" fill="#8a1e18" stroke="${INK}" stroke-width=".8"/><path d="M32 37.5 V50 M28.5 41.5 H35.5" stroke="#e0b64e" stroke-width="1.6"/><ellipse cx="20" cy="35.5" rx="5.5" ry="4.5" fill="#dfe5e9" stroke="${INK}" stroke-width="1"/><ellipse cx="44" cy="35.5" rx="5.5" ry="4.5" fill="#bcc5cb" stroke="${INK}" stroke-width="1"/>`;
    default:return null;
  }
}
function trinketSVG(k){
  const T=TRINKETS[k],m=T.metal||'#a98a5a',o=`stroke="${INK}" stroke-width="1.2"`;
  const g={
    paw:`<path d="M32 50 Q22 50 24 38 Q27 30 32 32 Q37 30 40 38 Q42 50 32 50Z" fill="#c9b79a" ${o}/><ellipse cx="25" cy="27" rx="3.5" ry="4.5" fill="#c9b79a" ${o}/><ellipse cx="32" cy="23" rx="3.5" ry="4.5" fill="#c9b79a" ${o}/><ellipse cx="39" cy="27" rx="3.5" ry="4.5" fill="#c9b79a" ${o}/>`,
    tooth:`<path d="M14 18 Q32 34 50 18" stroke="${m}" stroke-width="1.6" fill="none"/><path d="M27 27 Q32 52 37 27Z" fill="#efe7d2" ${o}/><path d="M20 24 Q22 36 25 26Z M44 24 Q42 36 39 26Z" fill="#efe7d2" ${o}/>`,
    flask:`<rect x="28.5" y="12" width="7" height="7" rx="1" fill="#6a4628" ${o}/><path d="M22 22 Q32 17 42 22 Q48 34 42 48 Q32 54 22 48 Q16 34 22 22Z" fill="#8a6238" ${o}/><path d="M20 32 Q32 36 44 32" stroke="#4f341d" stroke-width="2" fill="none"/>`,
    icon:`<rect x="20" y="14" width="24" height="34" rx="2" fill="${m}" ${o}/><rect x="23.5" y="17.5" width="17" height="27" rx="1" fill="#3b2d55"/><circle cx="32" cy="26" r="4" fill="#f0d79a"/><path d="M27 42 Q32 30 37 42Z" fill="#f0d79a"/><circle cx="32" cy="26" r="6.5" fill="none" stroke="#f0d79a" stroke-width=".8"/>`,
    feather:`<path d="M44 12 Q22 18 20 46 Q34 40 44 12Z" fill="${T.metal?'#d7c58a':'#d8d2c2'}" ${o}/><path d="M42 15 Q28 30 18 52" stroke="#5a4a32" stroke-width="1.4" fill="none"/><path d="M26 32 L32 30 M24 38 L30 37" stroke="#8a7a5a" stroke-width=".8"/>`,
    ring:`<circle cx="32" cy="36" r="11" fill="none" stroke="${INK}" stroke-width="6.4"/><circle cx="32" cy="36" r="11" fill="none" stroke="${m}" stroke-width="4.4"/><rect x="27" y="19" width="10" height="8" rx="2" fill="${m}" ${o}/><rect x="29.5" y="21" width="5" height="4" fill="#3b4a6a"/>`,
    stone:`<path d="M14 40 L22 26 L48 22 L52 34 L42 44 Z" fill="#7b8288" ${o}/><path d="M22 26 L48 22 L46 28 L24 31Z" fill="#a5adb2"/>`,
    book:`<path d="M16 18 H44 Q48 18 48 22 V48 H20 Q16 48 16 44Z" fill="#6d3a22" ${o}/><rect x="20" y="44" width="28" height="4" fill="#e8dfc8" ${o}/><path d="M28 24 H40 M28 29 H38" stroke="#c9a24f" stroke-width="1.4"/>`,
    claw:`<path d="M18 46 Q20 22 30 16 Q26 30 28 46Z M30 46 Q32 24 42 16 Q38 32 40 46Z" fill="#2a2420" ${o}/><rect x="16" y="44" width="26" height="6" rx="2" fill="#6a4a2a" ${o}/>`,
    coin:`<circle cx="32" cy="34" r="15" fill="#e0b64e" ${o}/><circle cx="32" cy="34" r="11" fill="none" stroke="#a37e2c" stroke-width="1.2"/><path d="M27 30 L32 26 L37 30 L35 38 H29Z" fill="#a37e2c"/>`,
    chain:`<path d="M14 16 Q32 40 50 16" stroke="#e0b64e" stroke-width="2.4" fill="none" stroke-dasharray="3 1.5"/><circle cx="32" cy="42" r="9" fill="#e0b64e" ${o}/><path d="M27.5 39.5 L32 36 L36.5 39.5 L35 45 H29Z" fill="#8a1e18"/>`,
  }[T.icon];
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}
const ICON_VB={schild:'2 4 58 58',turmschild:'2 0 60 60',armbrust:'26 14 40 40',schleuder:'36 30 26 26',dolch:'34 22 26 34',saebel:'34 6 30 50',knueppel:'36 14 26 40'};
const ICON_CACHE={};
function itemIcon(it){
  const key=it.t+':'+it.k;if(ICON_CACHE[key])return ICON_CACHE[key];
  let svg;const d=itemDef(it);
  if(it.t==='w'){const lk=lookW(it.k);svg=weaponIcon3(lk)||`<svg viewBox="${ICON_VB[lk]||'26 0 42 64'}" xmlns="http://www.w3.org/2000/svg">${weaponSVG(lk)}</svg>`}
  else if(it.t==='a')svg=figureSVG({side:'p',job:'rekrut',weapon:'__',armor:it.k},true);
  else svg=trinketSVG(it.k);
  return ICON_CACHE[key]=`<span class="ic t${itemTier(it)}" title="${esc(d.name)}">${svg}</span>`;
}
FOES.dieb.weapons.push('dolch','saebel');FOES.dieb.armors.push('gambeson');FOES.wilderer.weapons.push('schleuder','wurfspeer');FOES.deserteur.weapons.push('glefe','flegel');FOES.deserteur.armors.push('gambeson','lamellen');
FOES.schwarzer.weapons.push('zweihaender','bartaxt','rabenschnabel');FOES.schwarzer.armors.push('schuppenhemd');FOES.raubritter.weapons.push('kriegsflegel','zweihaender');FOES.raubritter.armors.push('ritter');FOES.soldat.weapons.push('glefe','turmschild');FOES.soldat.armors.push('waffenrock','lamellen');
function shopStock(T,tier){
  const h=str=>{let x=2166136261;for(const ch of str){x^=ch.charCodeAt(0);x=Math.imul(x,16777619)}return (x>>>0)/4294967296};
  const w=Object.entries(WEAPONS).filter(([k,d])=>!d.natural&&!d.legendary&&!k.startsWith('__')&&(d.tier||0)<=tier&&d.price>0).map(([k])=>({t:'w',k}));
  const a=Object.entries(ARMORS).filter(([k,d])=>!d.natural&&!d.legendary&&d.price>0&&(d.tier||0)<=tier).map(([k])=>({t:'a',k}));
  const t=Object.entries(TRINKETS).filter(([k,d])=>d.tier<=tier).map(([k])=>({t:'t',k})).sort((x,y)=>h(x.k+T.name+S.day)-h(y.k+T.name+S.day)).slice(0,3+Math.floor(tier/2));
  const byP=(x,y)=>itemDef(x).price-itemDef(y).price;return[...w.sort(byP),...a.sort(byP),...t.sort(byP)];
}
const sellable=it=>!it.keep&&!itemDef(it).legendary;
function sellAllValue(T){return S.stash.filter(sellable).reduce((a,it)=>a+sellPrice(it,T),0)}
function sellAll(T){let g=0,c=0;S.stash=S.stash.filter(it=>{if(!sellable(it))return true;g+=sellPrice(it,T);c++;return false});S.gold+=g;return{g,c}}
function itemCard(it,price,btn){const d=itemDef(it);
  return `<div class="icard t${itemTier(it)}">${itemIcon(it)}<div class="icard-b"><span class="iname">${d.legendary?'★ ':''}${esc(d.name)}</span><span class="istat">${esc(itemStats(it))}</span></div><div class="icard-p"><span class="num">${price}</span>${btn}</div></div>`}
