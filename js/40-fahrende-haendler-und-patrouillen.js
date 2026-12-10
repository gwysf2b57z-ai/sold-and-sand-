'use strict';
/* Sold und Stahl – Fahrende Händler und Patrouillen (Teil 40, Reihenfolge zählt) */
/* ================= Fahrende Händler und Patrouillen ================= */
const TRAV_GOODS_N=4;
function travId(){return S.nextId++}
function townById(id){return S.towns.find(t=>t.id===id)}
function travSpawn(){S.trav=S.trav||[];
  const near=S.towns.filter(t=>hdist(t.c,t.r,S.party.c,S.party.r)<=22);if(near.length<2)return;
  const nM=S.trav.filter(x=>x.k==='m').length,nP=S.trav.filter(x=>x.k==='p').length;
  if(nM<3&&Math.random()<.5){const a=pick(near),dest=near.filter(t=>t!==a&&hdist(t.c,t.r,a.c,a.r)>=6);if(dest.length){const tier=Math.max(1,dangerAt(a.c,a.r)+1);
    S.trav.push({id:travId(),k:'m',c:a.c,r:a.r,to:pick(dest).id,fac:a.faction,name:'Händlerzug aus '+a.name,goods:Array.from({length:TRAV_GOODS_N},()=>lootItem(Math.min(4,tier))).filter(Boolean),guards:['soldat','soldat','armbruster'],gold:R(250,450)+tier*80,cool:0})}}
  if(nP<3&&Math.random()<.45){const a=pick(near);const h=house(a.faction);if(h)S.trav.push({id:travId(),k:'p',c:a.c,r:a.r,fac:a.faction,name:'Patrouille von '+h.name,foes:['soldat','soldat','armbruster','hauptmann'],home:a.id,days:0,cool:0})}
  // Volkspatrouillen in ihren Landen
  if(nP<3&&Math.random()<.25){const v=volkAt(S.party.c,S.party.r);const V=VOELKER[v];if(V&&!V.hostile&&!(S.besiegt||{})[v]){const sp=landNear(S.party.c,S.party.r,5,9,(c,r)=>volkAt(c,r)===v);if(sp){const b=V.bands.filter(x=>!x.always)[0]||V.bands[0];const f=b.foes();while(f.length<4)f.push(f[0]);
    S.trav.push({id:travId(),k:'p',c:sp.c,r:sp.r,volk:v,name:'Streife der '+V.name,foes:f.slice(0,4),days:0,cool:0})}}}}
function travPassable(c,r){const t=wtile(c,r);return t&&passable(t)}
function travStep(x,tc,tr){const o=wnb(x.c,x.r).filter(([c,r])=>travPassable(c,r));if(!o.length)return;o.sort((a,b)=>hdist(a[0],a[1],tc,tr)-hdist(b[0],b[1],tc,tr));if(hdist(o[0][0],o[0][1],tc,tr)<hdist(x.c,x.r,tc,tr))[x.c,x.r]=o[0];else[x.c,x.r]=pick(o)}
const BANDIT=b=>!b.volk&&!b.war&&!b.crisis;
function moveTrav(){S.trav=S.trav||[];
  for(const x of S.trav){if(x.halt)continue;if(x.cool>0){x.cool--;continue}
    if(x.k==='m'){const t=townById(x.to);if(!t){x.gone=true;continue}if(Math.random()<.55)travStep(x,t.c,t.r);
      if(x.c===t.c&&x.r===t.r){const dest=S.towns.filter(y=>y!==t&&hdist(y.c,y.r,t.c,t.r)>=6&&hdist(y.c,y.r,S.party.c,S.party.r)<=26);if(dest.length&&Math.random()<.6)x.to=pick(dest).id;else x.gone=true}}
    else{const prey=S.bands.filter(b=>BANDIT(b)||(x.volk&&b.volk&&VOELKER[x.volk].feind===b.volk)).sort((a,b)=>hdist(a.c,a.r,x.c,x.r)-hdist(b.c,b.r,x.c,x.r))[0];
      if(prey&&hdist(prey.c,prey.r,x.c,x.r)<=7){if(Math.random()<.7)travStep(x,prey.c,prey.r)}
      else if(Math.random()<.4){const o=wnb(x.c,x.r).filter(([c,r])=>travPassable(c,r));if(o.length)[x.c,x.r]=pick(o)}}}
  // Banditen lauern Händlern auf
  for(const b of S.bands){if(!BANDIT(b)||b.cool)continue;const m=S.trav.find(x=>x.k==='m'&&!x.halt&&hdist(x.c,x.r,b.c,b.r)<=5);if(m&&hdist(b.c,b.r,S.party.c,S.party.r)>2&&Math.random()<.5)travStep(b,m.c,m.r)}
  // Zusammenstöße
  for(const x of S.trav){if(x.halt||x.gone)continue;
    const b=S.bands.find(b=>(x.k==='m'?BANDIT(b):(BANDIT(b)||(x.volk&&b.volk&&VOELKER[x.volk].feind===b.volk)))&&hdist(b.c,b.r,x.c,x.r)<=1&&!b.inClash);if(!b)continue;
    const near=hdist(x.c,x.r,S.party.c,S.party.r)<=7&&S.roster.length;
    if(near){x.halt=true;b.inClash=true;S.clash=S.clash||[];const A=travParty(x),Bp={name:b.name,short:b.name,col:'#8a3626',foes:b.foes.slice(),bandit:true};
      S.clash.push({id:S.nextId++,c:x.c,r:x.r,a:'T',b:'B',A,B:Bp,trav:x.id,band:b.id,day0:S.day,dur:2});reveal(x.c,x.r,2);
      S.news={title:x.k==='m'?'Überfall auf einen Händlerzug':'Gefecht: '+x.name,text:x.k==='m'?`${b.name} überfallen ganz in der Nähe den ${x.name}. Die Wachen halten noch stand. Eilt ihr zu Hilfe, ist euch der Dank des Händlers sicher. Oder ihr nehmt euch, was übrig bleibt …`:`${x.name} hat ${b.name} gestellt. Das Gefecht ist ganz in der Nähe. Ihr könnt mitkämpfen.`};
      chron(x.k==='m'?`${b.name} überfallen den ${x.name}.`:`${x.name} stellt ${b.name}.`)}
    else travAuto(x,b)}
  S.trav=S.trav.filter(x=>!x.gone);
}
function travAuto(x,b){const win=x.k==='m'?Math.random()<.35:Math.random()<.75;
  if(win){S.bands=S.bands.filter(y=>y!==b);if(x.k==='p')chron(`${x.name} hat ${b.name} zerschlagen.`)}
  else{x.gone=true;chron(x.k==='m'?`Der ${x.name} wurde von ${b.name} ausgeplündert.`:`${x.name} wurde von ${b.name} aufgerieben.`)}}
function travParty(x){if(x.k==='m'){const h=house(x.fac);return{name:x.name,short:'Händler',col:'#c9a14a',foes:x.guards.slice(),merchant:true,fac:x.fac}}
  if(x.volk){const V=VOELKER[x.volk];return{name:x.name,short:V.name,col:V.col,foes:x.foes.slice(),volk:x.volk}}
  const h=house(x.fac);return{name:x.name,short:h?h.name:'Patrouille',col:h?h.col:'#5f7fa0',foes:x.foes.slice(),fac:x.fac}}
// Gefecht mit Händler/Patrouille aufgelöst (Sieg der Kompanie)
function travClashWin(x,c,notes){const tr=(S.trav||[]).find(y=>y.id===x.trav);S.bands=S.bands.filter(b=>b.id!==x.band);
  if(!tr)return;tr.halt=false;
  if(c.clashMode==='x'){if(tr.k==='m'){(tr.goods||[]).forEach(it=>{S.stash.push(it);notes.push('Beute aus dem Händlerzug: '+itemName(it))});S.gold+=tr.gold;notes.push(`Die Kasse des Händlers: +${tr.gold} Gold.`)}
    if(tr.fac)changeRep(tr.fac,-15,notes);if(tr.volk&&S.bund[tr.volk]){delete S.bund[tr.volk];notes.push(`Das Bündnis mit den ${VOELKER[tr.volk].name} ist zerbrochen.`)}
    tr.gone=true;S.trav=S.trav.filter(y=>!y.gone);return}
  if(c.clashMode==='a'){if(tr.k==='m'){tr.friend=S.day;if(tr.fac)changeRep(tr.fac,8,notes);notes.push('Der Händler ist euch dankbar: Bei ihm kauft ihr ab jetzt 25 % günstiger.')}
    else{if(tr.fac)changeRep(tr.fac,6,notes);if(tr.volk)notes.push(`${VOELKER[tr.volk].name}: Dank für die Waffenhilfe.`)}}}
function travClashExpire(x){const tr=(S.trav||[]).find(y=>y.id===x.trav),b=S.bands.find(y=>y.id===x.band);if(b)b.inClash=false;if(tr){tr.halt=false;if(b)travAuto(tr,b)}S.trav=(S.trav||[]).filter(y=>!y.gone)}
const travPrice=(x,it)=>Math.round(itemDef(it).price*(x.friend?.85:1.15)/5)*5;
function travContact(){if(townHere())return null;return(S.trav||[]).find(x=>!x.halt&&x.met!==S.day&&hdist(x.c,x.r,S.party.c,S.party.r)<=1)}
function openTrav(x){return new Promise(res=>{x.met=S.day;const tier=Math.max(1,dangerAt(x.c,x.r));
  const draw=()=>{
    if(x.k==='m'){const goods=(x.goods||[]).map((it,i)=>`<button class="saga-opt" data-buy="${i}" ${S.gold<travPrice(x,it)?'disabled':''}><b>${esc(itemName(it))}</b><small>${travPrice(x,it)} Gold</small></button>`).join('')||'<p class="muted">Ausverkauft.</p>';
      showOverlay(`<div class="saga"><span class="label">Unterwegs · Tag ${S.day}</span><h2>${esc(x.name)}</h2><p class="saga-text">Ein schwer beladener Wagen, zwei Ochsen, drei müde Wachen. Der Händler mustert eure Waffen und lächelt dann geschäftstüchtig.${x.friend?' „Meine Retter! Für euch gilt der Freundespreis.“':''}</p><span class="label">Waren · ihr habt ${S.gold} Gold</span><div class="list saga-opts">${goods}</div>
        <div class="list saga-opts"><button class="saga-opt" id="tv-rob"><b>Den Händlerzug überfallen</b><small>Kampf gegen die Wachen. Beute: Waren und rund ${x.gold} Gold. Ruf bei ${esc(house(x.fac)?house(x.fac).name:'dem Haus')} −15.</small></button><button class="saga-opt" id="tv-go"><b>Weiterziehen</b><small>Gute Reise.</small></button></div></div>`);
      document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buy,it=x.goods[i],p=travPrice(x,it);if(S.gold<p)return;S.gold-=p;S.stash.push(it);x.goods.splice(i,1);chron(`${itemName(it)} beim ${x.name} gekauft.`);save();renderPurse();draw()});
      $('tv-rob').onclick=()=>{closeOverlay();res({title:'Überfall auf den '+x.name,place:'',reward:x.gold,foes:x.guards.slice(),event:true,tier,biome:wtile(x.c,x.r).t,travRob:x.id})}}
    else{const P=travParty(x);
      showOverlay(`<div class="saga"><span class="label">Unterwegs · Tag ${S.day}</span><h2>${esc(x.name)}</h2><p class="saga-text">${x.volk?'Krieger der '+esc(P.short)+' halten euch an und mustern euch lange.':'Gepanzerte Reiter unter dem Banner des Hauses. Der Hauptmann hebt die Hand zum Gruß.'} „Wir jagen Gesindel in dieser Gegend. Habt ihr etwas gesehen?“</p>
        <div class="list saga-opts"><button class="saga-opt" id="tv-ask"><b>Nach Banden fragen</b><small>Sie zeigen euch auf der Karte, wo sich Banden in der Nähe herumtreiben.</small></button><button class="saga-opt" id="tv-atk"><b>Angreifen</b><small>Kampf gegen die ganze ${x.volk?'Streife':'Patrouille'}. ${x.fac?'Ruf bei '+esc(P.short)+' −20.':S.bund[x.volk]?'Das Bündnis zerbricht.':''}</small></button><button class="saga-opt" id="tv-go"><b>Weiterziehen</b><small>Man nickt sich zu.</small></button></div></div>`);
      $('tv-ask').onclick=()=>{let n=0;for(const b of S.bands)if(hdist(b.c,b.r,x.c,x.r)<=12){reveal(b.c,b.r,1);n++}closeOverlay();showOverlay(`<h2>${esc(x.name)}</h2><p>${n?`Sie zeigen euch ${n} Lager${n>1?'':''} von Banden in der Umgebung. Sie sind jetzt auf der Karte zu sehen.`:'„Ruhig hier. Zu ruhig.“ Sie wissen von keiner Bande in der Nähe.'}</p><button class="primary" id="tv-ok">Weiter</button>`);$('tv-ok').onclick=()=>{closeOverlay();res(null)}};
      $('tv-atk').onclick=()=>{closeOverlay();res({title:x.name,place:'',reward:R(200,320)+tier*60,foes:x.foes.slice(),event:true,tier,biome:wtile(x.c,x.r).t,travAtk:x.id})}}
    $('tv-go').onclick=()=>{closeOverlay();res(null)}};
  draw()})}
function travBattleWin(c,notes){const id=c.travRob||c.travAtk,x=(S.trav||[]).find(y=>y.id===id);if(!x)return;
  if(c.travRob){(x.goods||[]).forEach(it=>{S.stash.push(it);notes.push('Beute aus dem Händlerzug: '+itemName(it))});if(x.fac)changeRep(x.fac,-15,notes);chron(`Die Kompanie hat den ${x.name} überfallen.`)}
  else{if(x.fac)changeRep(x.fac,-20,notes);if(x.volk&&S.bund[x.volk]){delete S.bund[x.volk];notes.push(`Das Bündnis mit den ${VOELKER[x.volk].name} ist zerbrochen.`)}chron(`Die Kompanie hat die ${x.name} niedergemacht.`)}
  S.trav=S.trav.filter(y=>y!==x)}
