'use strict';
/* Sold und Stahl – Krisen im Spätspiel (Teil 2, Reihenfolge zählt) */
/* ================= Krisen im Spätspiel ================= */
Object.assign(FOES,{
  bandenfuerst:{name:'Bandenfürst Rotbart',hp:[110,120],ms:[74,78],rs:[45,50],md:[16,18],rd:[14,16],init:[105,110],weapons:['hammer'],armors:['platte'],xp:120,boss:true},
  rudelfuehrer:{name:'Altwolf Graufang',hp:[95,105],ms:[70,74],rs:[0,0],md:[18,20],rd:[18,20],init:[135,140],weapons:['reissen'],armors:['fell'],ap:12,xp:120,boss:true},
  feldherr:{name:'Feldherr',hp:[100,110],ms:[72,76],rs:[45,50],md:[16,18],rd:[14,16],init:[100,105],weapons:['langschwert'],armors:['kette'],xp:120,boss:true},
  soldat:{name:'Hausknecht',hp:[58,66],ms:[58,64],rs:[38,44],md:[8,12],rd:[8,12],init:[95,105],weapons:['speer','schild'],armors:['leder','kette'],xp:30},
});
const CRISES={
  banner:{name:'Das Rote Banner',text:'Ein Bandenfürst namens Rotbart hat die Räuber des Landes unter einem roten Banner vereint. Plünderer ziehen in großen Haufen umher. Sein Lager ist auf der Karte markiert.',
    band:()=>({name:'Rotbannerplünderer',foes:[...rep('dieb',R(1,2)),'wilderer','deserteur'],loot:[120,200]}),
    boss:()=>['bandenfuerst',...rep('deserteur',2),'dieb','wilderer'],lair:'Lager des Bandenfürsten'},
  wolfswinter:{name:'Der Wolfswinter',text:'Ein harter Winter treibt riesige Rudel aus den Bergen. Ein uralter Leitwolf führt sie an. Seine Höhle ist auf der Karte markiert.',
    band:()=>({name:'Großes Rudel',foes:rep('wolf',R(3,4)),loot:[0,0]}),
    boss:()=>['rudelfuehrer',...rep('wolf',4)],lair:'Höhle des Leitwolfs'},
  krieg:{name:'Krieg der Häuser',text:'',
    band:()=>({name:'Kriegshaufen von '+house(S.crisis.agg).name,foes:[...rep('soldat',R(2,3)),'deserteur'],loot:[150,250]}),
    boss:()=>['feldherr',...rep('soldat',4)],lair:'Heerlager'},
};
function startCrisis(){
  const id=pick(Object.keys(CRISES));const c=CRISES[id];
  {const sp=landNear(S.party.c,S.party.r,9,18,(cc,rr2)=>!S.towns.some(t=>hdist(t.c,t.r,cc,rr2)<4));if(sp)S.crisis={id,day0:S.day,lair:{c:sp.c,r:sp.r},stage:1}}
  if(!S.crisis)return;
  let text=c.text;
  if(id==='krieg'){const a=pick(HOUSES),v=HOUSES.find(h=>h.id===a.rival)||pick(HOUSES.filter(h=>h!==a));S.crisis.agg=a.id;S.crisis.def=v.id;text=`${a.name} hat ${v.name} den Krieg erklärt. Kriegshaufen ziehen plündernd durchs Land. Das Heerlager des Feldherrn von ${a.name} ist auf der Karte markiert. Wer es zerschlägt, gewinnt die Gunst von ${v.name}.`}
  S.crisis.text=text;S.crisis.name=c.name;
  for(let i=0;i<3;i++)spawnBand(c.band());
  chron('Krise: '+c.name+'.');S.news={title:c.name,text};
}
function crisisDay(){
  if(!S.crisis&&!S.crisisDone&&(S.day>=18||(S.renown||0)>=60))startCrisis();
  if(S.crisis){const c=CRISES[S.crisis.id];if(S.day%2===0&&S.bands.length<8)spawnBand(c.band());
    if(S.day-S.crisis.day0>=20&&S.crisis.stage===1){S.crisis.stage=2;S.news={title:c.name+' verschärft sich',text:'Die Lage spitzt sich zu. Die feindlichen Haufen werden größer und mutiger. Zögere nicht mehr lange.'}}}
}
function lairBattle(){const c=CRISES[S.crisis.id];const foes=c.boss();if(S.crisis.stage>1)foes.push(foes[foes.length-1]);
  startBattle({title:c.lair,place:'',reward:1200,foes,crisisBoss:true,event:true,biome:wtile(S.party.c,S.party.r).t})}
