'use strict';
/* Sold und Stahl – Hauptgeschichte: Das Graue Banner (Teil 38, Reihenfolge zählt) */
/* ================= Hauptgeschichte: Das Graue Banner ================= */
FOES.corvinleutnant={name:'Gerlach der Einäugige',hp:[66,72],ms:[56,60],rs:[36,40],md:[7,9],rd:[6,8],init:[96,102],weapons:['langschwert','streitkolben'],armors:['kette'],xp:70,boss:true};
FOES.ilsa={name:'Ilsa Dorn, die Graue Wölfin',hp:[96,104],ms:[72,78],rs:[45,50],md:[16,19],rd:[14,16],init:[112,118],weapons:['bastard'],armors:['brigant','kette'],xp:120,boss:true};
FOES.grauwolf={name:'Grauer Wolf',hp:[66,74],ms:[60,66],rs:[42,48],md:[10,13],rd:[9,12],init:[104,110],weapons:['langschwert','hellebarde','streitkolben'],armors:['kette','brigant'],xp:45};
FOES.corvin={name:'Ser Corvin Ascher',hp:[150,160],ms:[78,82],rs:[40,45],md:[18,21],rd:[15,17],init:[108,112],weapons:['bastard'],armors:['gotisch'],xp:220,boss:true,fearless:true};
FOES.koenig={name:'Die Bleiche Krone',race:'untot',hp:[240,260],ms:[84,90],rs:[40,45],md:[20,23],rd:[18,20],init:[100,106],weapons:['zweihaender'],armors:['gotisch'],xp:400,boss:true,fearless:true};

const STORY_CAST={
  wendel:{name:'Mutter Wendel',rolle:'Marketenderin der Kompanie',fig:{side:'p',race:'mensch',weapon:'knueppel',armor:'kleidung',col:'#9a4a26',bgcol:'#2e3d48',scarf:'#d8c8a0',apron:'#cfc3a4',ladle:1}},
  corvin:{name:'Ser Corvin Ascher',rolle:'Verräter, einst Leutnant des Hauptmanns',fig:{side:'e',race:'mensch',weapon:'bastard',armor:'gotisch'}},
  ilsa:{name:'Ilsa Dorn',rolle:'Hauptfrau der Grauen Wölfe',fig:{side:'e',race:'mensch',weapon:'bastard',armor:'brigant'}},
  krone:{name:'Die Bleiche Krone',rolle:'Ein König, der nicht sterben will',fig:{side:'e',race:'untot',weapon:'zweihaender',armor:'gotisch'}},
};
const STORY_PRO=[
  'Vor einem Winter ritt das Graue Banner noch unter Hauptmann Aldric Vorn. Fünfzig Schwerter, ein Ruf, der Städte öffnete, und eine Kriegskasse, die für drei Jahre reichte.',
  'An der Furt von Kelm verkaufte sein Leutnant, Ser Corvin Ascher, die Kompanie an den Feind. Aldric starb im Fluss. Corvin verschwand mit der Kasse und dem alten Banner.',
  'Drei Leute haben überlebt. Dazu ein Karren, 550 Gold und Mutter Wendel, die alte Marketenderin, die nie aufgehört hat, die Toten der Kompanie zu zählen.',
  '„Baut das Banner neu auf“, sagt sie. „Holt euch zurück, was er gestohlen hat. Und dann findet heraus, wem Corvin jetzt dient. Ein Mann, der seinen Hauptmann verkauft, hat einen Käufer.“'];