function drawTrav(ctx,now,HS,seen){for(const x of S.trav||[]){if(!seen(x.c,x.r))continue;const[px,py]=wcenter(x.c,x.r);
  if(x.k==='m'){const s=HS*.5,col=house(x.fac)?house(x.fac).col:'#c9a14a';
    ctx.fillStyle='rgba(220,180,90,.28)';ctx.strokeStyle='#c9a14a';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(px,py+HS*.45,HS*.6,HS*.22,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#6b4a2a';ctx.strokeStyle=INK;ctx.lineWidth=1.2;ctx.fillRect(px-s*.9,py-s*.35,s*1.8,s*.75);ctx.strokeRect(px-s*.9,py-s*.35,s*1.8,s*.75);
    ctx.fillStyle='#d8c9a0';ctx.beginPath();ctx.moveTo(px-s*.85,py-s*.35);ctx.quadraticCurveTo(px,py-s*1.25,px+s*.85,py-s*.35);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#2a1c10';for(const d of[-.55,.55]){ctx.beginPath();ctx.arc(px+s*d,py+s*.48,s*.24,0,7);ctx.fill()}
    ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(px+s*.85,py-s*.35);ctx.lineTo(px+s*.85,py-s*1.4);ctx.stroke();ctx.fillStyle=col;ctx.fillRect(px+s*.85,py-s*1.4,s*.6,s*.38);
    if(x.halt){ctx.fillStyle=`rgba(200,40,20,${.3+.2*Math.sin(now/200)})`;ctx.beginPath();ctx.arc(px,py,HS*.9,0,7);ctx.fill()}}
  else{const P=travParty(x),f=FOES[x.foes[0]];const fw=HS*1.6,img=figBmp({side:'p',race:f.race,weapon:f.weapons[0],armor:f.armors[0]},true,fw);
    ctx.fillStyle='rgba(90,140,200,.25)';ctx.strokeStyle=P.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(px,py+HS*.45,HS*.58,HS*.22,0,0,7);ctx.fill();ctx.stroke();
    if(img)ctx.drawImage(img,px-fw/2,py+HS*.47-fw*.955,fw,fw);
    ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px-HS*.55,py+HS*.3);ctx.lineTo(px-HS*.55,py-HS*.9);ctx.stroke();ctx.fillStyle=P.col;ctx.beginPath();ctx.moveTo(px-HS*.55,py-HS*.9);ctx.lineTo(px-HS*.05,py-HS*.75);ctx.lineTo(px-HS*.55,py-HS*.55);ctx.closePath();ctx.fill();ctx.stroke()}}}

/* ================= v53: Erzfeinde (Nemesis-System) =================
   Gegner merken sich Begegnungen mit der Kompanie, steigen auf und kehren zurück.
   Auch Trupps auf der Weltkarte wachsen durch eigene Taten (Händler, Patrouillen, andere Banden). */
const NEM_RANK=['Überlebender','Rottenführer','Hauptmann','Schlächter','Kriegsherr','Geißel des Landes'];
const NEM_RANK_B=['Streuner','Leittier','Alphatier','Bestie','Schrecken','Legende der Wildnis'];
const NEM_XP=[0,3,7,12,18,26];
const NEM_MAXMET=10,NEM_MAXWORLD=6;
const NEM_STORY=new Set(['corvinleutnant','ilsa','grauwolf','corvin','koenig','bandenfuerst','rudelfuehrer','feldherr']);
const NEM_NAMES={
  mensch:['Gerolf','Brun','Eckhart','Volkmar','Ruprecht','Gisbert','Hartmut','Lothar','Ortwin','Reinold','Sieghard','Udo','Walram','Wigand','Adalbrecht','Kuno','Benno','Arnulf','Gesa','Wiltrud','Odila','Thankmar','Egino','Rambert'],
  nord:['Hrolf','Sverre','Ketil','Asgeir','Bjarki','Thorgrim','Ulfar','Grima','Solvi','Haki'],
  elf:['Aelthir','Ithriel','Saelon','Caeleth','Mirvan','Lithien','Vaelis','Nimeth'],
  zwerg:['Grumbold','Haldrek','Borrik','Kazrum','Dolgar','Bruni','Ostrik','Hargrin'],
  ork:['Krummzahn','Murgash','Uzbrak','Grakk','Bolgrum','Shagrot','Ruzgar','Drogg','Mokra'],
  goblin:['Snikk','Gribbel','Zikka','Nagwitz','Klappmaul','Fitz'],
  echse:['Ssarkh','Ixtal','Tzess','Kassarr','Vhessa','Sslith'],
  pardel:['Rasha','Tavik','Imara','Kesh','Sahir','Nalu'],
  drache:['Vhorax','Ignara','Skarveth','Tyrrak','Azhul','Kaldra'],
  untot:['Ewald','Malin','Siegbert','Irmela','Hagen','Odo'],
  tier:['Graumaul','Narbenfang','Blutlefze','Aschpelz','Schattenläufer','Eisenzahn','Rotauge','Krummbein']};
const NEM_TITLES={
  flucht:['der Hasenfuß','Flinkbein','der Entwischte','Krähenfuß','der Ungreifbare'],
  wunde:['Narbengesicht','der Zähe','Halbtot','der Unverwüstliche','Flickhaut'],
  sieg:['Söldnerfluch','Kompaniebrecher','der Hochmütige','Eisenkiefer','der Ungeschlagene'],
  moerder:['der Schlächter','der Blutige','Witwenmacher','Söldnertod','Knochenbrecher'],
  rache:['der Letzte','der Rächer','der Unversöhnliche','Grollherz'],
  haendler:['Händlerschreck','Goldzahn','der Wegelagerer','Säckelschneider','Straßenkönig'],
  patrouille:['Wappenbrecher','Patrouillenfresser','der Ritterschreck','Helmspalter'],
  banden:['Bandenbrecher','Rottenfresser','der Eroberer','Schädelsammler','der Unterwerfer'],
  aufstieg:['der Gefürchtete','Eisenfaust','der Unbezwungene'],
  tier:['der Alte','Einohr','Weißschnauze','Narbenfell','der Menschenfresser']};
const NEM_Q={
  groll:['„{m}! Jede Nacht habe ich dein Gesicht gesehen.“','„Weißt du noch, was ihr mir angetan habt? Ich schon.“','„Heute zahle ich alles zurück. Mit Zinsen.“','„Ihr habt meine Leute in den Dreck geschickt. Jetzt seid ihr dran.“','„Ich habe euer Wappen auf meinen Schild gemalt, damit ich nie vergesse.“'],
  furcht:['„Ihr … schon wieder. Diesmal laufe ich nicht.“','„Bleib mir vom Leib, {m}! Ich warne dich!“','„Ich hätte nach Süden gehen sollen. Ganz weit nach Süden.“','„Diesmal habe ich mehr Leute. Diesmal …“'],
  ehrgeiz:['„Euer Kopf bringt mir einen Namen im ganzen Land.“','„Man singt schon Lieder über mich. Heute kommt eine Strophe dazu.“','„Ich wollte immer gegen die Besten antreten. Ihr müsst reichen.“'],
  verachtung:['„Ihr schon wieder? Ich dachte, ihr hättet genug.“','„Letztes Mal seid ihr gerannt. Lauft ruhig wieder.“','„{m}, du lebst noch? Das ändere ich heute.“'],
  rueckkehr:['„Ihr habt mich liegen lassen. Ein Fehler.“','„Der Tod wollte mich nicht. Ich bin zurück.“','„Seht ihr diese Narbe? Die ist von euch.“'],
  welt:['„Söldner? Ich habe Händler, Ritter und Banden gefressen. Ihr seid nur der nächste Gang.“','„Ah, die berühmte Kompanie. Mal sehen, ob ihr hält, was man erzählt.“','„Auf dieser Straße gehört alles mir. Ihr zahlt Wegzoll, und zwar mit Blut.“'],
  flieht:['„Das ist nicht vorbei!“','„Wir sehen uns wieder, {m}!“','„Ich komme zurück. Mit mehr Leuten.“','„Merkt euch mein Gesicht!“'],
  stirbt:['„Ihr … hattet nur … Glück …“','„Endlich … Ruhe …“','„Meine Leute … werden mich rächen …“','„Gut gekämpft … Söldner.“'],
  tier:['Ein tiefes Knurren. Das Tier erkennt euch wieder.','Die Bestie fletscht die Zähne. Sie hat eure Witterung nie vergessen.','Das vernarbte Tier umkreist euch. Es erinnert sich.'],
  tierflucht:['Das Tier humpelt mit einem letzten Knurren ins Unterholz.','Die Bestie verschwindet heulend zwischen den Bäumen.']};
const NEM_STR={zaeh:{n:'Zäh',d:'+20 % Leben'},eisern:{n:'Eisenhaut',d:'+25 Rüstung'},klinge:{n:'Waffenmeister',d:'+8 Nahkampf'},auge:{n:'Falkenauge',d:'+8 Fernkampf'},wachsam:{n:'Wachsam',d:'+6 Abwehr'},flink:{n:'Flink',d:'+12 Initiative'},furchtlos:{n:'Furchtlos',d:'verliert keine Moral und flieht nie'},rache:{n:'Rachsüchtig',d:'+20 % Schaden gegen den eigenen Rivalen'},blutdurst:{n:'Blutdurst',d:'heilt sich um ein Viertel des verursachten Schadens'},anfuehrer:{n:'Anführer',d:'+1 Gefolge, Gefolge +10 Moral'},unermuedlich:{n:'Unermüdlich',d:'+1 Aktionspunkt'}};
const NEM_WEAK={angst:{n:'Fürchtet {f}',d:'−25 Moral, wenn {f} mitkämpft'},hinkt:{n:'Hinkt',d:'−15 Initiative'},einaeugig:{n:'Einäugig',d:'−10 Fernkampf, −5 Nahkampf'},hochmut:{n:'Hochmütig',d:'−8 Abwehr'},zittrig:{n:'Zittriger Arm',d:'−8 Nahkampf'},feige:{n:'Feigling',d:'−20 Moral, flieht früh'}};
const NEM_SCARS=[['Eine Narbe quer übers Gesicht',null],['Ein ausgestochenes Auge','einaeugig'],['Ein zerschmettertes Knie','hinkt'],['Eine verkrüppelte Schwerthand','zittrig'],['Ein abgerissenes Ohr',null],['Brandnarben am ganzen Arm',null],['Eine eiserne Platte im Schädel','eisern'],['Ein schief zusammengewachsener Kiefer',null]];
const NEM_MOOD={groll:['Groll','#e0622f'],furcht:['Furcht','#9fb3c8'],ehrgeiz:['Ehrgeiz','#e3b866'],verachtung:['Verachtung','#c08ae0']};
const NEM_ORIGIN={
  bande:['war einst Knecht auf einem Hof bei {ort}, bis der Vogt die letzte Ernte nahm.','wuchs in den Gassen von {ort} auf und lernte früh, dass nur zählt, wer zuerst zuschlägt.','diente drei Jahre im Heer eines Adelshauses und lief davon, als der Sold ausblieb.','war Fuhrmann, bis Räuber den Wagen nahmen. Seitdem steht diese Gestalt auf der anderen Seite der Straße.'],
  heer:['trägt noch die Farben eines Hauses, aber gehorcht längst keinem Befehl mehr.','war Wachsoldat in {ort} und verkaufte die Stadttore an den Meistbietenden.'],
  schwarz:['kämpfte für jede Seite, die zahlte, und verriet jede, die nicht mehr zahlen konnte.','stammt aus einer Söldnerkompanie, die bei {ort} bis auf den letzten Mann aufgerieben wurde.'],
  ritter:['war Ritter mit Land und Namen, bis ein Urteil in {ort} beides nahm.','hat den Ritterschlag nie verdient, nur gestohlen.'],
  ork:['wurde in der Aschensteppe als drittes Kind eines Häuptlings geboren, der keinen weiteren Erben brauchte.','erschlug den eigenen Lehrmeister im Zweikampf und nahm sich dessen Kriegsbanner.'],
  nord:['wurde aus dem eigenen Klan verbannt, nach einem Streit, über den niemand spricht.','überlebte einen Winter allein im Eis der Frostmark und kam verändert zurück.'],
  elf:['verließ den Silberhain, nachdem Menschen den heiligen Hain niederbrannten.','gilt im eigenen Volk als Verräter und hat nichts mehr zu verlieren.'],
  zwerg:['wurde aus den Eisengraten verstoßen, als eine Mine einstürzte und eine Schuld gesucht wurde.','zählt jede Kränkung in einem Buch aus Leder. Es ist sehr dick.'],
  goblin:['ist klein, gemein und hat mehr Messer als Finger.','stahl einem Kriegshaufen das Banner und wurde dafür zum Anführer.'],
  echse:['kam aus den tiefsten Nebelsümpfen, wo nicht einmal die eigenen Leute hingehen.','opfert jedem Sieg eine Schuppe. Es sind nicht mehr viele übrig.'],
  pardel:['jagte einst Antilopen in der Goldsavanne, heute jagt diese Klinge Menschen.','wurde als Kind verkauft und hat sich freigekämpft. Seitdem zählt nur Freiheit und Beute.'],
  drache:['trägt Drachenblut in den Adern und hält alle anderen Völker für Asche.','wurde aus den Glutbergen verbannt, weil der Ehrgeiz größer war als der Respekt.'],
  untot:['war im Leben ein Vogt aus {ort}. Der Tod hat die Gier nicht vertrieben.','fand keine Ruhe im Grab, weil eine Rechnung noch offen ist.'],
  tier:['ist größer als jedes andere Tier dieser Gegend und trägt die Narben vieler Jäger.','führt das Rudel seit drei Wintern. Die Bauern bei {ort} lassen nachts das Feuer brennen.']};
const NEM_DEEDTXT={flucht:'Seit der Flucht vor eurer Kompanie lässt die Schande keinen Schlaf zu.',wunde:'Eure Klingen haben Spuren hinterlassen. Jede Narbe ist ein Grund zurückzukommen.',sieg:'Einmal hat es gegen euch gereicht. Das hat den Ehrgeiz geweckt.',moerder:'Es klebt das Blut eurer Leute an diesen Händen, und das ist kein Grund zur Reue.',rache:'Beim letzten Kampf fielen fast alle Gefährten. Übrig ist nur der Wunsch nach Rache.',haendler:'Angefangen hat es mit kleinen Überfällen auf Händlerkarren. Mit jedem Zug wurde die Bande dreister.',patrouille:'Wo Patrouillen der Adelshäuser auftauchen, bleiben nur zerbrochene Wappen zurück.',banden:'Andere Banden werden nicht verjagt, sondern zerschlagen oder unterworfen.',aufstieg:'Der Name verbreitet sich, und mit ihm wächst die Gefolgschaft.'};

