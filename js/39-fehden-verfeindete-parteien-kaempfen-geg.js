'use strict';
/* Sold und Stahl – Fehden: verfeindete Parteien kämpfen gegeneinander (Teil 39, Reihenfolge zählt) */
/* ================= Fehden: verfeindete Parteien kämpfen gegeneinander ================= */
function clashParty(k){if(k.startsWith('h:')){const h=house(k.slice(2));return{k,name:'Truppen von '+h.name,short:h.name,col:h.col}}
  const V=VOELKER[k];return{k,name:V.name,short:V.name,col:V.col}}
function clashFoes(k){if(k.startsWith('h:'))return['soldat','soldat','armbruster',...(Math.random()<.5?['hauptmann']:['soldat'])];
  const V=VOELKER[k];const b=V.bands.filter(x=>!x.always)[0]||V.bands[0];const a=b.foes();while(a.length<3)a.push(a[0]);return a.slice(0,4)}
function clashPairs(){const out=[];
  const seen=new Set();for(const[k,V]of Object.entries(VOELKER)){const f=V.feind;if(!f||(S.besiegt||{})[k]||(S.besiegt||{})[f])continue;const id=[k,f].sort().join();if(seen.has(id))continue;seen.add(id);out.push([k,f])}
  const nh=Object.keys(VOELKER).filter(k=>!VOELKER[k].hostile&&!(S.besiegt&&S.besiegt[k]));if(VOELKER.untot&&nh.length)out.push(['untot',pick(nh)]);
  HOUSES.forEach(h=>{if(!h.rival)return;const id=[h.id,h.rival].sort().join();if(seen.has(id))return;seen.add(id);out.push(['h:'+h.id,'h:'+h.rival])});
  return out}
function clashDay(){S.clash=(S.clash||[]).filter(x=>{const ok=S.day-x.day0<(x.dur||5);if(!ok&&x.trav)travClashExpire(x);return ok});
  if(S.clash.filter(x=>!x.trav).length>=2||S.day<6||Math.random()>.22)return;
  const pr=clashPairs();if(!pr.length)return;const[a,b]=pick(pr);
  const t=landNear(S.party.c,S.party.r,5,11,(c,r)=>!S.towns.some(x=>hdist(x.c,x.r,c,r)<2)&&!poiAt(c,r));if(!t)return;
  const A=clashParty(a),Bp=clashParty(b);
  S.clash.push({id:S.nextId++,c:t.c,r:t.r,a,b,day0:S.day});reveal(t.c,t.r,2);
  S.news={title:'Gefecht: '+A.short+' gegen '+Bp.short,text:`Späher melden ein Gefecht ganz in der Nähe: ${A.name} gegen ${Bp.name}. Das Schlachtfeld ist mit gekreuzten Schwertern markiert. Wer rechtzeitig dazukommt, kann eine Seite unterstützen oder beide angreifen. In fünf Tagen ist alles vorbei.`};
  chron(`Gefecht zwischen ${A.short} und ${Bp.short} gemeldet.`)}