const STORY=[
  {id:'banner',title:'Akt I · Das gestohlene Banner',who:'wendel',need:()=>S.day>=5,dmin:5,dmax:9,place:'Lager der Abtrünnigen',
   text:'Mutter Wendel kommt atemlos vom Markt zurück: „Gerlach der Einäugige, Corvins alter Spießgeselle, lagert ganz in der Nähe. Er hat unser Banner dabei, als Trophäe. Holt es euch.“',
   hint:'Zieht zum markierten Lager (rotes Banner).',
   foes:()=>['corvinleutnant','dieb','dieb'],gold:250,renown:10,
   win:'Gerlach liegt im Dreck, das alte Graue Banner weht wieder über eurem Karren. Bevor er stirbt, lacht er: „Corvin zahlt besser als euer toter Hauptmann. Und sein neuer Herr zahlt in Ewigkeit.“ Ab jetzt kämpft die Kompanie unter dem alten Banner: +5 Moral zu Beginn jedes Kampfes.'},
  {id:'woelfe',title:'Akt II · Die Grauen Wölfe',who:'ilsa',need:()=>(S.renown||0)>=25||S.day>=16,dmin:6,dmax:11,place:'Feldlager der Grauen Wölfe',
   text:'Eine fremde Kompanie nimmt euch die Aufträge weg: die Grauen Wölfe unter Ilsa Dorn. Sie lässt ausrichten: „Ein Land, eine Kompanie. Kommt zu meinem Lager, dann klären wir, wer bleibt.“ Mutter Wendel runzelt die Stirn: „Ilsa hat damals an der Furt gegen uns gestanden. Aber sie war es nicht, die uns verraten hat.“',
   hint:'Stellt Ilsa Dorn in ihrem Feldlager (rotes Banner).',
   foes:()=>['ilsa','grauwolf','grauwolf','armbruster','soldat'],gold:300,renown:15,choice:'ilsa',
   win:'Ilsa Dorn kniet, das Schwert zerbrochen. Sie spuckt Blut und grinst: „Corvin hat auch mich bezahlt, für die Furt. Ich wusste nicht, dass er euch verkauft. Ich schulde euch etwas.“'},
  {id:'graeber',title:'Akt III · Das Flüstern der Gräber',who:'wendel',need:()=>S.day>=26||Object.keys(S.bund||{}).length>=1,dmin:8,dmax:13,place:'Geschändeter Friedhof',
   text:'Aus allen Dörfern kommen dieselben Geschichten: Gräber stehen offen, Tote wandern bei Nacht. Ein Bauer schwört, er habe einen Ritter in schwarzer Rüstung gesehen, der die Toten anführt. Mutter Wendel wird blass: „Corvin. Er hat sich den Toten verkauft.“',
   hint:'Untersucht den geschändeten Friedhof (rotes Banner).',
   foes:()=>['wiedergaenger','wiedergaenger','wiedergaenger','knochenschuetze','hauptmann'],gold:400,renown:15,
   win:'Zwischen den Gräbern findet ihr einen Brief mit Corvins Siegel: „Für jede Kompanie, die ich Euch bringe, ein Jahr mehr Leben.“ Darunter eine Krone, gemalt in bleicher Tinte. Corvin sitzt in der Aschenfeste. Doch eine Kompanie allein wird sie nicht stürmen. Mutter Wendel: „Wir brauchen Verbündete. Mindestens zwei Völker, die uns die Flanken decken.“'},
  {id:'feste',title:'Akt IV · Die Aschenfeste',who:'corvin',need:()=>Object.keys(S.bund||{}).length>=2,dmin:10,dmax:16,place:'Die Aschenfeste',
   text:'Eure Verbündeten halten Wort: Ihre Krieger riegeln die Straßen zur Aschenfeste ab. Jetzt ist Corvin allein mit seinen schwarzen Söldnern und den Toten, die ihm dienen. Zeit, die Rechnung von der Furt zu begleichen.',
   hint:'Stürmt die Aschenfeste (rotes Banner). Corvin kämpft selbst.',
   foes:()=>['corvin','schwarzer','raubritter','wiedergaenger','wiedergaenger'],gold:1500,renown:30,legend:1,
   win:'Ser Corvin Ascher fällt auf die Knie. „Ihr versteht nicht“, keucht er. „Sie hätte mich ewig leben lassen. Die Bleiche Krone vergisst nie einen Diener. Und sie vergisst nie einen Feind.“ Dann ist er still. In seiner Truhe liegt Aldrics alte Kriegskasse, und eine Karte, auf der eine Gruft eingezeichnet ist.'},
  {id:'krone',title:'Akt V · Die Bleiche Krone',who:'krone',need:()=>(S.renown||0)>=120&&S.roster.some(m=>m.lvl>=8),dmin:14,dmax:20,place:'Die Gruft der Bleichen Krone',
   text:'Die Toten ziehen sich zurück, als würden sie gerufen. Mutter Wendel hält Corvins Karte ins Licht: „Hier schläft sie, die Bleiche Krone. Ein König, der sich vor tausend Jahren weigerte zu sterben. Wenn ihr sie jetzt nicht vernichtet, wird sie die Welt mit Dienern wie Corvin füllen.“ Das wird der härteste Kampf, den das Graue Banner je geführt hat.',
   hint:'Steigt in die Gruft hinab (rotes Banner). Nehmt eure Besten mit.',
   foes:()=>['koenig','grabfuerst','grabfuerst','wiedergaenger','knochenschuetze','knochenschuetze'],gold:3000,renown:100,legend:2,
   win:'Die Bleiche Krone zerfällt zu Staub. Über dem Land liegt zum ersten Mal seit Monaten eine stille, ganz gewöhnliche Nacht.'},
];
const STORY_EPI='Mutter Wendel schreibt die Namen der Gefallenen in das Buch der Kompanie, dann klappt sie es zu. „Aldric wäre stolz gewesen“, sagt sie. „Aber ein Banner hört nicht auf zu wehen, nur weil eine Geschichte zu Ende ist.“ Die Welt ist weit, und Kriege gibt es immer. Das Graue Banner zieht weiter. (Ihr könnt endlos weiterspielen.)';