const ensureNem=()=>{if(!S.nem)S.nem={list:[]};return S.nem};
const nemById=id=>id==null||!S.nem?null:S.nem.list.find(n=>n.id===id)||null;
const nemAlive=()=>ensureNem().list.filter(n=>n.alive);
const nemFree=()=>nemAlive().filter(n=>!n.captive);
const nemFull=n=>n.name+(n.title?' '+n.title:'');
const nemRankN=n=>(n.beast?NEM_RANK_B:NEM_RANK)[n.rank]||NEM_RANK[0];
const nemGen=s=>/[sxzß]$/.test(s)?s+'’':s+'s';
const nemMercName=id=>{const m=id==null?null:S.roster.find(x=>x.id===id);return m?m.name:null};
const nemFill=(s,n)=>s.replace(/\{m\}/g,(n&&nemMercName(n.rival)||'Söldner').split(' ')[0]);
const nemBeastK=k=>!!FOES[k]&&FOES[k].weapons.some(w=>w==='biss'||w==='reissen');
const nemGrp=k=>nemBeastK(k)?'tier':(foeGrp({foe:k})||'bande');
const nemFig=n=>({side:'e',foe:n.foe,look:nemFull(n),weapon:n.weapon,armor:n.armor,race:FOES[n.foe]&&FOES[n.foe].race});
function nemMem(n,t){(n.mem=n.mem||[]).push({d:S.day,t});if(n.mem.length>40)n.mem.splice(0,n.mem.length-40)}
function nemWeakN(n,k){const f=(nemMercName(n.fear)||'einen Söldner').split(' ')[0];return NEM_WEAK[k].n.replace('{f}',f)}
function nemWeakD(n,k){const f=(nemMercName(n.fear)||'dieser Söldner').split(' ')[0];return NEM_WEAK[k].d.replace('{f}',f)}
function nemQuote(n){if(n.beast)return pick(NEM_Q.tier);if(n.back){n.back=0;return pick(NEM_Q.rueckkehr)}if(!n.met&&n.origin==='welt')return pick(NEM_Q.welt);return nemFill(pick(NEM_Q[n.mood]||NEM_Q.groll),n)}
function nemFollowers(foe){const g=nemGrp(foe);const l=Object.keys(FOES).filter(k=>k!==foe&&!FOES[k].boss&&!NEM_STORY.has(k)&&nemGrp(k)===g);return l.length?l:[foe]}
function nemPlace(){const t=(S.towns||[]).filter(x=>x.name);return t.length?pick(t).name:pick(PLACES)}
function nemStory(n,kind){const g=n.beast?'tier':nemGrp(n.foe);const o=pick(NEM_ORIGIN[g]||NEM_ORIGIN[n.race]||NEM_ORIGIN.bande).replace('{ort}',nemPlace());
  return `${n.name} ${o} ${NEM_DEEDTXT[kind]||NEM_DEEDTXT.aufstieg}`}
function nemScar(n){const free=NEM_SCARS.filter(s=>!n.scars.includes(s[0]));if(!free.length)return null;const s=pick(free);n.scars.push(s[0]);
  if(s[1]){const L=NEM_STR[s[1]]?n.str:n.weak;if(!L.includes(s[1]))L.push(s[1])}return s[0]}
function nemCreate(o){const N=ensureNem(),f=FOES[o.foe],beast=nemBeastK(o.foe),race=beast?'tier':(f.race||'mensch');
  const used=new Set(N.list.map(n=>n.name));let pool=(NEM_NAMES[race]||NEM_NAMES.mensch).filter(x=>!used.has(x));if(!pool.length)pool=NEM_NAMES[race]||NEM_NAMES.mensch;
  const n={id:S.nextId++,name:pick(pool),title:pick(NEM_TITLES[beast?'tier':o.kind]||NEM_TITLES.aufstieg),foe:o.foe,weapon:WEAPONS[o.weapon]?o.weapon:pick(f.weapons),armor:ARMORS[o.armor]?o.armor:pick(f.armors),beast,race,
    rank:0,xp:0,mood:o.mood||'groll',str:[],weak:[],scars:[],rival:o.rival==null?null:o.rival,fear:null,mem:[],met:0,wins:0,flights:0,cheat:0,kills:[],alive:true,band:null,origin:o.origin||'kompanie',known:0,heard:0,bounty:60,born:S.day,seen:S.day,deeds:{}};
  n.story=nemStory(n,o.kind);
  const so=Object.keys(NEM_STR).filter(k=>!(beast&&(k==='auge'||k==='anfuehrer')));n.str.push(pick(so));
  if(Math.random()<.6)n.weak.push(pick(['hinkt','einaeugig','hochmut','zittrig','feige']));
  N.list.push(n);return n}
function nemGain(n,x,notes,why){if(!n||!n.alive)return;n.xp+=x;let up=0;
  while(n.rank<5&&n.xp>=NEM_XP[n.rank+1]){n.rank++;up=1;n.bounty+=60;
    const opts=Object.keys(NEM_STR).filter(k=>!n.str.includes(k)&&!(n.beast&&(k==='auge'||k==='anfuehrer')));if(opts.length)n.str.push(pick(opts));
    if(n.rank>=2&&n.weak.length&&Math.random()<.3){const k=n.weak.find(k=>k!=='angst');if(k){n.weak=n.weak.filter(x=>x!==k);nemMem(n,`Hat die Schwäche „${NEM_WEAK[k].n}“ überwunden.`)}}
    if(n.mood==='furcht'&&Math.random()<.5){n.mood='groll';nemMem(n,'Hat die Furcht abgelegt. Übrig ist nur Groll.')}
    nemMem(n,`Aufgestiegen: ${nemRankN(n)}${why?' ('+why+')':''}.`);
    const b=n.band!=null&&S.bands.find(y=>y.id===n.band);if(b)nemBandGrow(b,n)}
  if(up){const t=`${nemFull(n)} ist jetzt ${nemRankN(n)}.`;if(notes)notes.push(t);if(n.met||n.heard)chron(t);
    if(n.rank>=3&&!S.news&&!B){n.heard=1;S.news={title:'Ein Name macht die Runde',text:`Überall hört man von ${nemFull(n)}. ${n.story} Inzwischen ist aus diesem Namen ein ${nemRankN(n)} geworden. Das Kopfgeld liegt bei ${n.bounty} Gold.`}}}}
function nemBandGrow(b,n){if(b.foes.length<6)b.foes.push(pick(nemFollowers(n.foe)));
  const i=b.foes.findIndex((k,j)=>j>0&&FOE_UP[k]);if(i>0&&Math.random()<.6)b.foes[i]=FOE_UP[b.foes[i]];
  if(n.rank%2===0)b.tier=Math.min(6,(b.tier||0)+1);b.loot=Math.round((b.loot||100)*1.2)}

/* --- Trupps auf der Weltkarte --- */
function bandFac(b){if(b.crisis)return'krise';if(b.volk)return'v:'+b.volk;return nemGrp(b.foes[0])==='tier'?'tier':'g:'+nemGrp(b.foes[0])}
function bandHostile(a,b){const fa=bandFac(a),fb=bandFac(b);return fa!==fb&&fa!=='krise'&&fb!=='krise'&&!a.inClash&&!b.inClash}
function bandPow(b){const n=nemById(b.nem);return b.foes.reduce((s,k)=>s+((FOES[k]&&FOES[k].xp)||20),0)*(1+.15*(n&&n.alive?n.rank:0))*(1+.1*(b.tier||0))}
function nemCrown(b,kind){if(nemAlive().filter(n=>n.origin==='welt'&&!n.met).length>=NEM_MAXWORLD)return null;
  const lead=[...b.foes].filter(k=>FOES[k]&&!NEM_STORY.has(k)).sort((x,y)=>(FOES[y].xp||0)-(FOES[x].xp||0))[0];if(!lead)return null;
  const n=nemCreate({foe:lead,kind,mood:pick(['ehrgeiz','ehrgeiz','verachtung','groll']),origin:'welt'});
  b.foes.splice(b.foes.indexOf(lead),1);b.foes.unshift(lead);b.nem=n.id;n.band=b.id;b.baseName=b.baseName||b.name;b.name=`${nemGen(n.name)} ${b.baseName}`;
  nemMem(n,`Übernahm die Führung von ${b.baseName}.`);
  if(hdist(b.c,b.r,S.party.c,S.party.r)<=14){n.heard=1;chron(`Man erzählt sich von ${nemFull(n)}, die neue Führung von ${b.baseName}.`)}
  return n}
function bandDeed(b,kind,pts,text){if(!b||!S.bands.includes(b))return;let n=nemById(b.nem);
  if(!n||!n.alive){b.glory=(b.glory||0)+pts;if(b.glory<3)return;n=nemCrown(b,kind);if(!n)return;pts=b.glory;b.glory=0}
  n.deeds[kind]=(n.deeds[kind]||0)+1;n.bounty+=({haendler:40,patrouille:60,banden:50}[kind]||30);nemMem(n,text);nemGain(n,pts,null,null)}
function nemBandLost(b,by){const n=nemById(b.nem);if(!n||!n.alive)return;n.band=null;
  if(Math.random()<.5){n.alive=false;n.died=S.day;n.fate=`Gefallen gegen ${by}`;nemMem(n,n.fate+'.');if(n.met||n.heard)chron(`${nemFull(n)} fiel im Kampf gegen ${by}.`)}
  else{nemMem(n,`Entkam knapp, als ${by} die eigene Bande zerschlug.`);n.mood=n.mood==='furcht'?'furcht':'groll'}}
function bandFight(a,z){const pa=bandPow(a),pz=bandPow(z),aw=Math.random()<pa/(pa+pz),Wn=aw?a:z,L=aw?z:a;
  S.bands=S.bands.filter(b=>b!==L);const ln=nemById(L.nem),lr=ln&&ln.alive?ln.rank:0;nemBandLost(L,Wn.name);
  if(Wn.foes.length>2&&Math.random()<.4)Wn.foes.pop();Wn.loot=Math.round((Wn.loot||0)+(L.loot||0)*.5);
  bandDeed(Wn,'banden',2+lr,`Zerschlug ${L.name}.`);
  if(hdist(Wn.c,Wn.r,S.party.c,S.party.r)<=12)chron(`${Wn.name} haben ${L.name} zerschlagen.`)}
function nemStep(b,tc,tr){const o=wnb(b.c,b.r).filter(([c,r])=>passable(S.world[r][c])&&!S.towns.some(t=>t.c===c&&t.r===r));if(!o.length)return;o.sort((x,y)=>hdist(x[0],x[1],tc,tr)-hdist(y[0],y[1],tc,tr));if(hdist(o[0][0],o[0][1],tc,tr)<hdist(b.c,b.r,tc,tr))[b.c,b.r]=o[0]}
function nemBands(){const bs=S.bands.filter(b=>!b.crisis&&!b.inClash);
  for(const b of bs){if(!b.hunt||b.cool)continue;const d=hdist(b.c,b.r,S.party.c,S.party.r);if(d>1&&d<=18&&S.roster.length&&!townHere()&&Math.random()<.5)nemStep(b,S.party.c,S.party.r)}
  for(const b of bs){if(b.cool)continue;const n=nemById(b.nem);if(!(n&&n.alive)&&!(b.glory>=1))continue;if(Math.random()>.35)continue;
    const prey=bs.filter(o=>o!==b&&bandHostile(b,o)&&hdist(o.c,o.r,b.c,b.r)<=5&&bandPow(o)<bandPow(b)*1.1).sort((x,y)=>hdist(x.c,x.r,b.c,b.r)-hdist(y.c,y.r,b.c,b.r))[0];if(prey)nemStep(b,prey.c,prey.r)}
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],z=bs[j];if(!S.bands.includes(a)||!S.bands.includes(z))continue;
    if(hdist(a.c,a.r,z.c,z.r)<=1&&bandHostile(a,z)&&Math.random()<.5)bandFight(a,z)}}
function nemSpawnBand(n,force){const p=S.party;const hunt=force||(n.met>0&&(n.mood==='groll'||n.mood==='verachtung'||(n.mood==='ehrgeiz'&&Math.random()<.5)));
  const spot=landNear(p.c,p.r,force?6:hunt?8:10,force?11:hunt?14:20,(c,r)=>!S.towns.some(t=>hdist(t.c,t.r,c,r)<3));if(!spot)return null;
  const foes=[n.foe],fl=nemFollowers(n.foe),k=2+Math.floor(n.rank/2)+(n.str.includes('anfuehrer')?1:0);for(let i=0;i<k&&foes.length<6;i++)foes.push(pick(fl));
  const tier=Math.max(dangerAt(spot.c,spot.r),Math.min(6,1+Math.floor(n.rank*.8)));const base=n.beast?'Rudel':hunt?'Jagdtrupp':'Gefolge';
  const b={id:S.nextId++,name:`${nemGen(n.name)} ${base}`,baseName:base,c:spot.c,r:spot.r,foes,tier,loot:Math.round((80+n.rank*60)*(1+tier*.3)),cool:0,crisis:false,volk:null,nem:n.id,hunt};
  S.bands.push(b);n.band=b.id;nemMem(n,hunt?'Sammelte Leute und nahm die Fährte der Kompanie auf.':'Sammelte neue Leute.');
  if(hunt&&n.met>0&&!force){chron(`${nemFull(n)} ist wieder unterwegs und jagt die Kompanie.`);if(!S.news)S.news={title:'Ein alter Feind',text:`Ein Bauer berichtet von Bewaffneten, die nach eurer Kompanie fragen. Angeführt werden sie von ${nemFull(n)}. ${n.beast?pick(NEM_Q.tier):'Die Botschaft an euch: '+nemFill(pick(NEM_Q[n.mood]||NEM_Q.groll),n)}`}}
  return b}
