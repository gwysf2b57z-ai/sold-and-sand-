'use strict';
/* Sold und Stahl – Kriege zum Mitspielen (Teil 58, v69)
   Vorschlag 6 der Tiefenanalyse: Bisher liefen Kriege an der Kompanie vorbei (Meiks Stand: 2 Kriege,
   0 Siege). Jetzt hat jeder Krieg eine Front auf der Karte. Dort kämpft die Kompanie Seite an Seite
   mit den Verbündeten. Jeder Sieg schiebt die Kriegslage, auch Siege über Kriegshaufen zählen.
   Steht die Lage auf 100, bricht die Front: Die Siedlung des Feindes wechselt den Herrn und der
   Krieg ist gewonnen. Kein Zeitdruck: Die Lage bewegt sich nur durch eure Taten, nie von selbst. */

/** Stellschrauben (Kriege). */
const KR58={frontSieg:34,haufenSieg:10,lohn:[400,120],ruhm:4,abstand:[3,6]};

function krInit(v){const k=S.krieg&&S.krieg[v];if(!k)return null;if(k.lage58==null)k.lage58=0;return k}
const istFront=x=>!!(x&&x.front58);
/** Sorgt dafür, dass jeder laufende Krieg genau eine Front hat, und räumt Fronten beendeter Kriege ab. */
function frontenPflegen(){if(!S||!S.krieg)return;S.clash=S.clash||[];
  S.clash=S.clash.filter(x=>!istFront(x)||(S.krieg[x.front58]&&!(S.besiegt||{})[x.front58]));
  for(const v of Object.keys(S.krieg)){if((S.besiegt||{})[v]||!VOELKER[v]||S.clash.some(x=>x.front58===v))continue;krInit(v);
    const a=allyOf(v),sied=(S.pois||[]).find(p=>p.volk===v);const um=sied||S.party;
    const t=landNear(um.c,um.r,KR58.abstand[0],KR58.abstand[1],(c,r)=>!S.towns.some(x=>hdist(x.c,x.r,c,r)<2)&&!poiAt(c,r)&&!(S.clash||[]).some(x=>x.c===c&&x.r===r))||landNear(S.party.c,S.party.r,5,10,(c,r)=>!poiAt(c,r));
    if(!t)continue;S.clash.push({id:S.nextId++,c:t.c,r:t.r,a:a||v,b:v,day0:S.day,dur:1e9,front58:v});try{reveal(t.c,t.r,1)}catch(e){}}}

/* ---------- Front betreten: eigene Wahl ---------- */
const openClash__58_vor=openClash;
function openClash__58(x){if(!istFront(x))return openClash__58_vor.apply(this,arguments);
  return new Promise(res=>{const v=x.front58,F=VOELKER[v],a=allyOf(v),A=a&&VOELKER[a],k=krInit(v);if(!k||!F){res(null);return}
    const tier=Math.max(2,dangerAt(x.c,x.r)),lohn=KR58.lohn[0]+tier*KR58.lohn[1];
    const opt=(id,t,sub)=>`<button class="saga-opt" id="${id}"><b>${esc(t)}</b><small>${esc(sub)}</small></button>`;
    showOverlay(`<div class="saga"><span class="label">Front · Krieg mit den ${esc(F.name)} · Tag ${S.day}</span><h2>Die Front</h2>
      <p class="saga-text">${A?`Die ${esc(A.name)} halten hier die Linie gegen die ${esc(F.name)}. Ihr Hauptmann winkt euch heran: Mit euch zusammen könnten sie vorrücken.`:`Hier stehen die ${esc(F.name)} in Stellung. Wer sie zurückwirft, schiebt den Krieg voran.`}</p>
      ${krLageHTML(v)}
      <div class="list saga-opts">${opt('fr-ja',A?`Mit den ${A.name} vorrücken`:'Die Stellung angreifen',`Feldschlacht${A?', Verbündete kämpfen mit':''}. +${lohn} Gold, Ruhm +${KR58.ruhm}, Kriegslage +${KR58.frontSieg}.`)}
      ${opt('fr-nein','Weiterziehen','Die Front bleibt, bis der Krieg endet. Niemand drängt.')}</div></div>`);
    $('fr-ja').onclick=()=>{closeOverlay();const ef=F.bands.filter(b=>!b.always)[0].foes();while(ef.length<5)ef.push(ef[0]);
      res({title:'Feldschlacht gegen die '+F.name,place:F.land||'',reward:Math.round(lohn/5)*5,foes:ef.slice(0,6),allies:a?clashFoes(a).slice(0,3):undefined,event:true,tier,biome:wtile(x.c,x.r).t,clash:x.id,clashMode:'a',front58:v})};
    $('fr-nein').onclick=()=>{closeOverlay();res(null)}})}
openClash=openClash__58;

/** Kriegslage als Balken. */
function krLageHTML(v){const k=krInit(v);if(!k)return'';const p=Math.min(100,k.lage58);const F=VOELKER[v],a=allyOf(v);
  return `<div class="kr58-lage"><span class="muted">Kriegslage${a?' · '+esc(VOELKER[a].name):''} gegen ${esc(F.name)}</span><span class="track" style="display:block;height:6px"><span style="width:${p}%;background:linear-gradient(90deg,#8a3a22,#f0a64a)"></span></span><small class="num">${p}/100 · bei 100 fällt ihre ${esc(F.settle||'Siedlung')}</small></div>`}