function ensureStory(){if(!S.story)S.story={act:0,pro:false}}
function storyCur(){ensureStory();return STORY[S.story.act]||null}
function storyDay(){ensureStory();const st=S.story,A=storyCur();if(!A||st.target||st.dlg||!S.roster.length)return;
  if(!A.need())return;
  const t=landNear(S.party.c,S.party.r,A.dmin,A.dmax,(c,r)=>!S.towns.some(x=>hdist(x.c,x.r,c,r)<2)&&!poiAt(c,r));if(!t)return;
  st.target={c:t.c,r:t.r};reveal(t.c,t.r,2);chron(A.title.replace(/^Akt [IV]+ · /,'')+' beginnt.');
  st.dlg={kind:'act'}}
function storyBattle(){const A=storyCur(),t=S.story.target;const tier=Math.max(S.story.act?2:1,Math.min(S.story.act+1,dangerAt(t.c,t.r)));
  return{title:A.place,place:'',reward:0,foes:A.foes(),event:true,story:true,tier,biome:wtile(t.c,t.r).t}}
function storyWin(notes){const st=S.story,A=storyCur();if(!A)return;
  st.target=null;st.act++;S.gold+=A.gold;S.renown=(S.renown||0)+A.renown;
  notes.push(`${A.title} vollendet. +${A.gold} Gold, Ruhm +${A.renown}.`);
  if(A.id==='banner')st.banner=true;
  for(let i=0;i<(A.legend||0);i++)giveLegendary(notes);
  chron(A.title.replace(/^Akt [IV]+ · /,'')+': vollbracht.');
  st.dlg={kind:'win',act:st.act-1}}
function castHead(k){const c=STORY_CAST[k];return `<div class="saga-head"><span class="fig">${figureSVG(c.fig)}</span><div><h2>${esc(c.name)}</h2><p class="sub">${esc(c.rolle)}</p></div></div>`}
function storyDialog(){ensureStory();const st=S.story;
  if(!st.pro){st.pro=true;save();
    showOverlay(`<div class="saga"><span class="label">Das Graue Banner · Prolog</span>${castHead('wendel')}<p class="saga-text">${STORY_PRO.map(esc).join('<br><br>')}</p><button class="primary" id="st-ok">Das Banner neu aufbauen</button></div>`);$('st-ok').onclick=()=>{closeOverlay();renderWorld()};return}
  const d=st.dlg;if(!d)return;st.dlg=null;save();
  if(d.kind==='act'){const A=storyCur();if(!A)return;
    showOverlay(`<div class="saga"><span class="label">Das Graue Banner · ${esc(A.title)}</span>${castHead(A.who)}<p class="saga-text">${esc(A.text)}</p><p class="hint">${esc(A.hint)} Ihr könnt euch Zeit lassen und vorher stärker werden.</p><button class="primary" id="st-ok">Weiter</button></div>`);$('st-ok').onclick=()=>{closeOverlay();renderWorld()};return}
  if(d.kind==='win'){const A=STORY[d.act];const last=d.act===STORY.length-1;
    let extra='',btns='<button class="primary" id="st-ok">Weiter</button>';
    if(A.choice==='ilsa'){extra='<p class="saga-text">Was macht ihr mit Ilsa Dorn?</p>';btns='<div class="list saga-opts"><button class="saga-opt" id="st-a"><b>Nehmt sie auf</b><small>Ilsa schließt sich dem Grauen Banner an (Stufe 6, sehr stark)</small></button><button class="saga-opt" id="st-b"><b>Liefert sie aus</b><small>Der Fürst zahlt das Kopfgeld: +700 Gold, Ruhm +5</small></button></div>'}
    showOverlay(`<div class="saga"><span class="label">Das Graue Banner · ${esc(A.title)}</span>${castHead(A.who)}<p class="saga-text">${esc(A.win)}</p>${last?`<p class="saga-text">${esc(STORY_EPI)}</p>`:''}${extra}${btns}</div>`);
    const done=()=>{closeOverlay();save();renderWorld()};
    if(A.choice==='ilsa'){$('st-a').onclick=()=>{storyIlsa();done()};$('st-b').onclick=()=>{S.gold+=700;S.renown=(S.renown||0)+5;chron('Ilsa Dorn wurde dem Henker übergeben.');done()}}
    else $('st-ok').onclick=done;
    if(last){S.story.done=S.day;chron('Die Bleiche Krone ist vernichtet. Das Graue Banner geht in die Legende ein.')}}}