function nemDay(){const N=ensureNem();
  for(const b of S.bands){if(b.nem==null)continue;const n=nemById(b.nem);if(!n||!n.alive){b.nem=null;b.hunt=false;if(b.baseName&&b.baseName!=='Jagdtrupp'&&b.baseName!=='Gefolge'&&b.baseName!=='Rudel')b.name=b.baseName}}
  nemPact();
  for(const p of S.pois||[]){if(p.nemHold==null)continue;const hn=nemById(p.nemHold);if(!hn||!hn.alive||hn.captive){p.nemHold=null;if(hn)hn.hold=null}}
  for(const n of N.list){if(!n.alive)continue;
    if(n.rival!=null&&!S.roster.some(m=>m.id===n.rival))n.rival=null;
    if(n.fear!=null&&!S.roster.some(m=>m.id===n.fear)){n.fear=null;n.weak=n.weak.filter(k=>k!=='angst')}
    if(n.band!=null&&!S.bands.some(b=>b.id===n.band))n.band=null;
    if((S.day-n.born)%6===5)nemGain(n,1,null,'sammelt Gefolgschaft');
    if(n.quest&&S.day-n.quest.d>25){chron(`Das Kopfgeld auf ${nemFull(n)} ist verfallen.`);n.quest=null}
    nemDay54(n);if(!n.alive||n.captive||n.hold!=null)continue;
    if(n.band==null&&S.day-(n.seen||0)>=2&&S.bands.filter(b=>b.nem!=null).length<3&&Math.random()<(n.mood==='furcht'?.15:.3))nemSpawnBand(n)}}

/* --- Erzfeinde im Kampf --- */
let NEM_PEND=[],B_ALLYMSG='';
function nemUnit(n,base){const u=base(n.foe),R_=n.rank,s=k=>n.str.includes(k),w=k=>n.weak.includes(k);
  u.nem=n.id;u.vet=true;u.name=nemFull(n);u.short=n.name[0];
  if(WEAPONS[n.weapon])u.weapon=n.weapon;if(ARMORS[n.armor])u.armorKey=n.armor;
  const a=ARMORS[u.armorKey];u.armor=u.armorMax=Math.round((a?a.val:0)+R_*8+(s('eisern')?25:0));
  u.hp=u.hpMax=Math.round(u.hpMax*(1.1+.12*R_)*(s('zaeh')?1.2:1));
  u.ms+=4*R_+2;u.rs+=4*R_+2;u.md+=2*R_;u.rd+=2*R_;u.init+=3*R_;
  if(s('klinge'))u.ms+=8;if(s('auge'))u.rs+=8;if(s('wachsam')){u.md+=6;u.rd+=6}if(s('flink'))u.init+=12;if(s('unermuedlich')){u.apMax+=1;u.ap+=1}
  if(w('hinkt'))u.init-=15;if(w('einaeugig')){u.rs-=10;u.ms-=5}if(w('hochmut')){u.md-=8;u.rd-=8}if(w('zittrig'))u.ms-=8;
  u.morale=clamp((u.morale||55)+({groll:10,furcht:-15,ehrgeiz:5,verachtung:10}[n.mood]||0)+R_*4+(w('feige')?-20:0),20,100);if(s('furchtlos'))u.morale=100;
  u.xp=Math.round((u.xp||20)*(1.6+R_*.4));u.nemRival=n.rival;u.nemFx={rache:s('rache'),blut:s('blutdurst'),furchtlos:s('furchtlos')};return u}
function nemChips(n,all){const st=n.str.map(k=>`<span class="chip nem-s" title="${esc(NEM_STR[k].d)}">${esc(NEM_STR[k].n)}</span>`).join('');
  const wk=n.weak.length?(n.known||all||!n.alive?n.weak.map(k=>`<span class="chip nem-w" title="${esc(nemWeakD(n,k))}">${esc(nemWeakN(n,k))}</span>`).join(''):`<span class="chip nem-w">${n.weak.length} unbekannte Schwäche${n.weak.length>1?'n':''}</span>`):'';
  return `<div class="injs">${st}${wk}</div>`}
function nemBattleStart(){if(!B||!B.units)return;const us=B.units.filter(u=>u.nem!=null&&!u.dead);if(!us.length)return;const intro=[];
  for(const u of us){const n=nemById(u.nem);if(!n)continue;n.heard=1;
    if(n.fear!=null&&n.weak.includes('angst')&&B.units.some(x=>x.side==='p'&&x.ref&&x.ref.id===n.fear)){u.morale=Math.max(5,u.morale-25);addLog(`${u.name} erkennt ${nemMercName(n.fear)} und wird blass.`,'sys')}
    if(n.str.includes('anfuehrer'))B.units.filter(x=>x.side===u.side&&x!==u).forEach(x=>x.morale=Math.min(100,(x.morale||50)+10));
    const rv=n.rival!=null&&B.units.find(x=>x.side==='p'&&x.ref&&x.ref.id===n.rival);if(rv)rv.morale=Math.min(100,rv.morale+8);
    const q=nemQuote(n);addLog(`${u.name}: ${q}`,'sys');intro.push([n,q])}
  const c=B.contract||{};
  if(c.noSetup){setTimeout(()=>{if(B)us.forEach(u=>float(u,'Erzfeind!','#e0622f',1.1,1))},400);return}
  showOverlay(`<span class="label">${intro.some(([n])=>n.met)?'Ein alter Bekannter':'Ein Name, den man kennt'}</span>${intro.map(([n,q])=>{const last=(n.mem||[]).slice(-1)[0];return `<div class="nem-intro">${nemFace(n,1)}<div><h2>${esc(nemFull(n))}</h2><p class="sub">${esc(nemRankN(n))} · ${esc(FOES[n.foe].name)}${n.rival!=null&&nemMercName(n.rival)?' · Rivale: '+esc(nemMercName(n.rival)):''}</p><blockquote>${esc(q)}</blockquote></div></div>${last?`<p class="muted" style="font-size:.85rem">Zuletzt: ${esc(last.t)}</p>`:''}${nemChips(n)}`}).join('<hr class="nem-hr">')}<div style="margin-top:.8rem"><button class="primary" id="nem-go">Zum Kampf</button></div>`);
  const g=$('nem-go');if(g){g.onclick=closeOverlay;g.focus()}}
function nemAfter(outcome){const c=B.contract||{},lines=[];ensureNem();
  const P=B.units.filter(u=>u.side==='p'&&u.ref),died=u=>u.dead&&(!u.downed||outcome==='loss');
  const foes=B.units.filter(u=>u.side==='e'),where=c.place?` bei ${c.place}`:(c.title?` (${c.title})`:'');
  const alivePs=id=>S.roster.some(m=>m.id===id)&&!P.some(x=>x.ref.id===id&&died(x));
  const topHurt=u=>{let best=null,bv=0;for(const[id,v]of Object.entries(u.hurtBy||{}))if(v>bv&&alivePs(+id)){bv=v;best=+id}return best};
  const realKills=u=>(u.slain||[]).filter(s=>{const p=P.find(x=>x.ref.id===s.id);return p&&died(p)});
  for(const u of foes.filter(u=>u.nem!=null)){const n=nemById(u.nem);if(!n||!n.alive)continue;n.met++;n.seen=S.day;if(n.met>=2)n.known=1;if(c.bandId&&n.band===c.bandId&&outcome==='win')n.band=null;
    for(const s of(u.slain||[])){if(realKills(u).includes(s)){n.kills.push(s.name);nemMem(n,`Erschlug ${s.name}${where}.`);nemGain(n,3,lines);lines.push(`${u.name} hat ${s.name} erschlagen. Die Kompanie wird das nicht vergessen.`)}else{nemMem(n,`Streckte ${s.name} nieder${where}.`);nemGain(n,1,lines)}}
    if(u.dead&&!u.fled){const killer=u.killedBy!=null?S.roster.find(m=>m.id===u.killedBy):null;
      const ch=n.beast?(n.cheat<1?.15:0):(n.rank>=1&&n.cheat<2?.25:0);
      if(Math.random()<ch){n.cheat++;n.back=1;n.band=null;const sc=nemScar(n);n.mood='groll';if(killer)n.rival=killer.id;
        nemMem(n,`Wurde${killer?' von '+killer.name:''}${where} niedergestreckt und für tot gehalten. Überlebte.${sc?' '+sc+' bleibt als Erinnerung.':''}`);
        lines.push(`${u.name} fällt. Doch als ihr später die Toten zählt, fehlt der Leichnam von ${n.name} …`)}
      else if(!n.beast&&Math.random()<.45){n.captive={d:S.day};n.band=null;nemHoldFree(n);nemMem(n,`Wurde${killer?' von '+killer.name:''}${where} überwältigt und gefangen genommen.`);lines.push(`${n.name} lebt noch und liegt gefesselt im Tross. Im Reiter „Erzfeinde“ entscheidest du über das Schicksal: verhören, ausliefern, Lösegeld, anwerben oder hinrichten.`);chron(`${nemFull(n)} wurde gefangen genommen.`)}
      else{n.alive=false;n.band=null;n.died=S.day;nemHoldFree(n);nemAllyAvenge(n,lines);n.fate=(killer?`Gefallen durch ${killer.name}`:'Gefallen')+where;nemMem(n,n.fate+'.');
        if(!n.beast)lines.push(`Letzte Worte von ${n.name}: ${pick(NEM_Q.stirbt)}`);
        let gold=n.bounty;if(n.quest){gold+=n.quest.reward;const T=townById(n.quest.town);if(n.quest.fac)changeRep(n.quest.fac,10,lines);lines.push(`Kopfgeld-Auftrag${T?' aus '+T.name:''} erfüllt: +${n.quest.reward} Gold.`);n.quest=null}
        S.gold+=gold;const rn=2+n.rank*2;S.renown=(S.renown||0)+rn;lines.push(`Erzfeind ${u.name} ist tot. Kopfgeld: +${n.bounty} Gold, Ruhm +${rn}.`);
        if(n.trophy&&typeof nemTrophyBack==='function')nemTrophyBack(n,lines);
        else if(!n.beast&&WEAPONS[n.weapon]&&!WEAPONS[n.weapon].natural&&!WEAPONS[n.weapon].legendary){const it={t:'w',k:n.weapon};const q=Math.min(3,Math.ceil(n.rank/2));if(q)it.q=q;S.stash.push(it);lines.push(`Trophäe: ${itemName(it)} von ${n.name}.`)}
        if(n.rank>=4&&Math.random()<.3)giveLegendary(lines);
        if(killer){killer.nemSlain=(killer.nemSlain||0)+1;bioAdd(killer,`Erschlug den Erzfeind ${u.name}${where}.`);gainXp(killer,25+n.rank*15,B.ups||(B.ups=[]));
          if(n.rival===killer.id)lines.push(`${killer.name} hat die alte Rechnung mit ${n.name} beglichen.`)}
        if(n.kills.length)lines.push(`${n.kills.join(', ')} ${n.kills.length>1?'sind':'ist'} gerächt.`);
        chron(`Erzfeind ${u.name} fiel${where}.`)}}
    else if(outcome==='win'||u.fled){n.flights++;nemMem(n,`Entkam der Kompanie${where}.`);nemGain(n,1,lines);
      if(u.hp<u.hpMax*.35&&Math.random()<.6){const sc=nemScar(n);if(sc)nemMem(n,sc+' stammt aus diesem Kampf.')}
      const h=topHurt(u);if(h!=null){if(n.mood==='furcht'||Math.random()<.25){n.fear=h;if(!n.weak.includes('angst'))n.weak.push('angst');n.mood='furcht'}else n.rival=h}
      lines.push(`${u.name} ist entkommen. ${n.beast?pick(NEM_Q.tierflucht):nemFill(pick(NEM_Q.flieht),n)}`)}
    else{n.wins++;nemMem(n,outcome==='retreat'?`Schlug die Kompanie${where} in die Flucht.`:`Rieb die Kompanie${where} auf.`);nemGain(n,outcome==='retreat'?3:5,lines);if(Math.random()<.6)n.mood='verachtung';lines.push(`${u.name} hat euch diesmal geschlagen. ${n.name} wird das überall erzählen.`)}}
  if(c.nemHold!=null){const p=(S.pois||[]).find(x=>x.id===c.nemHold);if(p&&outcome==='win'){const hn=nemById(p.nemHold);p.nemHold=null;if(hn)hn.hold=null;lines.push(`${p.name} ist befreit. Der Hort der Feste gehört euch.`);chron(`${p.name} wurde aus der Hand eines Erzfeinds befreit.`);if(Math.random()<.35)giveLegendary(lines)}}
  if(!c.story&&!c.crisisBoss&&!c.arena){
    const room=NEM_MAXMET-nemAlive().filter(n=>n.met>0).length;
    const cand=foes.filter(u=>u.nem==null&&u.foe&&FOES[u.foe]&&!NEM_STORY.has(u.foe)&&(!u.dead||u.fled)).map(u=>{let s=0;if(u.fled)s++;if(outcome!=='win'&&!u.dead)s++;if(u.vet)s++;if(FOES[u.foe].boss)s+=2;if((FOES[u.foe].xp||0)>=45)s++;s+=(u.slain||[]).length*2;if(u.hp<u.hpMax*.5)s++;return{u,s}})
      .filter(x=>x.s>=2||Math.random()<.3).sort((a,b)=>b.s-a.s);
    for(const{u}of cand.slice(0,Math.max(0,Math.min(room,outcome==='win'?1:2)))){
      const rk=realKills(u),comrades=foes.filter(x=>x!==u&&x.dead&&!x.fled).length,hurt=topHurt(u);
      let kind=rk.length?'moerder':outcome!=='win'?'sieg':u.hp<u.hpMax*.4?'wunde':comrades>=3?'rache':'flucht';
      const mood=kind==='sieg'||kind==='moerder'?'verachtung':kind==='wunde'?pick(['furcht','groll']):kind==='rache'?'groll':pick(['groll','furcht','ehrgeiz']);
      const n=nemCreate({foe:u.foe,weapon:u.weapon,armor:u.armorKey,kind,mood,rival:hurt,origin:'kompanie'});n.met=1;n.heard=1;n.seen=S.day;
      const fn=FOES[u.foe].name;
      nemMem(n,{moerder:`Erschlug ${rk.map(s=>s.name).join(' und ')}${where}.`,sieg:`Schlug die Kompanie${where}.`,wunde:`Überlebte${where} schwer verwundet.`,rache:`Sah${where} ${comrades} Gefährten fallen und entkam als einzige Person.`,flucht:`Floh als ${fn} vor der Kompanie${where}.`}[kind]);
      if(rk.length)n.kills.push(...rk.map(s=>s.name));
      if(u.hp<u.hpMax*.4)nemScar(n);
      if(mood==='furcht'&&hurt!=null){n.fear=hurt;n.weak.push('angst');n.rival=null}
      nemGain(n,kind==='sieg'||kind==='moerder'?3:1,null);
      const rm=n.rival!=null?S.roster.find(m=>m.id===n.rival):null;if(rm)bioAdd(rm,`Hat sich ${nemFull(n)} zum Feind gemacht.`);
      lines.push(`Neuer Erzfeind: ${nemFull(n)} (${fn}) wird sich an euch erinnern.${rm?' Im Visier: '+rm.name+'.':n.fear!=null?' Fürchtet seither '+nemMercName(n.fear)+'.':''}`);
      chron(`${nemFull(n)} schwört der Kompanie Rache.`)}}
  if(!lines.length)return'';
  return `<div class="nem-res"><span class="label">Erzfeinde</span><ul>${lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`}