function endCrisis(notes){
  const c=S.crisis;S.crisis=null;S.crisisDone=(S.crisisDone||0)+1;S.renown=(S.renown||0)+30;
  if(c.id==='krieg'){changeRep(c.def,25,notes);changeRep(c.agg,-25,notes)}else HOUSES.forEach(h=>changeRep(h.id,10,notes));
  S.bands=S.bands.filter(b=>!b.crisis);notes.push('Die Krise ist beendet. Ruhm +30.');chron(c.name+' ist überstanden.');giveLegendary(notes);
}
function showNews(){return new Promise(res=>{const n=S.news;S.news=null;save();showOverlay(`<span class="label">Kunde aus dem Land · Tag ${S.day}</span><h2>${esc(n.title)}</h2><p>${esc(n.text)}</p><button class="primary" id="news-ok">Verstanden</button>`);$('news-ok').onclick=()=>{closeOverlay();res()}})}

const CONTRACTS=[
  {title:'Strauchdiebe vertreiben',text:'Eine Bande überfällt Händler auf der Straße nach {ort}.',diff:1,foes:()=>[...rep('dieb',R(2,3)),...(Math.random()<.3?['wilderer']:[])],reward:[260,340],days:[1,2],extra:'dieb'},
  {title:'Wolfsplage',text:'Im Forst bei {ort} reißt ein Rudel das Vieh.',diff:1,foes:()=>rep('wolf',R(2,3)),reward:[280,360],days:[1,2],extra:'wolf'},
  {title:'Wildererbande stellen',text:'Der {herr} will die Wilderer in seinen Wäldern tot oder verjagt sehen.',diff:2,foes:()=>[...rep('dieb',R(1,2)),...rep('wilderer',R(1,2))],reward:[420,520],days:[2,3],extra:'dieb'},
  {title:'Deserteure jagen',text:'Fahnenflüchtige plündern Gehöfte um {ort}. Ihr Anführer war einmal Hauptmann.',diff:3,foes:()=>[...rep('deserteur',R(2,3)),'hauptmann'],reward:[780,960],days:[2,4],extra:'deserteur',minDay:6},
  {title:'Das Rudel des Altwolfs',text:'Ein riesiger Altwolf führt ein Rudel, das bei {ort} schon Hirten gerissen hat.',diff:4,foes:()=>['rudelfuehrer',...rep('wolf',R(3,4))],reward:[1200,1500],days:[2,3],extra:'wolf',minDay:20},
  {title:'Raubritter brechen',text:'Ein Raubritter hat sich bei {ort} in einem Burgstall verschanzt und erhebt Wegzoll mit dem Schwert.',diff:4,foes:()=>['raubritter','deserteur','deserteur','armbruster'],reward:[1300,1600],days:[2,4],extra:'deserteur',minDay:20},
  {title:'Grabschänder',text:'Auf dem Friedhof von {ort} stehen die Toten wieder auf. Der {herr} zahlt, wenn sie wieder liegen bleiben.',diff:4,foes:()=>[...rep('wiedergaenger',3),...rep('knochenschuetze',R(1,2))],reward:[1300,1600],days:[2,4],extra:'wiedergaenger',minDay:25},
  {title:'Söldnerhaufen zerschlagen',text:'Eine Söldnertruppe ohne Herrn presst die Dörfer um {ort} aus. Sie sind gut ausgerüstet und wissen, was sie tun.',diff:4,foes:()=>['schwarzer','schwarzer','soldat','armbruster'],reward:[1400,1700],days:[2,4],extra:'soldat',minDay:25},
  {title:'Der Schwarze Bund',text:'Ein Raubritter und eine Rotte schwarzer Söldner haben sich zusammengetan. Der {herr} zahlt jeden Preis, um sie loszuwerden.',diff:5,foes:()=>['raubritter','schwarzer','schwarzer','armbruster','deserteur'],reward:[2200,2700],days:[3,4],extra:'schwarzer',minDay:45},
];
const PLACES=['Brackenfurt','Ostermoor','Hollerbach','Kaltenweiler','Riedhausen','Grauweide','Eschenrode','Dornfeld','Wendelstein','Sumpfbrück'];
const LORDS=['Vogt von Riedhausen','Schultheiß von Dornfeld','Abt von Eschenrode','Freiherr von Grauweide'];
const FIRST=['Anselm','Bertold','Konrad','Wolfram','Gero','Ulf','Hagen','Rutger','Dietmar','Egbert','Falko','Gisbert','Hartwig','Ingo','Jost','Lambert','Merten','Notker','Ortwin','Rainald','Sigmar','Tankred','Volker','Wigand','Arnulf','Hedwig','Gertrud','Irmgard','Adelheid','Kunigunde'];
const LAST=['Brandt','Kessler','Hollmann','Rauch','Feldner','Stahlhut','Grimm','vom Moor','Weidling','Krähe','Eisenbart','Dornbusch','Aschener','Mühlsteg','Halbfaust'];