function storyIlsa(){const m=makeMerc('soeldner',{lvl:6,weapon:'bastard',armor:'kette',job:'haudegen'});
  m.name='Ilsa Dorn';m.hpMax+=14;m.ms+=10;m.md+=6;m.init+=8;m.hp=m.hpMax;m.wage=30;m.ptitle='die Graue Wölfin';m.pqDone=S.day;
  m.story='Führte die Grauen Wölfe, bis das Graue Banner sie besiegte. Corvin hat auch sie betrogen. Jetzt will sie ihn fallen sehen.';
  m.bio=[{d:S.day,t:'Schwor dem Grauen Banner die Treue, nachdem es ihre Wölfe zerschlagen hatte.'}];
  m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;S.roster.push(m);chron('Ilsa Dorn schließt sich dem Grauen Banner an.')}
function storyCard(){ensureStory();const st=S.story,A=storyCur();
  if(!A)return `<div class="card" style="box-shadow:0 0 0 1px #070809,0 0 0 2px #6b6a72"><span class="label">Das Graue Banner</span><h3>Die Geschichte ist erzählt</h3><p class="muted">Die Bleiche Krone ist vernichtet. Die Welt gehört euch.</p></div>`;
  const nx=st.target?`${esc(A.hint)} Ziel ${travelLabel(S.party,st.target)} entfernt.`:'Noch ist es ruhig. '+({banner:'Mutter Wendel hört sich auf den Märkten um.',woelfe:'Wenn euer Ruf wächst (25), wird man auf euch aufmerksam.',graeber:'Schmiedet ein Bündnis mit einem Volk oder wartet ab.',feste:'Ihr braucht Bündnisse mit zwei Völkern, um die Aschenfeste zu stürmen.',krone:'Ruhm 120 und ein Söldner ab Stufe 8 sind nötig, um in die Gruft hinabzusteigen.'})[A.id];
  return `<div class="card" style="box-shadow:0 0 0 1px #070809,0 0 0 2px #7c6a5d"><span class="label" style="color:#e27e5a">Das Graue Banner · Akt ${S.story.act+1} von ${STORY.length}</span><h3>${esc(A.title.replace(/^Akt [IV]+ · /,''))}</h3><p class="muted">${nx}</p></div>`}
function drawStory(ctx,now,HS){const st=S.story;if(!st||!st.target)return;const[x,y]=wcenter(st.target.c,st.target.r);const pr=.5+.5*Math.sin(now/300),s=HS*.6;
  ctx.fillStyle=`rgba(210,60,40,${.18+pr*.22})`;ctx.beginPath();ctx.arc(x,y,HS*1.05,0,7);ctx.fill();
  ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-s*.35,y+s*.6);ctx.lineTo(x-s*.35,y-s*1.1);ctx.stroke();
  ctx.fillStyle='#9a9aa4';ctx.beginPath();ctx.moveTo(x-s*.35,y-s*1.1);ctx.lineTo(x+s*.75,y-s*.9);ctx.lineTo(x+s*.45,y-s*.65);ctx.lineTo(x+s*.75,y-s*.4);ctx.lineTo(x-s*.35,y-s*.4);ctx.closePath();ctx.fill();ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#c23a26';ctx.beginPath();ctx.arc(x+s*.1,y-s*.75,s*.13,0,7);ctx.fill()}
(function(){const _ar=applyRace;applyRace=function(u,race){const o=_ar(u,race);if(o&&o.side==='p'&&S.story&&S.story.banner)o.morale=Math.min(100,(o.morale||0)+5);return o}})();