/* --- Kopfgeld-Aufträge am Anschlagbrett --- */
function nemQuestFor(T){if(!T)return[];return nemFree().filter(n=>!n.quest&&(n.heard||n.met)&&(n.rank>=1||n.kills.length||Object.keys(n.deeds).length)).sort((a,b)=>b.rank-a.rank).slice(0,2).map(n=>{
  const d=n.deeds||{},bits=[];if(d.haendler)bits.push(`${d.haendler} Händlerzüge geplündert`);if(d.patrouille)bits.push(`${d.patrouille} Patrouillen aufgerieben`);if(d.banden)bits.push(`${d.banden} andere Banden zerschlagen`);if(n.kills.length)bits.push(`${n.kills.join(', ')} erschlagen`);if(n.wins)bits.push(`eure Kompanie ${n.wins}× geschlagen`);
  return{n,reward:Math.round((120+n.rank*110+(d.haendler||0)*30)*(T?rewMult(T.faction):1)),text:`${house(T.faction)?house(T.faction).name:'Der Rat'} setzt ein Kopfgeld auf ${nemFull(n)} aus${bits.length?': '+bits.join(', ')+'.':'.'} ${n.story||''}`}})}
function nemQuestHTML(T){const l=nemQuestFor(T);if(!l.length)return'';return `<span class="label" style="display:block;margin:.6rem 0 .3rem">Kopfgelder</span><div class="grid-cards">${l.map(({n,reward,text})=>`<div class="card nem-card"><div class="card-row"><div class="merc-head">${nemFace(n)}<div><h3>Kopfgeld: ${esc(nemFull(n))}</h3><p class="sub">${esc(nemRankN(n))} · ${esc(FOES[n.foe].name)}</p></div></div><span class="skulls">${'✠'.repeat(Math.min(5,1+n.rank))}</span></div><p class="muted">${esc(text)}</p><div class="card-row"><span class="num">${reward} Gold + Kopfgeld ${n.bounty} · Ruf +10</span><button class="primary" data-act="nemquest" data-id="${n.id}">Annehmen</button></div></div>`).join('')}</div>`}

/* --- Übersicht --- */
const nemLure=n=>50+n.rank*30;
function nemWhere(n){if(!n.alive)return esc(n.fate||'Tot');if(n.captive)return 'Gefangen im Tross der Kompanie.';if(n.hold!=null){const p=(S.pois||[]).find(x=>x.id===n.hold);if(p)return `Hält ${esc(p.name)} besetzt · ${wtile(p.c,p.r)&&wtile(p.c,p.r).v?travelLabel(S.party,p)+' entfernt':'Lage unbekannt'} · Hort ${p.hoard||0} Gold`}const b=n.band!=null&&S.bands.find(x=>x.id===n.band);if(!b)return 'Verschwunden. Sammelt neue Leute.';
  const vis=wtile(b.c,b.r)&&wtile(b.c,b.r).v&&((n.tracked||-99)>=S.day-3||hdist(b.c,b.r,S.party.c,S.party.r)<=W_SIGHT+2);
  return `Führt ${esc(b.name)} an (${b.foes.length} Köpfe)${b.hunt?' · jagt euch':''} · ${vis?travelLabel(S.party,b)+' entfernt':'Aufenthalt unbekannt'}`}
function nemCard(n){const md=NEM_MOOD[n.mood]||NEM_MOOD.groll,T=townHere(),rv=nemMercName(n.rival),b=n.band!=null&&S.bands.find(x=>x.id===n.band);
  return `<div class="card nem-card ${n.alive?'':'nem-gone'}">
  <div class="card-row"><div class="merc-head">${nemFace(n)}<div><h3>${esc(nemFull(n))}</h3><p class="sub">${esc(nemRankN(n))} · ${esc(FOES[n.foe]?FOES[n.foe].name:'')}${n.origin==='welt'&&!n.met?' · nur Gerüchte':''}</p></div></div>${n.alive?`<span class="chip" style="color:${md[1]};box-shadow:inset 0 0 0 1px ${md[1]}">${md[0]}</span>`:'<span class="chip">✝ erlegt</span>'}</div>
  <div class="nem-rank" title="Rang ${n.rank} von 5">${'◆'.repeat(n.rank)}<span class="muted">${'◇'.repeat(5-n.rank)}</span></div>
  ${n.story?`<p class="story nem-story">${esc(n.story)}</p>`:''}
  ${rv&&n.alive?`<p class="nem-rv">Rivale: <b>${esc(rv)}</b></p>`:''}${n.alive&&nemById(n.ally)&&nemById(n.ally).alive?`<p class="nem-rv">Im Pakt mit: <b>${esc(nemFull(nemById(n.ally)))}</b></p>`:''}
  ${nemChips(n)}
  ${n.scars.length?`<p class="hint">Narben: ${n.scars.map(esc).join(' · ')}</p>`:''}
  <p class="num muted" style="font-size:.82rem">Begegnungen ${n.met} · Siege gegen euch ${n.wins} · Fluchten ${n.flights}${n.kills.length?' · erschlug '+esc(n.kills.join(', ')):''}</p>
  <p class="muted" style="font-size:.85rem">${nemWhere(n)}</p>
  ${n.alive?`<p class="num">Kopfgeld: ${n.bounty} Gold${n.quest?` · Auftrag offen: +${n.quest.reward}`:''}</p>`:''}
  <details><summary class="label" style="cursor:pointer">Erinnerungen (${(n.mem||[]).length})</summary><ul class="bio">${(n.mem||[]).slice().reverse().map(x=>`<li><span class="num muted">Tag ${x.d}</span> ${esc(x.t)}</li>`).join('')}</ul></details>
  ${n.alive&&n.captive?nemCaptiveHTML(n):n.alive?`<div class="card-row nem-act" style="flex-wrap:wrap;gap:.4rem">${b?`<button data-act="nemtrack" data-id="${n.id}" ${S.gold<25?'disabled':''}>Fährte aufnehmen <span class="num">25</span></button>`:`<button data-act="nemlure" data-id="${n.id}" ${S.gold<nemLure(n)||!S.roster.length?'disabled':''}>Herausfordern <span class="num">${nemLure(n)}</span></button>`}${!n.known&&n.weak.length?`<button data-act="nemintel" data-id="${n.id}" ${T&&S.gold>=40?'':'disabled'} title="Nur in Städten">Schwächen erkunden <span class="num">40</span></button>`:''}</div>`:''}
 </div>`}
function nemVisible(){return ensureNem().list.filter(n=>n.met>0||n.heard)}
function nemBadge(){return nemVisible().filter(n=>n.alive&&(n.captive||(n.band!=null&&S.bands.some(b=>b.id===n.band&&b.hunt)))).length}
function nemPane(){const vis=nemVisible(),al=vis.filter(n=>n.alive).sort((a,b)=>b.rank-a.rank||b.seen-a.seen),dead=vis.filter(n=>!n.alive).reverse();
  return `<section class="sec"><div class="sec-head"><h2>Erzfeinde</h2><span class="muted">${al.length} am Leben · ${dead.length} erlegt</span></div>
  <p class="hint">Wer euch entkommt, euch schlägt oder eure Leute tötet, vergisst das nicht. Solche Gegner steigen auf, sammeln Gefolge und kehren zurück. Auch Trupps auf der Karte wachsen durch eigene Taten: Händlerzüge ausrauben, Patrouillen aufreiben, andere Banden zerschlagen. Wer einen Erzfeind erlegt, bekommt Kopfgeld und eine Trophäe. In Tavernen hört man Gerüchte über ihre Schwächen.</p>
  <div class="grid-cards">${al.map(nemCard).join('')||'<p class="muted">Noch hat sich niemand euer Gesicht gemerkt.</p>'}</div>
  ${dead.length?`<details style="margin-top:.8rem"><summary class="label" style="cursor:pointer">Erlegte und gefallene Erzfeinde (${dead.length})</summary><div class="grid-cards">${dead.map(nemCard).join('')}</div></details>`:''}</section>`}
function nemWorldCard(){const l=nemVisible().filter(n=>n.alive).sort((a,b)=>b.rank-a.rank).slice(0,3);if(!l.length)return'';
  return `<div class="card nem-wcard"><div class="card-row"><span class="label" style="color:#e0622f">Erzfeinde</span><button id="w-nem" style="padding:.2rem .6rem">Alle ansehen</button></div>${l.map(n=>{const b=n.band!=null&&S.bands.find(x=>x.id===n.band);return `<p class="num" style="margin:.2rem 0">${esc(nemFull(n))} <span class="muted">· ${esc(nemRankN(n))}${b&&b.hunt?' · jagt euch':!b?(n.captive?' · gefangen':n.hold!=null?' · hält eine Feste':' · verschwunden'):''}</span></p>`}).join('')}</div>`}
function nemHover(b){const n=nemById(b.nem);if(!n||!n.alive)return'';n.heard=1;return `<p style="color:#e0622f">Angeführt von ${esc(nemFull(n))} · ${esc(nemRankN(n))}${b.hunt?' · jagt euch':''}</p>`}
function nemBandMark(ctx,bd,x,y,HS,now){const n=nemById(bd.nem);if(!n||!n.alive)return;const px=x-HS*.62,py=y-HS*.72,r=HS*.36,p=.5+.5*Math.sin(now/300);
  if(bd.hunt){ctx.strokeStyle=`rgba(224,98,47,${.35+.35*p})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,HS*(1.05+.08*p),0,7);ctx.stroke()}
  ctx.fillStyle='#e0622f';ctx.beginPath();ctx.moveTo(px,py-r*1.15);ctx.lineTo(px+r,py);ctx.lineTo(px,py+r*1.15);ctx.lineTo(px-r,py);ctx.closePath();ctx.fill();ctx.strokeStyle='#f3d68a';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#1a110a';ctx.font=`700 ${Math.max(8,Math.round(HS*.42))}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n.rank,px,py+1)}
function nemMark(ctx,v,x,gy,now){const p=.5+.5*Math.sin(now/280);ctx.save();ctx.strokeStyle=`rgba(224,98,47,${.45+.35*p})`;ctx.lineWidth=2.5+p*1.5;ctx.beginPath();ctx.ellipse(x,gy,HS*.7,HS*.28,0,0,7);ctx.stroke();ctx.restore()}
function nemAct(act,T,b){const n=nemById(+b.dataset.id);if(!n||!n.alive)return true;if(act.startsWith('nemc'))return nemCaptiveAct(act,T,n);
  if(act==='nemtrack'){const bd=n.band!=null&&S.bands.find(x=>x.id===n.band);if(!bd||S.gold<25)return true;S.gold-=25;reveal(bd.c,bd.r,2);markDirty&&markDirty(bd.c,bd.r);n.tracked=S.day;chron(`Kundschafter finden die Fährte von ${nemFull(n)}: ${travelLabel(S.party,bd)} entfernt.`);return true}
  if(act==='nemlure'){const c=nemLure(n);if(S.gold<c||n.band!=null)return true;const bd=nemSpawnBand(n,true);if(!bd)return true;S.gold-=c;reveal(bd.c,bd.r,2);n.tracked=S.day;chron(`Ihr lasst ausrufen, dass die Kompanie ${nemFull(n)} herausfordert. Die Antwort kommt schnell: ${travelLabel(S.party,bd)} entfernt.`);return true}
  if(act==='nemintel'){if(!T||S.gold<40||n.known)return true;S.gold-=40;n.known=1;chron(`Ein Spitzel in ${T.name} verrät die Schwächen von ${nemFull(n)}: ${n.weak.map(k=>nemWeakN(n,k)).join(', ')||'keine'}.`);return true}
  if(act==='nemquest'){if(!T||n.quest)return true;const q=nemQuestFor(T).find(x=>x.n===n);if(!q)return true;n.quest={town:T.id,fac:T.faction,reward:q.reward,d:S.day};
    let bd=n.band!=null&&S.bands.find(x=>x.id===n.band);if(!bd)bd=nemSpawnBand(n,false);if(bd){reveal(bd.c,bd.r,2);n.tracked=S.day}
    chron(`Kopfgeld auf ${nemFull(n)} angenommen${bd?': zuletzt '+travelLabel(S.party,bd)+' entfernt gesehen':''}.`);return true}
  return false}

/* --- Einhängen --- */
const unitFromFoe__40_vor=unitFromFoe;
function unitFromFoe__40(k){if(NEM_PEND.length){const n=NEM_PEND.shift();try{return nemUnit(n,unitFromFoe__40_vor)}catch(e){console.warn(e)}}return unitFromFoe__40_vor.apply(this,arguments)}
unitFromFoe=unitFromFoe__40;
const startBattle__40_vor=startBattle;
function startBattle__40(contract){NEM_PEND=[];
  try{if(S&&contract){ensureNem();const c=contract,bd=c.bandId&&S.bands.find(x=>x.id===c.bandId),bn=bd&&nemById(bd.nem);
    const hn=c.nemHold!=null&&(()=>{const p=(S.pois||[]).find(x=>x.id===c.nemHold);return p&&nemById(p.nemHold)})();
    if(hn&&hn.alive&&!hn.captive)NEM_PEND.push(hn);
    else if(bn&&bn.alive&&!bn.captive)NEM_PEND.push(bn);
    else if(!c.story&&!c.crisisBoss&&!c.arena&&!c.pq&&!c.vquest&&!c.noNem&&!c.clash&&Math.random()<.14){const cand=nemAlive().filter(n=>n.band==null&&!n.captive&&n.hold==null&&n.met>0&&S.day-(n.seen||0)>=2&&n.mood!=='furcht');if(cand.length){const n=pick(cand);NEM_PEND.push(n);nemMem(n,`Tauchte unerwartet bei ${c.title||'einem Auftrag'} der Kompanie auf.`)}}}}catch(e){console.warn(e)}
  try{const f=NEM_PEND[0],al=f&&nemById(f.ally);if(al&&al.alive&&!al.captive&&al.hold==null&&Math.random()<.45){NEM_PEND.push(al);nemMem(al,`Eilte ${f.name} im Kampf gegen die Kompanie zu Hilfe.`);B_ALLYMSG=`${nemFull(al)} eilt dem Paktbruder ${f.name} zu Hilfe!`}}catch(e){}
  const r=startBattle__40_vor.apply(this,arguments);NEM_PEND=[];if(B&&B_ALLYMSG){addLog(B_ALLYMSG,'sys');B_ALLYMSG=''}try{nemBattleStart()}catch(e){console.warn(e)}return r}
