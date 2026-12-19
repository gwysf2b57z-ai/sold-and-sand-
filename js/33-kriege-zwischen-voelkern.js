'use strict';
/* Sold und Stahl – Kriege zwischen Völkern (Teil 33, Reihenfolge zählt) */
/* ================= Kriege zwischen Völkern ================= */
/** Volksnamen mit Artikel und Fall: vf(v,'nom'|'akk'|'dat'|'gen',gross). vpl(v): Mehrzahl? (für ist/sind, ihr/sein). */
const VOLKFORM={nord:['die Frostklans','die Frostklans','den Frostklans','der Frostklans',1],elf:['das Hainvolk','das Hainvolk','dem Hainvolk','des Hainvolks',0],zwerg:['die Steinsippen','die Steinsippen','den Steinsippen','der Steinsippen',1],ork:['die Orkhorden','die Orkhorden','den Orkhorden','der Orkhorden',1],echse:['das Schuppenvolk','das Schuppenvolk','dem Schuppenvolk','des Schuppenvolks',0],pardel:['das Pardelvolk','das Pardelvolk','dem Pardelvolk','des Pardelvolks',0],drache:['die Drachenblütigen','die Drachenblütigen','den Drachenblütigen','der Drachenblütigen',1],untot:['die Verfluchten','die Verfluchten','den Verfluchten','der Verfluchten',1]};
function vf(v,fall,gross){const F=VOLKFORM[v];let t=F?F[{nom:0,akk:1,dat:2,gen:3}[fall]||0]:((fall==='dat'?'den ':fall==='gen'?'der ':'die ')+((VOELKER[v]&&VOELKER[v].name)||'Fremden'));return gross?t[0].toUpperCase()+t.slice(1):t}
const vpl=v=>!VOLKFORM[v]||!!VOLKFORM[v][4];
const allyOf=v=>VKEYS.find(a=>S.bund[a]&&VOELKER[a].feind===v);
function startWar(ally,notes){
  const f=VOELKER[ally].feind;if(!f||S.besiegt[f])return;const F=VOELKER[f];
  if(S.bund[f]){delete S.bund[f];notes.push(`Das Bündnis mit ${vf(f,'dat')} zerbricht!`);chron(`Das Bündnis mit ${vf(f,'dat')} zerbricht.`)}
  if(S.vq[f]&&S.vq[f].stage<3){delete S.vq[f];notes.push(`Die Bewährungsprobe ${vf(f,'gen')} ist hinfällig.`)}
  if(!S.krieg[f])S.krieg[f]={since:S.day,siege:0};
  S.bands.forEach(b=>{if(b.volk===null&&b.tvolk===f)b.volk=f});
  notes.push(`KRIEG! ${vf(f,'nom',1)} ${vpl(f)?'sind die Erzfeinde':'ist der Erzfeind'} ${vf(ally,'gen')}. ${vpl(f)?'Ihre':'Seine'} Kriegshaufen werden die Kompanie jagen. Jeder Sieg bringt Kopfgeld, und wer ${vpl(f)?'ihre':'seine'} ${F.settle} stürmt, beendet den Krieg.`);
  chron(`Krieg mit ${vf(f,'dat')}.`);S.news={title:'Krieg mit '+vf(f,'dat'),text:VOELKER[ally].fehde+` Mit dem Bündnis habt ihr Partei ergriffen. Kriegshaufen ${vf(f,'gen')} ziehen jetzt gezielt gegen eure Kompanie, auch außerhalb ${vpl(f)?'ihres':'seines'} Landes. ${vpl(f)?'Ihre':'Seine'} ${F.settle} ist auf der Karte markiert.`};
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
function warVictory(band,notes){const k=S.krieg[band.volk];if(!k)return;k.siege++;if(k.siege>=TRUCE_AT&&k.siege-(k.refused||0)>=TRUCE_AT)S.truceOffer=band.volk;const a=allyOf(band.volk);const bounty=100+k.siege*20;S.gold+=bounty;notes.push(`Kopfgeld${a?' '+vf(a,'gen'):''}: +${bounty} Gold (${k.siege}. Sieg im Krieg gegen die ${VOELKER[band.volk].name}).`);S.renown=(S.renown||0)+2}
function sturmBattle(p){const V=VOELKER[p.volk],tier=Math.max(3,dangerAt(p.c,p.r));return{title:'Sturm auf '+p.name,place:V.land,reward:Math.round((700+tier*150)/5)*5,foes:V.sturm(),event:true,vwar:p.volk,tier,biome:wtile(p.c,p.r).t}}
function truceDialog(){return new Promise(res=>{const v=S.truceOffer;S.truceOffer=null;const k=S.krieg&&S.krieg[v];if(!k||!VOELKER[v]){res();return}const F=VOELKER[v],a=allyOf(v);
  showOverlay(`<span class="label">Unterhändler · Tag ${S.day}</span><h2>Waffenstillstand?</h2><p>Ein Bote ${esc(vf(v,'gen'))} tritt unter weißem Tuch an euer Feuer. ${k.siege} Kriegshaufen habt ihr zerschlagen, das hat sich herumgesprochen. Sie bieten an, die Waffen ruhen zu lassen.</p><p class="hint">Annehmen: Keine Kriegshaufen mehr, +5 Ruhm. Kein Kopfgeld mehr${a?'. Das Bündnis mit '+esc(vf(a,'dat'))+' bleibt bestehen':''}. Ablehnen: Der Krieg geht weiter, nach ${TRUCE_AT} weiteren Siegen fragen sie erneut. Der Sturm auf ${vpl(v)?'ihre':'seine'} ${esc(F.settle)} beendet den Krieg weiterhin sofort.</p><div class="dlg-row"><button class="primary" id="tr-yes">Annehmen</button><button id="tr-no">Weiterkämpfen</button></div>`);
  $('tr-yes').onclick=()=>{makeTruce(v);closeOverlay();save();res()};$('tr-no').onclick=()=>{k.refused=k.siege;chron(`Das Friedensangebot ${vf(v,'gen')} abgelehnt.`);closeOverlay();save();res()}})}
function makeTruce(v){const F=VOELKER[v];delete S.krieg[v];S.ruhe=S.ruhe||{};S.ruhe[v]=S.day;S.bands=S.bands.filter(b=>!(b.war&&b.volk===v));S.renown=(S.renown||0)+5;chron(`Waffenstillstand mit ${vf(v,'dat')}.`)}
function defeatVolk(v,notes){
  const V=VOELKER[v],a=allyOf(v);S.besiegt[v]=S.day;delete S.krieg[v];S.bands=S.bands.filter(b=>!(b.volk===v));S.renown=(S.renown||0)+25;
  notes.push(`${vf(v,'nom',1)} ${vpl(v)?'sind':'ist'} besiegt! Ruhm +25. ${vpl(v)?'Ihre':'Seine'} Kriegshaufen ziehen sich zurück, und einige ${vpl(v)?'ihrer':'seiner'} Krieger folgen jetzt dem Stärkeren.`);
  if(a){S.gold+=500;notes.push(`${vf(a,'nom',1)} ${vpl(a)?'feiern':'feiert'} euch als Helden: +500 Gold.`)}giveLegendary(notes);chron(`${vf(v,'nom',1)} ${vpl(v)?'sind':'ist'} besiegt.`);
}