function krLage(v,n,notes,warum){const k=krInit(v);if(!k)return;k.lage58=Math.min(100,k.lage58+n);
  if(notes&&notes.push)notes.push(`Kriegslage gegen die ${VOELKER[v].name}: ${k.lage58}/100 (${warum}).`);
  if(k.lage58>=100)frontBricht(v,notes)}
/** Die Front bricht: Die feindliche Siedlung wechselt den Herrn, der Krieg ist gewonnen. */
function frontBricht(v,notes){const F=VOELKER[v],a=allyOf(v),sied=(S.pois||[]).find(p=>p.volk===v);const n=notes&&notes.push?notes:[];
  if(sied&&a){sied.herr58=a;sied.volk58alt=v;}
  const t=`Die Front bricht. ${sied?`${sied.name} wechselt den Herrn`:'Das Land der '+F.name+' fällt'}${a?`: Die ${VOELKER[a].name} hissen dort ihr Banner`:''}.`;
  n.push(t);chron(t);defeatVolk(v,n);if(sied&&a){sied.volk=a;try{markDirty(sied.c,sied.r)}catch(e){}}
  S.clash=(S.clash||[]).filter(x=>x.front58!==v)}

const clashWin__58_vor=clashWin;
function clashWin__58(c,notes){if(!c||!c.front58)return clashWin__58_vor.apply(this,arguments);
  const v=c.front58;S.renown=(S.renown||0)+KR58.ruhm;notes.push(`Ruhm +${KR58.ruhm}.`);const a=allyOf(v);if(a)notes.push(`Die ${VOELKER[a].name} rücken mit euch vor.`);
  chron(`Feldschlacht gegen die ${VOELKER[v].name} gewonnen.`);krLage(v,KR58.frontSieg,notes,'Feldschlacht');
  const x=(S.clash||[]).find(y=>y.id===c.clash);if(x&&S.krieg[v]){const sied=(S.pois||[]).find(p=>p.volk===v);if(sied){const t=landNear(sied.c,sied.r,2,4,(cc,rr)=>!poiAt(cc,rr)&&!S.towns.some(q=>hdist(q.c,q.r,cc,rr)<2));if(t){x.c=t.c;x.r=t.r;try{reveal(t.c,t.r,1)}catch(e){}}}}}
clashWin=clashWin__58;
const warVictory__58_vor=warVictory;
function warVictory__58(band,notes){const r=warVictory__58_vor.apply(this,arguments);try{if(band&&S.krieg[band.volk])krLage(band.volk,KR58.haufenSieg,notes,'Kriegshaufen zerschlagen')}catch(e){}return r}
warVictory=warVictory__58;

const clashDay__58_vor=clashDay;
/** Fronten zählen nicht zu den zufälligen Gefechten und laufen nicht ab. */
function clashDay__58(){const fr=(S.clash||[]).filter(istFront);S.clash=(S.clash||[]).filter(x=>!istFront(x));
  try{clashDay__58_vor.apply(this,arguments)}finally{S.clash=[...(S.clash||[]),...fr]}
  try{frontenPflegen()}catch(e){errLog&&errLog('kriege',String(e&&e.message||e),'clashDay')}}
clashDay=clashDay__58;

const zielListe__58_vor=zielListe;
function zielListe__58(){const l=zielListe__58_vor.apply(this,arguments);
  try{for(const x of S.clash||[])if(istFront(x)&&S.krieg[x.front58]){const k=krInit(x.front58);l.push({k:'front-'+x.front58,art:'Front · Krieg',name:`gegen die ${VOELKER[x.front58].name} (${k.lage58}/100)`,c:x.c,r:x.r,col:'#e0622f',mark:'gekreuzte Schwerter'})}}catch(e){}
  return l}
zielListe=zielListe__58;

const renderWorld__58_vor=renderWorld;
function renderWorld__58(){try{frontenPflegen()}catch(e){}return renderWorld__58_vor.apply(this,arguments)}
renderWorld=renderWorld__58;

ratQuelle53(()=>{const o=[];for(const x of S.clash||[])if(istFront(x)&&S.krieg[x.front58]){const v=x.front58,k=krInit(v);
  o.push({k:'front-'+v+'-'+Math.floor(k.lage58/34),sym:'⚔',txt:`Krieg mit den <b>${esc(VOELKER[v].name)}</b>: Kriegslage ${k.lage58}/100. An der Front kämpfen eure Verbündeten mit.`,knopf:'Zur Front',tu:()=>{showView('world');setTimeout(()=>{const z=zielListe().find(q=>q.k==='front-'+v);if(z)zeigeZiel(z)},80)}})}
  return o});

(function(){const st=document.createElement('style');st.textContent=`.kr58-lage{margin:.5rem 0}.kr58-lage small{color:#c9b8a6}`;document.head.appendChild(st)})();