startBattle=startBattle__40;
const applyDamage__40_vor=applyDamage;
function applyDamage__40(t,D0,w){const a=LEG_ATK;if(a&&a.nemFx&&a.nemFx.rache&&t.ref&&t.ref.id===a.nemRival)D0=Math.round(D0*1.2);const r=applyDamage__40_vor.call(this,t,D0,w);
  try{if(a&&a.ref&&t.side!=='p'){t.hurtBy=t.hurtBy||{};t.hurtBy[a.ref.id]=(t.hurtBy[a.ref.id]||0)+r.hp}
    if(a&&a.nemFx&&a.nemFx.blut&&r.hp>0&&!a.dead)a.hp=Math.min(a.hpMax,a.hp+Math.round(r.hp*.25));
    if(t.nem!=null&&t.hp>0&&t.hp<=t.hpMax*.3&&!t.nemTry){t.nemTry=1;const n=nemById(t.nem);const ch=t.nemFx&&t.nemFx.furchtlos?0:({furcht:.65,ehrgeiz:.4,verachtung:.3,groll:.2}[n&&n.mood]||.3)+(n&&n.weak.includes('feige')?.2:0);
      if(Math.random()<ch){t.nemEsc=1;setTimeout(()=>{if(B&&!t.dead)float(t,'sucht das Weite …','#e3b866',.85,1)},D(500))}}}catch(e){}
  return r}
applyDamage=applyDamage__40;
const doAttack__40_vor=doAttack;
async function doAttack__40(a,t,abil){const was=!!(t&&t.dead);const r=await doAttack__40_vor.apply(this,arguments);
  try{if(t&&!was&&t.dead&&!t.fled){if(a&&a.side==='p'&&a.ref&&t.side!=='p')t.killedBy=a.ref.id;if(t.side==='p'&&t.ref&&a&&a.side!=='p'&&!(a.slain||[]).some(s=>s.id===t.ref.id))(a.slain=a.slain||[]).push({id:t.ref.id,name:t.ref.name})}}catch(e){}return r}
doAttack=doAttack__40;
const killUnit__40_vor=killUnit;
function killUnit__40(t,a){const was=t.dead;const r=killUnit__40_vor.apply(this,arguments);try{if(!was&&t.dead&&a){if(a.ref&&t.side!=='p')t.killedBy=a.ref.id;if(t.ref&&a.side!=='p'&&!(a.slain||[]).some(s=>s.id===t.ref.id))(a.slain=a.slain||[]).push({id:t.ref.id,name:t.ref.name})}}catch(e){}return r}
killUnit=killUnit__40;
const changeMorale__40_vor=changeMorale;
function changeMorale__40(u,d){if(u&&u.nemFx&&u.nemFx.furchtlos&&d<0)return;return changeMorale__40_vor.apply(this,arguments)}
changeMorale=changeMorale__40;
const targetValue__40_vor=targetValue;
function targetValue__40(u,t){const v=targetValue__40_vor.apply(this,arguments);return u&&u.nemRival!=null&&t&&t.ref&&t.ref.id===u.nemRival?v*1.5+5:v}
targetValue=targetValue__40;
const beginTurn__40_vor=beginTurn;
function beginTurn__40(u){if(B&&!B.over&&u&&!u.dead&&u.nemEsc){u.dead=true;u.fled=true;const n=nemById(u.nem);
    const q=n?(n.beast?pick(NEM_Q.tierflucht):nemFill(pick(NEM_Q.flieht),n)):'';addLog(`${u.name} entkommt vom Schlachtfeld. ${q}`,'kill');float(u,'entkommt!','#e3b866',1,1);
    B.busy=true;renderPanel();setTimeout(()=>{if(!B||B.over)return;B.busy=false;advance()},D(900));return}
  return beginTurn__40_vor.apply(this,arguments)}
beginTurn=beginTurn__40;
const finishBattle__40_vor=finishBattle;
function finishBattle__40(outcome){if(B&&!B.over){let h='';try{h=nemAfter(outcome)}catch(e){console.warn(e)}B.nemHTML=h}return finishBattle__40_vor.apply(this,arguments)}
finishBattle=finishBattle__40;
const showOverlay__40_vor=showOverlay;
function showOverlay__40(html,wide){try{if(B&&B.over&&B.nemHTML&&/^\s*<h2>(Sieg|Rückzug|Niederlage)<\/h2>/.test(html)){const i=html.indexOf('</ul>');if(i>=0)html=html.slice(0,i+5)+B.nemHTML+html.slice(i+5)}}catch(e){}return showOverlay__40_vor.call(this,html,wide)}
showOverlay=showOverlay__40;
const advanceHours__40_vor=advanceHours;
function advanceHours__40(h,notes){const d0=S.day;const r=advanceHours__40_vor.apply(this,arguments);try{for(let d=d0;d<S.day;d++)nemDay()}catch(e){console.warn(e)}return r}
advanceHours=advanceHours__40;
const moveBands__40_vor=moveBands;
function moveBands__40(){const r=moveBands__40_vor.apply(this,arguments);try{nemBands()}catch(e){console.warn(e)}return r}
moveBands=moveBands__40;
const travAuto__40_vor=travAuto;
function travAuto__40(x,b){const had=S.bands.includes(b);const r=travAuto__40_vor.apply(this,arguments);
  try{if(had&&!S.bands.includes(b)){x.glory=(x.glory||0)+1;if(x.glory%3===0&&x.foes){const i=x.foes.findIndex(k=>FOE_UP[k]);if(i>=0){x.foes[i]=FOE_UP[x.foes[i]];if(hdist(x.c,x.r,S.party.c,S.party.r)<=14)chron(`${x.name} gewinnt an Erfahrung und Härte.`)}else if(x.foes.length<6)x.foes.push(x.foes[x.foes.length-1])}nemBandLost(b,x.name)}
    else if(x.gone&&S.bands.includes(b))bandDeed(b,x.k==='m'?'haendler':'patrouille',x.k==='m'?1:2,x.k==='m'?`Plünderte den ${x.name}.`:`Rieb ${x.name} auf.`)}catch(e){console.warn(e)}
  return r}
travAuto=travAuto__40;
const ecoAct__40_vor=ecoAct;
function ecoAct__40(act,T,b){if(act&&String(act).startsWith('nem')&&b){try{return nemAct(act,T,b)}catch(e){console.warn(e);return true}}return ecoAct__40_vor.apply(this,arguments)}
ecoAct=ecoAct__40;
const townAct__40_vor=townAct;
function townAct__40(act,T){const g=S.gold;const r=townAct__40_vor.apply(this,arguments);
  try{if(act==='rumor'&&T&&S.gold<g){const l=nemAlive().filter(n=>!n.known&&n.weak.length&&(n.met||n.heard));const u=nemAlive().filter(n=>!n.heard&&!n.met);
    if(u.length){const n=pick(u);n.heard=1;chron(`Gerücht in ${T.name}: ${nemFull(n)} ${n.band!=null?'führt eine Bande an':'treibt sich herum'}. ${n.story}`)}
    else if(l.length){const n=pick(l);n.known=1;chron(`Gerücht in ${T.name}: ${nemFull(n)} hat Schwächen: ${n.weak.map(k=>nemWeakN(n,k)).join(', ')}.`)}}}catch(e){}return r}
townAct=townAct__40;
const renderWorld__40_vor=renderWorld;
function renderWorld__40(){const r=renderWorld__40_vor.apply(this,arguments);const b=$('w-nem');if(b)b.onclick=()=>{campTab='erzfeinde';campAnim=true;showView('camp')};return r}
renderWorld=renderWorld__40;
const storyHTML__40_vor=storyHTML;
function storyHTML__40(m){const h=storyHTML__40_vor.apply(this,arguments);try{const l=ensureNem().list.filter(n=>n.alive&&(n.rival===m.id||n.fear===m.id));const d=m.nemSlain||0;if(!l.length&&!d)return h;
  return `<div class="nem-merc">${l.map(n=>`<p><span class="label" style="color:#e0622f">${n.rival===m.id?'Erzfeind':'Wird gefürchtet von'}</span> ${esc(nemFull(n))} · ${esc(nemRankN(n))}</p>`).join('')}${d?`<p class="muted">Hat ${d} Erzfeind${d>1?'e':''} erlegt.</p>`:''}</div>`+h}catch(e){return h}}
storyHTML=storyHTML__40;
{const st=document.createElement('style');st.textContent=`.chip.nem-s{color:#a9d690;box-shadow:inset 0 0 0 1px #4f7a3e}.chip.nem-w{color:#f0a08a;box-shadow:inset 0 0 0 1px #8a3626}
.nem-card{box-shadow:0 0 0 1px #070809,0 0 0 2px #6e2a1a}.nem-gone{opacity:.72;filter:grayscale(.5)}.nem-rank{color:#e0622f;letter-spacing:.18em;font-size:.85rem;margin:.15rem 0}
.nem-story{font-size:.88rem;margin:.3rem 0}.nem-rv{margin:.2rem 0;color:#f0c3a0}.nem-intro{display:flex;gap:.8rem;align-items:center;margin:.4rem 0}.nem-intro .nem-fig{width:84px;height:84px}.nem-intro .fig svg{width:100%;height:100%}
.nem-intro h2{margin:0}.nem-intro blockquote{margin:.4rem 0 0;font-style:italic;color:#f0d9b0}.nem-hr{border:0;border-top:1px solid #4a2a1a;margin:.8rem 0}.nem-res{margin:.6rem 0;padding:.5rem .7rem;border-left:3px solid #e0622f;background:rgba(224,98,47,.07)}.nem-res ul{margin:.3rem 0 0}
.nem-merc{margin-bottom:.5rem;padding:.4rem .6rem;border-left:3px solid #e0622f}.nem-merc p{margin:.15rem 0}`;document.head.appendChild(st)}

/* ================= v54: Pakte, Gefangene, Porträts, besetzte Festen ================= */
let NEM_ARM=null;
const NEM_FEM=new Set(['Gesa','Wiltrud','Odila','Grima','Solvi','Lithien','Nimeth','Bruni','Mokra','Zikka','Vhessa','Rasha','Imara','Nalu','Ignara','Kaldra','Irmela']);
NEM_FEM.forEach(x=>FEM.add(x));
const NEM_BG={mensch:'soeldner',nord:'klankrieger',elf:'elfenschuetze',zwerg:'zwergenkrieger',ork:'orksoeldner',echse:'echsenkrieger',pardel:'pardellaeufer',drache:'drachenblut'};
/* Porträts: gemalte Bilder passend zu Volk und Vorname, nie eines, das ein eigener Söldner trägt */
function nemPortrait(n){if(n.beast)return null;const used=new Set((S.roster||[]).map(m=>m.portrait).filter(Boolean));
  if(n.pt&&PORTRAITS[n.pt]&&!used.has(n.pt))return PORTRAITS[n.pt];
  const sx=NEM_FEM.has(n.name)?'f':'m';const taken=new Set(nemAlive().filter(o=>o!==n&&o.pt).map(o=>o.pt));
  const L=Object.keys(PORTRAITS).filter(k=>PORTRAITS[k].race===n.race&&PORTRAITS[k].sex===sx&&!used.has(k));if(!L.length){n.pt=null;return null}
  const free=L.filter(k=>!taken.has(k)),pool=free.length?free:L;n.pt=pool[(Math.imul(n.id+11,2654435761)>>>0)%pool.length];return PORTRAITS[n.pt]}
function nemFace(n,big){const p=nemPortrait(n);
  if(p)return `<span class="fig ${big?'nem-fig':'small'} pt-on nem-pt"><img class="pt" src="${p.src}" alt=""></span>`;
  return `<span class="fig ${big?'nem-fig':'small'}">${figureSVG(nemFig(n))}</span>`}
/* Pakte gegen die Kompanie */
function nemPact(){const c=nemFree().filter(n=>n.met>0&&!nemById(n.ally)&&n.mood!=='furcht');if(c.length<2||Math.random()>.06)return;
  const a=pick(c),b=pick(c.filter(x=>x!==a));a.ally=b.id;b.ally=a.id;a.heard=b.heard=1;
  nemMem(a,`Schloss einen Pakt mit ${nemFull(b)} gegen die Kompanie.`);nemMem(b,`Schloss einen Pakt mit ${nemFull(a)} gegen die Kompanie.`);
  chron(`${nemFull(a)} und ${nemFull(b)} haben sich gegen die Kompanie verbündet.`);
  if(!S.news)S.news={title:'Ein Pakt gegen euch',text:`In einer Schenke haben sich ${nemFull(a)} und ${nemFull(b)} die Hand gereicht. Wer gegen den einen kämpft, muss mit dem anderen rechnen. Beide wollen dasselbe: euren Untergang.`}}
function nemAllyAvenge(n,notes){const a=nemById(n.ally);n.ally=null;if(!a||!a.alive)return;a.ally=null;a.mood='groll';if(!a.str.includes('rache'))a.str.push('rache');
  nemMem(a,`Schwor Rache für den Tod von ${nemFull(n)}.`);nemGain(a,2,notes);if(notes)notes.push(`${nemFull(a)} wird vom Tod des Paktbruders ${n.name} erfahren. Das gibt Ärger.`)}
/* Besetzte Festen */
function nemHoldFree(n){if(n.hold==null)return;const p=(S.pois||[]).find(x=>x.id===n.hold);if(p)p.nemHold=null;n.hold=null}
function nemTakeHold(n){const P=S.party;const opts=(S.pois||[]).filter(p=>!p.volk&&['lager','ruine','dorf','hoehle'].includes(p.type)&&p.nemHold==null&&hdist(p.c,p.r,P.c,P.r)>=6&&hdist(p.c,p.r,P.c,P.r)<=18);if(!opts.length)return false;
  const p=opts.sort((a,b)=>(wtile(b.c,b.r).v?1:0)-(wtile(a.c,a.r).v?1:0)||hdist(a.c,a.r,P.c,P.r)-hdist(b.c,b.r,P.c,P.r))[0];
  const bd=n.band!=null&&S.bands.find(x=>x.id===n.band);if(bd)S.bands=S.bands.filter(x=>x!==bd);n.band=null;
  p.nemHold=n.id;p.used=false;p.hoard=Math.max(p.hoard||0,100+n.rank*80);n.hold=p.id;n.heard=1;reveal(p.c,p.r,1);
  nemMem(n,`Besetzte ${p.name} und machte daraus eine Feste.`);chron(`${nemFull(n)} hat ${p.name} besetzt.`);
  if(!S.news)S.news={title:'Eine Feste fällt',text:`${nemFull(n)} hat ${p.name} besetzt und befestigt. Von dort ziehen Plünderer durchs Land, und mit jedem Tag wächst der Hort in der Feste. Wer sie stürmt, bekommt alles. Die Feste ist auf der Karte mit einem Glutbanner markiert.`};return true}