const clashAt=(c,r)=>(S.clash||[]).find(x=>x.c===c&&x.r===r);
function clashCanJoin(k){if(k==='B')return'Mit Banditen macht ihr keine gemeinsame Sache.';if(k==='T')return'';if(k==='untot')return'Mit den Toten paktiert niemand.';if(!k.startsWith('h:')&&S.krieg&&S.krieg[k])return'Ihr liegt mit ihnen im Krieg.';return''}
function clashJoinWarn(k,other){if(!other.startsWith('h:')&&S.bund&&S.bund[other])return` Achtung: Ihr seid mit den ${VOELKER[other].name} verbündet. Das Bündnis zerbricht.`;return''}
function openClash(x){return new Promise(res=>{const pp=k=>k==='T'?x.A:k==='B'?x.B:clashParty(k),pf=k=>k==='T'?x.A.foes.slice():k==='B'?x.B.foes.slice():clashFoes(k);const A=pp(x.a),Bp=pp(x.b),tier=Math.max(1,dangerAt(x.c,x.r)),base=Math.round((180+tier*70)/5)*5;
  const opt=(id,t,sub,dis)=>`<button class="saga-opt" id="${id}" ${dis?'disabled':''}><b>${esc(t)}</b><small>${esc(sub)}</small></button>`;
  const ja=clashCanJoin(x.a),jb=clashCanJoin(x.b);
  const gain=k=>k==='T'?(x.A.merchant?'Der Händler gibt euch danach Freundespreise':x.A.fac?'Ruf beim Haus steigt':'Ihr Dank ist euch sicher'):k.startsWith('h:')?`Ruf bei ${house(k.slice(2)).name} steigt`:VOELKER[k]&&!S.bund[k]&&!VOELKER[k].hostile?`Zählt bei ${VOELKER[k].name} als Bewährungsprobe`:'Ihr Dank ist euch sicher';
  showOverlay(`<div class="saga"><span class="label">Gefecht · Tag ${S.day}</span><h2>${esc(A.short)} gegen ${esc(Bp.short)}</h2>
   <p class="saga-text">Vor euch tobt der Kampf: ${esc(A.name)} gegen ${esc(Bp.name)}. Noch hat euch niemand bemerkt.</p>
   <div class="list saga-opts">
   ${opt('cl-a','Für '+A.short+' kämpfen',ja||(`Ihre Krieger kämpfen an eurer Seite. +${base} Gold. ${gain(x.a)}.`+clashJoinWarn(x.a,x.b)),ja)}
   ${opt('cl-b','Für '+Bp.short+' kämpfen',jb||(`Ihre Krieger kämpfen an eurer Seite. +${base} Gold. ${gain(x.b)}.`+clashJoinWarn(x.b,x.a)),jb)}
   ${opt('cl-x','Beide angreifen','Sehr gefährlich: Drei Parteien auf einem Feld, beide Seiten kämpfen auch gegeneinander. +'+Math.round(base*1.8/5)*5+' Gold, Ruhm +8, mehr Beute.')}
   ${opt('cl-n','Abwarten und weiterziehen','Das Gefecht bleibt noch ein paar Tage auf der Karte.')}</div></div>`);
  const mk=(mode)=>{closeOverlay();const biome=wtile(x.c,x.r).t;
    if(mode==='x')return res({title:'Gefecht: '+A.short+' gegen '+Bp.short,place:'',reward:Math.round(base*1.8/5)*5,foes:pf(x.a),foesF:pf(x.b),event:true,tier,biome,clash:x.id,clashMode:'x'});
    const me=mode==='a'?x.a:x.b,them=mode==='a'?x.b:x.a;const ef=pf(them);ef.push(ef[0]);
    res({title:'Gefecht an der Seite: '+pp(me).short,place:'',reward:base,foes:ef,allies:pf(me).slice(0,3),event:true,tier,biome,clash:x.id,clashMode:mode})};
  $('cl-a').onclick=()=>mk('a');$('cl-b').onclick=()=>mk('b');$('cl-x').onclick=()=>mk('x');$('cl-n').onclick=()=>{closeOverlay();res(null)}})}
function clashWin(c,notes){const x=(S.clash||[]).find(y=>y.id===c.clash);S.clash=(S.clash||[]).filter(y=>y.id!==c.clash);if(!x)return;
  if(x.trav){if(c.clashMode==='x'){S.renown=(S.renown||0)+8;notes.push('Ruhm +8.')}travClashWin(x,c,notes);return}
  if(c.clashMode==='x'){S.renown=(S.renown||0)+8;notes.push('Beide Parteien geschlagen. Ruhm +8.');
    for(const k of[x.a,x.b])if(k.startsWith('h:'))changeRep(k.slice(2),-5,notes);const it=lootItem(Math.min(4,c.tier+1));if(it){S.stash.push(it);notes.push('Beute: '+itemName(it))}
    chron('Die Kompanie hat beide Parteien eines Gefechts zerschlagen.');return}
  const me=c.clashMode==='a'?x.a:x.b,them=c.clashMode==='a'?x.b:x.a;
  if(me.startsWith('h:')){changeRep(me.slice(2),12,notes);if(them.startsWith('h:'))changeRep(them.slice(2),-8,notes)}
  else{const V=VOELKER[me];
    if(!them.startsWith('h:')&&S.bund[them]){delete S.bund[them];notes.push(`Das Bündnis mit den ${VOELKER[them].name} ist zerbrochen.`);chron(`Bündnis mit den ${VOELKER[them].name} zerbrochen.`)}
    if(!S.bund[me]){const q=S.vq[me];if(!q||q.stage<2){S.vq[me]={...(q||{}),stage:2};delete S.vq[me].target;notes.push(`${V.name}: Das zählt als bestandene Bewährungsprobe. In ${V.in} könnt ihr das Bündnis besiegeln.`)}}
    else notes.push(`${V.name}: Dank für die Waffenhilfe.`)}
  chron(`Die Kompanie hat im Gefecht für ${clashParty(me).short} gekämpft.`)}
function drawClash(ctx,now,HS){for(const x of S.clash||[]){const[px,py]=wcenter(x.c,x.r);const pr=.5+.5*Math.sin(now/280+x.id),s=HS*.55;
  ctx.fillStyle=`rgba(230,160,60,${.16+pr*.2})`;ctx.beginPath();ctx.arc(px,py,HS*1.0,0,7);ctx.fill();
  ctx.lineCap='round';for(const d of[-1,1]){ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(px-s*d,py-s*.2+s*.6);ctx.lineTo(px+s*d,py-s*.2-s*.6);ctx.stroke();
    ctx.strokeStyle=d<0?(x.A||clashParty(x.a)).col:(x.B||clashParty(x.b)).col;ctx.lineWidth=3;ctx.stroke()}ctx.lineCap='butt'}}
