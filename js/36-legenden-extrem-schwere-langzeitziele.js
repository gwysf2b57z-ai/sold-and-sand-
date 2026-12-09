'use strict';
/* Sold und Stahl – Legenden: extrem schwere Langzeitziele (Teil 36, Reihenfolge zählt) */
/* ================= Legenden: extrem schwere Langzeitziele ================= */
const GOALS=[
  {id:'voelker',name:'Herr aller Völker',desc:'Schließe mit allen sieben Völkern ein Bündnis oder unterwirf sie.',prog:()=>[VKEYS.filter(v=>!VOELKER[v].hostile&&(S.bund[v]||S.besiegt[v])).length,7]},
  {id:'totenbann',name:'Totenbann',desc:'Vernichte drei Grabfürsten der Verfluchten.',prog:()=>[(S.kills||{}).grabfuerst||0,3]},
  {id:'koenigsmacher',name:'Königsmacher',desc:'Werde gleichzeitig bei allen drei Adelshäusern „Verbündet“ (Ruf 60).',prog:()=>[HOUSES.filter(h=>(S.rep[h.id]||0)>=60).length,3]},
  {id:'legende',name:'Lebende Legende',desc:'Ein Söldner erreicht Stufe 12.',prog:()=>[Math.max(0,...S.roster.map(m=>m.lvl)),12]},
  {id:'hundert',name:'Hundert Schlachten',desc:'Gewinne 100 Kämpfe.',prog:()=>[S.wins||0,100]},
  {id:'schatz',name:'Der Drachenhort',desc:'Besitze 25.000 Gold auf einmal.',prog:()=>[S.gold,25000]},
];
function goalCheck(notes){
  S.goals=S.goals||{};let got=false;
  for(const g of GOALS){if(S.goals[g.id])continue;const[a,b]=g.prog();if(a>=b){S.goals[g.id]=S.day;got=true;S.renown=(S.renown||0)+50;S.gold+=1000;const n=[];giveLegendary(n);
    const txt=`Legende vollbracht: „${g.name}“! Ruhm +50, 1000 Gold. ${n.join(' ')}`;if(notes)notes.push(txt);chron(`Legende vollbracht: ${g.name}.`);
    S.news={title:'Legende: '+g.name,text:`${g.desc} Was kaum eine Kompanie je geschafft hat, ist euch gelungen. Barden werden davon singen.`+(Object.keys(S.goals).length===GOALS.length?' Mit dieser Tat habt ihr alle sechs Legenden vollbracht. Die Kompanie ist unsterblich geworden. Ihr dürft weiterspielen, so lange ihr wollt.':'')}}}
  return got}
function goalsHTML(){S.goals=S.goals||{};return GOALS.map(g=>{const[a,b]=g.prog(),done=S.goals[g.id];const p=Math.min(1,a/b);
  return `<div style="margin:.35rem 0"><div class="card-row"><span>${done?'★ ':''}<b>${esc(g.name)}</b></span><span class="num muted">${done?'Tag '+done:Math.min(a,b).toLocaleString('de-DE')+' / '+b.toLocaleString('de-DE')}</span></div><p class="muted" style="font-size:.8rem;margin:0">${esc(g.desc)}</p><span class="track" style="display:block;height:4px"><span style="width:${p*100}%;${done?'background:#dc653a':''}"></span></span></div>`}).join('')}