function nemDay54(n){if(n.captive){if(S.day-n.captive.d>=4&&Math.random()<.15){n.captive=null;n.mood='groll';n.seen=S.day;nemMem(n,'Entkam in der Nacht aus dem Tross der Kompanie.');chron(`${nemFull(n)} ist in der Nacht aus dem Tross entkommen!`);if(!S.news)S.news={title:'Gefangener entkommen',text:`Am Morgen sind die Fesseln durchgeschnitten. ${nemFull(n)} ist fort, und der Groll ist größer als je zuvor.`}}return}
  if(n.hold!=null){const p=(S.pois||[]).find(x=>x.id===n.hold);if(!p){n.hold=null;return}p.hoard=(p.hoard||0)+25+n.rank*15;if((S.day-n.born)%4===3)nemGain(n,1,null,'herrscht über die Feste');
    if((S.day-n.born)%5===0&&S.bands.length<7){const spot=landNear(p.c,p.r,2,5,(c,r)=>!S.towns.some(t=>hdist(t.c,t.r,c,r)<2));if(spot){const fl=nemFollowers(n.foe),foes=[pick(fl),pick(fl)];if(n.rank>=4)foes.push(pick(fl));const tier=dangerAt(spot.c,spot.r);S.bands.push({id:S.nextId++,name:`${nemGen(n.name)} Plünderer`,c:spot.c,r:spot.r,foes,tier,loot:Math.round(R(60,140)*(1+tier*.4)),cool:0,glory:2})}}
    return}
  if(n.rank>=3&&n.band!=null&&Math.random()<.08)nemTakeHold(n)}
async function nemHoldDialog(p,n){const lab={label:'Besetzt · '+POI[p.type].name,name:`Feste von ${nemFull(n)}`};const ally=nemById(n.ally);
  const o=await poiDialog(lab,`${esc(p.name)} ist kaum wiederzuerkennen: Palisaden, Wachfeuer, ein Banner in Glutfarben. Hier herrscht ${esc(nemFull(n))}, ${esc(nemRankN(n))}. ${esc(n.story||'')} Im Hort liegen etwa <b>${p.hoard||0} Gold</b>.${ally&&ally.alive?` Späher sagen, ${esc(nemFull(ally))} könnte zu Hilfe eilen.`:''}`,[{t:'Die Feste stürmen',go:1},{t:'Abziehen'}]);
  if(!o||!o.go)return null;const tier=Math.max(dangerAt(p.c,p.r),Math.min(6,2+Math.floor(n.rank/2)));const fl=nemFollowers(n.foe),foes=[n.foe];const k=3+Math.floor(n.rank/2);for(let i=0;i<k&&foes.length<6;i++)foes.push(pick(fl));
  return{title:`Feste von ${n.name}`,place:p.name,reward:p.hoard||0,foes,event:true,poi:p.id,nemHold:p.id,tier,biome:wtile(p.c,p.r).t}}
function nemHoldHover(p){const n=nemById(p.nemHold);if(!n||!n.alive)return'';n.heard=1;return `<p style="color:#e0622f">Besetzt von ${esc(nemFull(n))} · ${esc(nemRankN(n))} · Hort ${p.hoard||0} Gold</p>`}
/* Gefangene */
function nemCaptiveHTML(n){const T=townHere(),c=n.captive,ok=S.roster.length<MAX_ROSTER&&NEM_BG[n.race];
  return `<p class="nem-rv">Liegt gefesselt im Tross. Ohne Entscheidung droht nach ein paar Tagen die Flucht.</p><div class="card-row nem-act" style="flex-wrap:wrap;gap:.4rem">
  <button data-act="nemcv" data-id="${n.id}" ${c.v?'disabled':''}>Verhören</button>
  <button data-act="nemca" data-id="${n.id}" ${T?'':'disabled'} title="Nur in Städten">Ausliefern <span class="num">${n.bounty+(n.quest?n.quest.reward:0)}</span></button>
  <button data-act="nemcl" data-id="${n.id}">Lösegeld <span class="num">${80+n.rank*70}</span></button>
  <button data-act="nemcr" data-id="${n.id}" ${ok&&!c.r?'':'disabled'} title="${NEM_BG[n.race]?'Klappt nicht immer':'Dieses Volk lässt sich nicht anwerben'}">Anwerben</button>
  <button class="danger" data-act="nemcx" data-id="${n.id}">${NEM_ARM==='nx'+n.id?'Wirklich hinrichten?':'Hinrichten'}</button></div>`}
function nemPayout(n,notes){let g=n.bounty;if(n.quest){g+=n.quest.reward;if(n.quest.fac)changeRep(n.quest.fac,10,notes);n.quest=null}S.gold+=g;return g}
function nemEnd(n,fate){n.alive=false;n.captive=null;n.died=S.day;n.fate=fate;nemMem(n,fate+'.');nemAllyAvenge(n,null)}
function nemCaptiveAct(act,T,n){const c=n.captive;if(!c)return true;
  if(act==='nemcv'){if(c.v)return true;c.v=1;n.known=1;const others=nemFree().filter(o=>o!==n);const roll=Math.random();
    if(others.length&&roll<.5){const o=pick(others);o.known=1;o.heard=1;const bd=o.band!=null&&S.bands.find(x=>x.id===o.band);if(bd){reveal(bd.c,bd.r,2);o.tracked=S.day}chron(`Verhör: ${n.name} verrät ${nemFull(o)}${bd?', zuletzt '+travelLabel(S.party,bd)+' entfernt':''}, und alle Schwächen: ${o.weak.map(k=>nemWeakN(o,k)).join(', ')||'keine'}.`)}
    else{const g=40+n.rank*40;S.gold+=g;chron(`Verhör: ${n.name} verrät ein Versteck mit Beute. +${g} Gold.`)}
    nemMem(n,'Wurde von der Kompanie verhört.');return true}
  if(act==='nemca'){if(!T)return true;const notes=[];const g=nemPayout(n,notes);changeRep(T.faction,6,notes);S.renown=(S.renown||0)+2+n.rank*2;nemEnd(n,`Ausgeliefert in ${T.name}`);chron(`${nemFull(n)} wurde in ${T.name} ausgeliefert. +${g} Gold.`);notes.forEach(chron);return true}
  if(act==='nemcl'){const g=80+n.rank*70;S.gold+=g;n.captive=null;n.seen=S.day;n.mood=pick(['ehrgeiz','verachtung','groll']);nemMem(n,`Wurde gegen ${g} Gold Lösegeld freigelassen.`);chron(`${nemFull(n)} wurde gegen Lösegeld freigelassen: +${g} Gold. Ob das klug war?`);return true}
  if(act==='nemcr'){const bg=NEM_BG[n.race];if(!bg||c.r||S.roster.length>=MAX_ROSTER)return true;c.r=1;
    const ch=n.turned?1:({ehrgeiz:.7,furcht:.6,verachtung:.3,groll:.15}[n.mood]||.3)-(n.kills.length?.2:0)+(c.v?-.1:0);
    if(Math.random()>ch){nemMem(n,'Spuckte der Kompanie vor die Füße, als man ein Angebot machte.');chron(`${n.name} lehnt ab: „Eher sterbe ich.“`);return true}
    const m=makeMerc(bg,{lvl:Math.min(9,2+n.rank),weapon:WEAPONS[n.weapon]?n.weapon:undefined,armor:ARMORS[n.armor]?n.armor:undefined});for(let i=1;i<m.lvl;i++)levelStats(m);
    m.name=nemFull(n);m.hpMax+=n.rank*5;m.ms+=n.rank*3;m.rs+=n.rank*2;m.hp=m.hpMax;m.wage=Math.round((m.wage||10)*1.5+n.rank*3);if(n.pt&&PORTRAITS[n.pt])m.portrait=n.pt;
    m.story=n.story||m.story;m.bio=[{d:S.day,t:`War ein Erzfeind der Kompanie (${nemRankN(n)}). Wechselte nach der Gefangennahme die Seiten.`}];m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;
    if(n.rival!=null){const rv=S.roster.find(x=>x.id===n.rival);if(rv){m.rel=m.rel||{};rv.rel=rv.rel||{};m.rel[rv.id]=-35;rv.rel[m.id]=-35}}
    ensureMerc(m);S.roster.push(m);nemEnd(n,'Wechselte die Seiten und kämpft jetzt für die Kompanie');n.recruited=m.id;chron(`${m.name} schließt sich der Kompanie an.`);return true}
  if(act==='nemcx'){if(NEM_ARM!=='nx'+n.id){NEM_ARM='nx'+n.id;return true}NEM_ARM=null;const g=Math.round(n.bounty/2);S.gold+=g;S.renown=(S.renown||0)+2+n.rank*2;nemEnd(n,'Von der Kompanie hingerichtet');
    S.roster.forEach(m=>{if(m.id===n.rival||n.kills.length)bioAdd(m,`Sah zu, wie ${nemFull(n)} hingerichtet wurde.`)});chron(`${nemFull(n)} wurde hingerichtet. +${g} Gold.`);return true}
  return true}
