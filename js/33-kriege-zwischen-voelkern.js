'use strict';
/* Sold und Stahl – Kriege zwischen Völkern (Teil 33, Reihenfolge zählt) */
/* ================= Kriege zwischen Völkern ================= */
const allyOf=v=>VKEYS.find(a=>S.bund[a]&&VOELKER[a].feind===v);
function startWar(ally,notes){
  const f=VOELKER[ally].feind;if(!f||S.besiegt[f])return;const F=VOELKER[f];
  if(S.bund[f]){delete S.bund[f];notes.push(`Das Bündnis mit den ${F.name} zerbricht!`);chron(`Das Bündnis mit den ${F.name} zerbricht.`)}
  if(S.vq[f]&&S.vq[f].stage<3){delete S.vq[f];notes.push(`Die Bewährungsprobe der ${F.name} ist hinfällig.`)}
  if(!S.krieg[f])S.krieg[f]={since:S.day,siege:0};
  S.bands.forEach(b=>{if(b.volk===null&&b.tvolk===f)b.volk=f});
  notes.push(`KRIEG! Die ${F.name} sind die Erzfeinde der ${VOELKER[ally].name}. Ihre Kriegshaufen werden die Kompanie jagen. Jeder Sieg bringt Kopfgeld, und wer ihre ${F.settle} stürmt, beendet den Krieg.`);
  chron(`Krieg mit den ${F.name}.`);S.news={title:'Krieg mit den '+F.name,text:VOELKER[ally].fehde+` Mit dem Bündnis habt ihr Partei ergriffen. Kriegshaufen der ${F.name} ziehen jetzt gezielt gegen eure Kompanie, auch außerhalb ihres Landes. Ihre ${F.settle} ist auf der Karte markiert.`};
  warBase(f);
  const st=(S.pois||[]).filter(p=>p.volk===f).sort((a,b)=>hdist(a.c,a.r,S.party.c,S.party.r)-hdist(b.c,b.r,S.party.c,S.party.r))[0];if(st)reveal(st.c,st.r,2);
  for(let i=0;i<2;i++)spawnWarBand(f);
}
function warBase(v){if((S.pois||[]).some(x=>x.volk===v))return;const V=VOELKER[v],p=S.party;let best=null,bd=1e9;
  for(let r=0;r<WR;r++)for(let c=0;c<WC;c++){if(volkAt(c,r)!==v||!passable(S.world[r][c])||!LANDSET.has(key(c,r))||poiAt(c,r)||S.towns.some(t=>hdist(t.c,t.r,c,r)<3))continue;const d=hdist(c,r,p.c,p.r);if(d>=12&&d<bd){bd=d;best={c,r}}}
  if(best){S.pois.push({id:S.nextId++,type:V.hostile?'gruft':'siedlung',volk:v,c:best.c,r:best.r,name:vPlaceName(v),used:false});markDirty(best.c,best.r)}}
function spawnWarBand(v){
  const V=VOELKER[v];const p=S.party||S.home;const free=(c,r)=>!S.towns.some(t=>hdist(t.c,t.r,c,r)<3);
  const base=(S.pois||[]).filter(x=>x.volk===v).sort((a,b)=>hdist(a.c,a.r,p.c,p.r)-hdist(b.c,b.r,p.c,p.r))[0];
  const spot=(base&&landNear(base.c,base.r,1,3,free))||landNear(p.c,p.r,16,22,free);if(!spot)return;
  const tier=Math.max(2,dangerAt(spot.c,spot.r));const tpl=V.bands.filter(b=>!b.always)[0];const foes=tpl.foes();foes.push(foes[0]);
  S.bands.push({id:S.nextId++,name:'Kriegshaufen der '+V.name,c:spot.c,r:spot.r,foes,tier,loot:Math.round(R(...tpl.loot)*(1.3+tier*.4)),cool:0,crisis:false,volk:v,war:true});
}
function warDay(){for(const v of Object.keys(S.krieg||{})){if(S.besiegt[v]){delete S.krieg[v];continue}if(S.day%2===0&&S.bands.filter(b=>b.war&&b.volk===v).length<2)spawnWarBand(v)}}
const TRUCE_AT=3;
function warVictory(band,notes){const k=S.krieg[band.volk];if(!k)return;k.siege++;if(k.siege>=TRUCE_AT&&k.siege-(k.refused||0)>=TRUCE_AT)S.truceOffer=band.volk;const a=allyOf(band.volk);const bounty=100+k.siege*20;S.gold+=bounty;notes.push(`Kopfgeld${a?' der '+VOELKER[a].name:''}: +${bounty} Gold (${k.siege}. Sieg im Krieg gegen die ${VOELKER[band.volk].name}).`);S.renown=(S.renown||0)+2}
function sturmBattle(p){const V=VOELKER[p.volk],tier=Math.max(3,dangerAt(p.c,p.r));return{title:'Sturm auf '+p.name,place:V.land,reward:Math.round((700+tier*150)/5)*5,foes:V.sturm(),event:true,vwar:p.volk,tier,biome:wtile(p.c,p.r).t}}
function truceDialog(){return new Promise(res=>{const v=S.truceOffer;S.truceOffer=null;const k=S.krieg&&S.krieg[v];if(!k||!VOELKER[v]){res();return}const F=VOELKER[v],a=allyOf(v);
  showOverlay(`<span class="label">Unterhändler · Tag ${S.day}</span><h2>Waffenstillstand?</h2><p>Ein Bote der ${esc(F.name)} tritt unter weißem Tuch an euer Feuer. ${k.siege} Kriegshaufen habt ihr zerschlagen, das hat sich herumgesprochen. Sie bieten an, die Waffen ruhen zu lassen.</p><p class="hint">Annehmen: Keine Kriegshaufen mehr, +5 Ruhm. Kein Kopfgeld mehr${a?'. Das Bündnis mit den '+esc(VOELKER[a].name)+' bleibt bestehen':''}. Ablehnen: Der Krieg geht weiter, nach ${TRUCE_AT} weiteren Siegen fragen sie erneut. Der Sturm auf ihre ${esc(F.settle)} beendet den Krieg weiterhin sofort.</p><div class="dlg-row"><button class="primary" id="tr-yes">Annehmen</button><button id="tr-no">Weiterkämpfen</button></div>`);
  $('tr-yes').onclick=()=>{makeTruce(v);closeOverlay();save();res()};$('tr-no').onclick=()=>{k.refused=k.siege;chron(`Das Friedensangebot der ${F.name} abgelehnt.`);closeOverlay();save();res()}})}
function makeTruce(v){const F=VOELKER[v];delete S.krieg[v];S.ruhe=S.ruhe||{};S.ruhe[v]=S.day;S.bands=S.bands.filter(b=>!(b.war&&b.volk===v));S.renown=(S.renown||0)+5;chron(`Waffenstillstand mit den ${F.name}.`)}
function defeatVolk(v,notes){
  const V=VOELKER[v],a=allyOf(v);S.besiegt[v]=S.day;delete S.krieg[v];S.bands=S.bands.filter(b=>!(b.volk===v));S.renown=(S.renown||0)+25;
  notes.push(`Die ${V.name} sind besiegt! Ruhm +25. Ihre Kriegshaufen ziehen sich zurück, und einige ihrer Krieger folgen jetzt dem Stärkeren.`);
  if(a){S.gold+=500;notes.push(`Die ${VOELKER[a].name} feiern euch als Helden: +500 Gold.`)}giveLegendary(notes);chron(`Die ${V.name} sind besiegt.`);
}