/* Einhängen */
const openPoi__40_vor=openPoi;
async function openPoi__40(p){try{if(p&&p.nemHold!=null){const n=nemById(p.nemHold);if(n&&n.alive&&!n.captive)return await nemHoldDialog(p,n)}}catch(e){console.warn(e)}return openPoi__40_vor.apply(this,arguments)}
openPoi=openPoi__40;
const drawPoi__40_vor=drawPoi;
function drawPoi__40(ctx,p,x,y,HS,now){const r=drawPoi__40_vor.apply(this,arguments);try{if(p.nemHold!=null){const pr=.5+.5*Math.sin(now/320);ctx.save();ctx.strokeStyle=`rgba(224,98,47,${.4+.4*pr})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,HS*(.95+.06*pr),0,7);ctx.stroke();
  ctx.strokeStyle='#2a1a10';ctx.lineWidth=Math.max(1,HS*.07);ctx.beginPath();ctx.moveTo(x+HS*.5,y+HS*.2);ctx.lineTo(x+HS*.5,y-HS*.95);ctx.stroke();ctx.fillStyle='#e0622f';ctx.beginPath();ctx.moveTo(x+HS*.5,y-HS*.95);ctx.lineTo(x+HS*1.05,y-HS*.8);ctx.lineTo(x+HS*.5,y-HS*.6);ctx.closePath();ctx.fill();ctx.restore();
  const n=nemById(p.nemHold);if(n)nemBandMark(ctx,{nem:n.id},x,y,HS,now)}}catch(e){}return r}
drawPoi=drawPoi__40;

/* ================= Start ================= */
initTree();

/* ================= Wirtschaft (v28): Proviant, Preise, Schulden, Veredelung, Festung, Kasse ================= */
const DEBT_GRACE=3,FEST_COST=25000;
const SPEC={w:{n:'Waffen'},a:{n:'Rüstungen'},t:{n:'Beigaben'},food:{n:'Proviant'}};
function hashT(T){let h=(S.seed||1)^(T.id*2654435761);h=Math.imul(h^(h>>>15),2246822507);h^=h>>>13;return (h>>>0)/4294967296}
function townEco(T){if(T.pf==null){const r=hashT(T);T.pf=Math.round((.85+r*.35)*100)/100;T.spec=['w','a','t','food'][Math.floor(hashT({id:T.id+977})*4)];T.foodP=T.spec==='food'?2:Math.round(3+r*2)}return T}
const buyPrice=(it,T)=>{townEco(T);return Math.round(px(itemDef(it).price,T)*(T.spec===it.t?.8:1))};
const sellPrice=(it,T)=>{const base=itemDef(it).price*(1+.3*(it.q||0));if(!T)return Math.floor(base*sellRate(T));townEco(T);return Math.floor(base*sellRate(T)*T.pf*(T.spec===it.t?.85:1))};
const foodCap=()=>80+lvlU('quartier')*20+(S.fest?120:0);
const foodDays=()=>S.roster.length?Math.floor((S.food||0)/S.roster.length):99;
function buyFood(T,n){townEco(T);n=Math.max(0,Math.min(n,foodCap()-(S.food||0)));const p=T.foodP;if(S.gold<p)return 0;n=Math.min(n,Math.floor(Math.max(0,S.gold)/p));if(!n)return 0;S.gold-=n*p;S.food=(S.food||0)+n;ecoLog('f',n*p);return n}
function eatDay(notes){if(!S.roster.length)return;const need=S.roster.length;if((S.food||0)>=need){S.food-=need;if(S.hunger){S.hunger=0;notes.push('Die Kompanie isst wieder satt.')}if(foodDays()<=2)notes.push(`Proviant reicht nur noch ${foodDays()} Tage.`)}else{S.food=0;S.hunger=(S.hunger||0)+1;notes.push('Der Proviant ist aus. Hunger drückt auf Moral und Heilung.');if(S.hunger===1)chron('Der Proviant ist aufgebraucht.')}}
function ecoLog(k,v){S.led=S.led||[];let e=S.led[S.led.length-1];if(!e||e.d!==S.day){e={d:S.day,g:S.gold,w:0,f:0};S.led.push(e);if(S.led.length>15)S.led.shift()}e[k]+=v}
function ecoDay(){S.led=S.led||[];if(!S.led.length||S.led[S.led.length-1].d!==S.day){S.led.push({d:S.day,g:S.gold,w:0,f:0});if(S.led.length>15)S.led.shift()}}
const QCOST=[.5,1,1.5],QMAX=3;
const vCost=(k,t,q)=>Math.round(itemDef({t,k}).price*QCOST[q]/5)*5;
function canMeister(T,t){return tsz(T)>=4&&hasG(T,t==='w'?'schmied':'plattner')}
function ecoCards(T){townEco(T);const cap=foodCap(),f=S.food||0;let h=`<div class="card"><div class="card-row"><h3>🍞 Krämer</h3><span class="num muted">${T.foodP} Gold je Portion</span></div><p class="muted" style="font-size:.88rem">Proviant: ${f}/${cap} Portionen, reicht ${foodDays()} Tage. Jeder Söldner isst eine Portion am Tag.</p>
  <div class="card-row"><button data-act="food10" ${S.gold<T.foodP*10||f+10>cap?'disabled':''}>+10 (${T.foodP*10})</button><button data-act="foodfill" ${f>=cap||S.gold<T.foodP?'disabled':''}>Auffüllen (${Math.max(0,cap-f)*T.foodP})</button><button data-act="autofood" class="${S.autoFood!==false?'primary':''}">Auto: ${S.autoFood!==false?'an':'aus'}</button></div></div>`;
  for(const t of['w','a'])if(canMeister(T,t)){const rows=S.roster.filter(m=>m.deployed).map(m=>{const k=t==='w'?m.weapon:m.armor,q=(t==='w'?m.wq:m.aq)||0,d=itemDef({t,k});if(!d||d.natural||(d.price||0)<100)return'';
      return `<div class="card-row"><span>${esc(m.name)}: ${esc(d.name)}${q?' +'+q:''}</span>${q>=QMAX?'<span class="muted">Meisterstück</span>':`<button data-act="veredeln" data-id="${m.id}" data-s="${t}" ${S.gold<vCost(k,t,q)?'disabled':''}>+${q+1} (${vCost(k,t,q)})</button>`}</div>`}).join('');
    h+=`<div class="card"><div class="card-row"><h3>⚒ ${t==='w'?'Meisterschmied':'Meisterplattner'}</h3></div><p class="muted" style="font-size:.88rem">Veredelt ${t==='w'?'Waffen: +10 % Schaden':'Rüstungen: +10 % Schutz'} je Stufe, bis +3. Die Stufe bleibt am Stück, auch beim Tausch.</p>${rows||'<p class="muted">Niemand im Einsatz trägt etwas, das sich lohnt.</p>'}</div>`}
  if(tsz(T)>=5&&hasG(T,'burg')){h+=S.fest?`<div class="card"><div class="card-row"><h3>🏰 Festung</h3></div><p class="muted" style="font-size:.88rem">Die Kompanie hat ein Hauptquartier${S.fest===T.id?' hier':''}: Sold −10 %, +120 Proviantplatz, +10 Leben je Tag.</p></div>`:
    `<div class="card"><div class="card-row"><h3>🏰 Festung erwerben</h3></div><p class="muted" style="font-size:.88rem">Ein eigenes Hauptquartier: Sold −10 %, +120 Proviantplatz, +10 Leben je Tag, Ruhm +50. Einmalig.</p><button class="primary" data-act="festung" ${S.gold<FEST_COST?'disabled':''}>Kaufen (${FEST_COST} Gold)</button></div>`}
  return h}
function ecoAct(act,T,b){if(!T)return false;townEco(T);
  if(act==='food10'){buyFood(T,10);return true}
  if(act==='foodfill'){buyFood(T,foodCap()-(S.food||0));return true}
  if(act==='autofood'){S.autoFood=S.autoFood===false;return true}
  if(act==='veredeln'){const m=S.roster.find(x=>x.id===+b.dataset.id),t=b.dataset.s;if(!m||!canMeister(T,t))return true;const qk=t==='w'?'wq':'aq',k=t==='w'?m.weapon:m.armor,q=m[qk]||0;if(q>=QMAX)return true;const c=vCost(k,t,q);if(S.gold<c)return true;S.gold-=c;m[qk]=q+1;chron(`${itemDef({t,k}).name} von ${m.name} veredelt (+${q+1}).`);return true}
  if(act==='festung'){if(S.fest||S.gold<FEST_COST||tsz(T)<5)return true;S.gold-=FEST_COST;S.fest=T.id;S.renown=(S.renown||0)+50;chron(`Die Kompanie erwirbt eine Festung in ${T.name}.`);return true}
  return false}
function kasseHTML(){const w=wagesPerDay(),led=S.led||[],old=led.find(e=>e.d>=S.day-7)||led[0];const w7=led.filter(e=>e.d>S.day-7).reduce((a,e)=>a+e.w,0),f7=led.filter(e=>e.d>S.day-7).reduce((a,e)=>a+e.f,0);
  const fw=fameWage();
  return `<div class="card kasse"><div class="card-row"><h3>Kasse</h3><span class="num ${S.gold<0?'debt':''}">${S.gold} Gold</span></div>
  <div class="kgrid"><span>Sold je Tag</span><b class="num">${w}${fw?` <small class="muted">(Ruhm +${Math.round(fw*100)} %)</small>`:''}</b>
  <span>Proviant</span><b class="num">${S.food||0} · reicht ${foodDays()} Tage${S.hunger?' · <span class="debt">Hunger!</span>':''}</b>
  ${S.debt?`<span>Schulden</span><b class="num debt">Tag ${S.debt} von ${DEBT_GRACE}, danach gehen Leute</b>`:''}
  ${old?`<span>Letzte 7 Tage</span><b class="num">${old.g} → ${S.gold} (${S.gold-old.g>=0?'+':''}${S.gold-old.g}) · Sold ${w7} · Proviant ${f7}</b>`:''}</div></div>`}

/* v27: Fernwaffen etwas schwächer (-12 % Schaden) */
for(const w of Object.values(WEAPONS))if(w.ranged&&!w._nerf){w.min=Math.round(w.min*.88);w.max=Math.round(w.max*.88);w._nerf=1}
S=load();if(!S)newGame();legSync();ecoMigrate();S.roster.forEach(fixUnknown);(S.towns||[]).forEach(t=>(t.recruits||[]).forEach(fixUnknown));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{W.cc.clear();if(B)B.bg=null});
/* Alte Spielstände auf die wachsende Welt umstellen */
if(S.ox==null){S.ox=0;S.oy=0;S.world.forEach(row=>row.forEach(t=>{t.v=1;delete t.s}));S.home=S.home||{c:S.towns[0].c,r:S.towns[0].r};S.pois=S.pois||[];syncDims();landRecalc();populate(0,0,WC-1,WR-1,true);delete S.land;save()}
ensureVoelker();ensureTowns();ensureStory();syncDims();landRecalc();checkExpand();
function askNewGame(){
  showOverlay(`<span class="label">Neues Spiel</span><h2>Alles neu beginnen?</h2><p>Der aktuelle Spielstand wird gelöscht: Kompanie, Gold, Ruf, Krisen und Chronik. Es wird eine neue Welt erzeugt. Das lässt sich nicht rückgängig machen.</p><div class="dlg-row"><button class="danger" id="ng-yes">Ja, neue Welt erzeugen</button><button id="ng-no">Abbrechen</button></div>`);
  $('ng-no').onclick=closeOverlay;$('ng-no').focus();
  $('ng-yes').onclick=()=>{closeOverlay();B=null;try{retreatArm=false}catch(e){}newGame();showView('world');window.scrollTo({top:0})};
}
$('btn-new').onclick=askNewGame;
async function saveCode(){save();const j=JSON.stringify(S);if(window.CompressionStream){try{const u=new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());let b='';for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return 'SUS2:'+btoa(b)}catch(e){}}return 'SUS1:'+btoa(unescape(encodeURIComponent(j)))}
async function readCode(t){t=(t||'').trim();if(t.startsWith('SUS2:')){if(!window.DecompressionStream)throw new Error('alt');const b=atob(t.slice(5).replace(/\s+/g,''));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);t=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}else if(t.startsWith('SUS1:'))t=decodeURIComponent(escape(atob(t.slice(5).replace(/\s+/g,''))));const o=JSON.parse(t);if(!o||!o.roster||!o.world)throw new Error('kein Spielstand');return o}
function openSaveDlg(){let code='';
  showOverlay(`<span class="label">Spielstand</span><h2>Spielstände</h2>${slotsHTML()}<span class="label">Mitnehmen</span>
    <p>Mit diesem Code kannst du deine Kompanie auf ein anderes Gerät oder in die Handy-App mitnehmen. Kopieren, dort einfügen, fertig.</p>
    <div class="dlg-row"><button class="primary" id="sv-copy">Code kopieren</button>${window.self===window.top?'<button id="sv-file">Als Datei speichern</button>':''}</div>
    <textarea id="sv-out" readonly rows="3" style="width:100%;font-size:.7rem">Code wird erstellt …</textarea>
    <span class="label">Spielstand laden</span><p class="hint">Code einfügen oder Datei wählen. Der aktuelle Stand wird dabei ersetzt.</p>
    <textarea id="sv-in" rows="3" style="width:100%;font-size:.75rem" placeholder="SUS1:..."></textarea>
    <div class="dlg-row"><button id="sv-load">Code laden</button><label class="btn-like"><input type="file" id="sv-pick" accept=".txt,.json,text/plain,application/json" hidden>Datei wählen</label><button id="sv-close">Schließen</button></div><p class="hint" id="sv-msg"></p>`);
  const msg=t=>$('sv-msg').textContent=t;
  saveCode().then(c=>{code=c;if($('sv-out'))$('sv-out').value=c});
  $('sv-close').onclick=closeOverlay;
  slotsWire();
  $('sv-copy').onclick=async()=>{if(!code)code=await saveCode();try{await navigator.clipboard.writeText(code);msg('Kopiert.')}catch(e){$('sv-out').select();msg('Bitte den markierten Text von Hand kopieren.')}};
  if($('sv-file'))$('sv-file').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download='sold-und-stahl-tag'+S.day+'.txt';document.body.appendChild(a);a.click();a.remove();msg('Datei wird gespeichert.')}catch(e){msg('Speichern geht hier nicht. Nutze Code kopieren.')}};
  const apply=async t=>{try{const o=await readCode(t);localStorage.setItem(slotKey(SLOT),JSON.stringify(o));msg('Geladen. Das Spiel startet neu …');setTimeout(()=>location.reload(),400)}catch(e){msg('Das ist kein gültiger Spielstand.')}};
  $('sv-load').onclick=()=>apply($('sv-in').value);
  $('sv-pick').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>apply(r.result);r.readAsText(f)};
}
$('btn-save').onclick=openSaveDlg;
function slotsHTML(){const m=slotMeta();const baks=[];['soldundstahl-bak','soldundstahl-bak2','soldundstahl-bak3'].forEach(k=>{try{const b=JSON.parse(localStorage.getItem(k)||'null');if(b)baks.push({k,slot:b.slot,day:b.day})}catch(e){}});
  const rows=[1,2,3].map(n=>{const has=n===SLOT||!!localStorage.getItem(slotKey(n));const i=m[n];const info=has&&i?`Tag ${i.day} · ${i.gold} Gold · ${i.n} Leute · Ruhm ${i.renown}`:has?'Spielstand vorhanden':'leer';
    return `<div class="card-row" style="margin:.3rem 0"><span><b>Platz ${n}</b>${n===SLOT?' <span class="chip">aktiv</span>':''}<br><small class="muted">${esc(info)}</small></span>${n===SLOT?'':has?`<span style="display:flex;gap:.3rem"><button class="small" data-sl="${n}">Laden</button><button class="small danger" data-sd="${n}">Löschen</button></span>`:`<button class="small" data-sn="${n}">Neues Spiel hier</button>`}</div>`}).join('');
  return `<p class="hint">Gespeichert wird automatisch nach jedem Schritt. Zusätzlich gibt es jeden Morgen eine Sicherung.</p>${rows}${baks.map(bk=>`<div class="card-row"><span class="muted">Sicherung vom Ende des ${bk.day}. Tages (Platz ${bk.slot})</span><button class="small" data-bak="${bk.k}">Sicherung laden</button></div>`).join('')}${errLogHTML()}`}
function slotsWire(){const root=$('overlay-root');
  root.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{save();localStorage.setItem('soldundstahl-slot',b.dataset.sl);location.reload()});
  root.querySelectorAll('[data-sn]').forEach(b=>b.onclick=()=>{save();localStorage.setItem('soldundstahl-slot',b.dataset.sn);localStorage.removeItem(slotKey(+b.dataset.sn));location.reload()});
  root.querySelectorAll('[data-sd]').forEach(b=>{let armed=false;b.onclick=()=>{if(!armed){armed=true;b.textContent='Wirklich löschen?';return}const n=+b.dataset.sd;localStorage.removeItem(slotKey(n));const m=slotMeta();delete m[n];localStorage.setItem('soldundstahl-meta',JSON.stringify(m));openSaveDlg()}});
  document.querySelectorAll('[data-bak]').forEach(btn=>btn.onclick=()=>{try{const b=JSON.parse(localStorage.getItem(btn.dataset.bak));localStorage.setItem(slotKey(b.slot),JSON.stringify(b.s));localStorage.setItem('soldundstahl-slot',b.slot);location.reload()}catch(e){saveFailed(e,'Sicherung laden')}});errLogWire()}
$('b-speed').onclick=()=>{SPEED=SPEED===1?2:SPEED===2?4:1;try{localStorage.setItem('soldundstahl-speed',SPEED)}catch(e){}$('b-speed').textContent='Tempo '+SPEED+'×'};$('b-speed').textContent='Tempo '+SPEED+'×';
$('b-fx').onclick=()=>{FXLOW=!FXLOW;try{localStorage.setItem('soldundstahl-fx',FXLOW?'low':'full')}catch(e){}$('b-fx').textContent=FXLOW?'FX ½':'FX'};$('b-fx').textContent=FXLOW?'FX ½':'FX';
function ecoMigrate(){if(S.food==null){S.food=Math.max(30,S.roster.length*7);}}
function fixUnknown(m){if(!m)return;if(!BGS[m.bg]){const k=m.bg||'unbekannt';BGS[k]=Object.assign({},BGS[Object.keys(BGS)[0]],{name:'Unbekannte Herkunft',race:undefined,volk:undefined});m.bg=k}if(!JOBS[m.job])m.job=Object.keys(JOBS)[0];if(m.weapon&&!WEAPONS[m.weapon])m.weapon=Object.keys(WEAPONS)[0]}
if(S.ver&&S.ver>BUILD)setTimeout(()=>{try{showOverlay('<h2>Neuerer Spielstand</h2><p>Dieser Spielstand stammt aus einer neueren Version des Spiels. Hier fehlen manche Völker oder Inhalte. Bitte in der aktuellen App laden.</p><div class="dlg-actions"><button class="btn primary" onclick="closeOverlay()">Verstanden</button></div>')}catch(e){}},300);
ensureFactions();S.roster.forEach(ensureMerc);(S.towns||[]).forEach(t=>(t.recruits||[]).forEach(ensureMerc));
showView('world');
