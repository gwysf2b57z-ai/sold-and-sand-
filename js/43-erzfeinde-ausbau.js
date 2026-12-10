/* ================= v60: Erzfeinde Ausbau =================
   Eigene Kampffähigkeiten, Anpassung an die Taktik der Kompanie, Waffe des Gefallenen.
   Baut auf js/40 (v53/v54) auf. Alte Spielstände: alles wird bei Bedarf nachgetragen. */
const NEM_ABIL={
  schlachtruf:{n:'Schlachtruf',d:'Erster Zug: Gefolge in der Nähe +15 Moral, +6 Angriff',beast:0},
  schrecken:{n:'Schreckensruf',d:'Erster Zug: eure Leute in der Nähe −15 Moral',beast:1},
  gift:{n:'Giftklinge',d:'Treffer vergiften: 3 Züge lang Schaden',beast:0},
  rauch:{n:'Rauchpulver',d:'Verschwindet bei wenig Leben sicher vom Schlachtfeld',beast:0},
  verstaerkung:{n:'Verstärkung',d:'Ruft ab Runde 3 oder bei halbem Leben zwei Kämpfer herbei',beast:1},
  wut:{n:'Wutausbruch',d:'Bei wenig Leben +3 AP und +25 % Nahkampfschaden',beast:1}};
const NEM_ADAPT={
  pavese:{n:'Pavesen gegen Schützen',d:'Das ganze Gefolge hat +15 Fernabwehr'},
  speere:{n:'Speerwall gegen Nahkämpfer',d:'Das ganze Gefolge hat +8 Nahabwehr und +5 Nahkampf'},
  brecher:{n:'Rüstungsbrecher',d:'Das Gefolge zerschlägt Rüstung 25 % schneller'},
  kopfjagd:{n:'Kennt eure Besten',d:'Das Gefolge geht gezielt auf euren stärksten Söldner los'},
  flanke:{n:'Flankenläufer',d:'Das Gefolge ist schneller: +12 Initiative'}};
const nemAbilCount=n=>n.rank>=5?3:n.rank>=4?2:n.rank>=2?1:0;
function nemAbilSync(n){if(!n)return;n.abil=n.abil||[];const want=nemAbilCount(n);
  while(n.abil.length<want){const o=Object.keys(NEM_ABIL).filter(k=>!n.abil.includes(k)&&(!n.beast||NEM_ABIL[k].beast));if(!o.length)break;const k=pick(o);n.abil.push(k);nemMem(n,`Lernte eine neue Kampfweise: ${NEM_ABIL[k].n}.`)}}
const nemHasA=(u,k)=>!!(u&&u.nemAbil&&u.nemAbil.includes(k));

/* --- Waffe des Gefallenen --- */
function nemTakeWeapon(n,u){const P=B.units.filter(x=>x.side==='p'&&x.ref);for(const s of(u.slain||[])){const p=P.find(x=>x.ref.id===s.id);if(!p||!(p.dead&&!p.downed))continue;
  const k=p.ref.weapon,w=WEAPONS[k];if(!w||w.natural||n.beast)continue;n.trophy={k,q:p.ref.wq||0,owner:p.ref.name,d:S.day};n.weapon=k;nemMem(n,`Nahm ${w.name} von ${p.ref.name} an sich und trägt die Waffe seither.`)}}
function nemTrophyBack(n,lines){const t=n.trophy;if(!t||!WEAPONS[t.k])return;const it={t:'w',k:t.k};if(t.q)it.q=t.q;S.stash.push(it);n.trophy=null;
  lines&&lines.push(`Ihr holt ${itemName(it)} von ${t.owner} zurück, mit eingraviertem Namen.`);chron(`${WEAPONS[t.k].name} von ${t.owner} ist zurück in der Kompanie.`);}

/* --- Taktik lernen --- */
function nemLearn(n){const P=B.units.filter(x=>x.side==='p');if(!P.length)return;n.adapt=n.adapt||[];if(n.adapt.length>=3)return;
  const rng=P.filter(x=>WEAPONS[x.weapon]&&WEAPONS[x.weapon].ranged).length/P.length,arm=P.reduce((s,x)=>s+(x.armorMax||0),0)/P.length,ini=P.reduce((s,x)=>s+(x.init||0),0)/P.length;
  const score={pavese:rng>=.34?rng*3:0,speere:rng<=.34?(1-rng)*2:0,brecher:arm>=80?arm/50:0,kopfjagd:P.some(x=>x.ref&&x.ref.lvl>=8)?1.2:0,flanke:ini>=110?1:0};
  const k=Object.keys(score).filter(k=>score[k]>0&&!n.adapt.includes(k)).sort((a,b)=>score[b]-score[a])[0];if(!k)return;
  n.adapt.push(k);nemMem(n,`Hat aus dem Kampf gelernt: ${NEM_ADAPT[k].n}.`);return k}
function nemApplyAdapt(){const lead=B.units.filter(u=>u.nem!=null&&!u.dead);const done=new Set();B.nemAdapt=B.nemAdapt||[];
  for(const u of lead){const n=nemById(u.nem);if(!n||!(n.adapt||[]).length)continue;
    for(const k of n.adapt){if(done.has(k))continue;done.add(k);B.nemAdapt.push(k);
      for(const x of B.units)if(!x.dead&&team(x)===team(u)){if(k==='pavese')x.rd+=15;if(k==='speere'){x.md+=8;x.ms+=5}if(k==='flanke')x.init+=12}
      addLog(`${n.name} hat gelernt: ${NEM_ADAPT[k].n}.`,'sys')}}}

/* --- Fähigkeiten im Kampf --- */
function nemFreeSpot(near){const cols=[COLS-1,COLS-2,COLS-3];const out=[];for(const c of cols)for(let r=0;r<ROWS;r++){const t=tileAt(c,r);if(t&&t.t!=='fels'&&!unitAt(c,r))out.push([c,r])}
  if(near)out.sort((a,b)=>hdist(a[0],a[1],near.c,near.r)-hdist(b[0],b[1],near.c,near.r));return out[0]}
function nemReinforce(u,n){const fl=nemFollowers(n.foe);let k=0;for(let i=0;i<2;i++){const sp=nemFreeSpot(u);if(!sp)break;const x=unitFromFoe(pick(fl));x.side=u.side;[x.c,x.r]=sp;B.units.push(x);k++;fxDust&&fxDust(...center(x.c,x.r))}
  if(k){addLog(`${u.name} ruft Verstärkung: ${k} Kämpfer stoßen dazu.`,'sys');float(u,'Verstärkung!','#e0622f',1,1)}}
async function nemAbilTurn(u){const n=nemById(u.nem);if(!n)return false;const used=u.nemUsed||(u.nemUsed={});const hp=u.hp/u.hpMax;
  if(nemHasA(u,'rauch')&&!used.rauch&&hp<.4){used.rauch=1;u.dead=true;u.fled=true;addLog(`${u.name} wirft Rauchpulver und verschwindet.`,'kill');float(u,'Rauchpulver!','#c9c3b4',1,1);
    B.busy=true;renderPanel();setTimeout(()=>{if(!B||B.over)return;B.busy=false;advance()},D(900));return true}
  if(nemHasA(u,'schlachtruf')&&!used.ruf){used.ruf=1;const al=B.units.filter(x=>!x.dead&&x!==u&&team(x)===team(u)&&udist(x,u)<=4);al.forEach(x=>{x.morale=Math.min(100,(x.morale||50)+15);x.ms+=6;x.rs+=6});
    float(u,'Schlachtruf!','#e0622f',1.05,1);addLog(`${u.name} brüllt einen Schlachtruf. ${al.length} Kämpfer fassen neuen Mut.`,'sys');await sleep(D(450))}
  if(nemHasA(u,'schrecken')&&!used.schreck){used.schreck=1;const ps=B.units.filter(x=>!x.dead&&team(x)==='p'&&udist(x,u)<=3);ps.forEach(x=>changeMorale(x,-15,'Schreckensruf'));
    float(u,n.beast?'Grausiges Heulen!':'Schreckensruf!','#c08ae0',1.05,1);addLog(`${u.name}: ${n.beast?'Ein Heulen, das durch Mark und Bein geht.':'Ein Ruf, der euren Leuten das Blut gefrieren lässt.'}`,'sys');await sleep(D(450))}
  if(nemHasA(u,'verstaerkung')&&!used.verst&&(B.round>=3||hp<.6)){used.verst=1;nemReinforce(u,n);renderPanel();await sleep(D(450))}
  if(nemHasA(u,'wut')&&hp<.45){if(!used.wut){used.wut=1;u.ap+=3;float(u,'Wutausbruch!','#ff5a3c',1.1,1);addLog(`${u.name} gerät in rasende Wut.`,'sys');await sleep(D(350))}u.frenzy=true}
  return false}

/* --- Einhänge-Schichten --- */
const runAI__43_vor=runAI;
async function runAI__43(u){if(u&&u.nem!=null&&B&&!B.over&&!u.dead){let gone=false;try{gone=await nemAbilTurn(u)}catch(e){errLog&&errLog('erzfeinde',String(e),'nemAbilTurn')}if(gone||!B||B.over)return}
  return runAI__43_vor.apply(this,arguments)}
runAI=runAI__43;
const nemUnit__43_vor=nemUnit;
function nemUnit__43(n,base){nemAbilSync(n);const u=nemUnit__43_vor.apply(this,arguments);u.nemAbil=(n.abil||[]).slice();if(n.trophy&&n.trophy.k===u.weapon)u.wq=n.trophy.q||0;if(nemHasA(u,'gift'))u.nemGift=4+n.rank;return u}
nemUnit=nemUnit__43;
const nemGain__43_vor=nemGain;
function nemGain__43(n){const r=nemGain__43_vor.apply(this,arguments);try{if(n&&n.alive)nemAbilSync(n)}catch(e){}return r}
nemGain=nemGain__43;
const nemBattleStart__43_vor=nemBattleStart;
function nemBattleStart__43(){try{if(B&&B.units){nemApplyAdapt();for(const u of B.units.filter(x=>x.nem!=null)){const n=nemById(u.nem);if(n&&n.trophy&&u.weapon===n.trophy.k)addLog(`${u.name} trägt die Waffe von ${n.trophy.owner}.`,'sys')}}}catch(e){errLog&&errLog('erzfeinde',String(e),'nemApplyAdapt')}
  return nemBattleStart__43_vor.apply(this,arguments)}
nemBattleStart=nemBattleStart__43;
const nemAfter__43_vor=nemAfter;
function nemAfter__43(outcome){const learned=[];
  try{for(const u of B.units.filter(x=>x.nem!=null&&x.side==='e')){const n=nemById(u.nem);if(!n||!n.alive)continue;nemTakeWeapon(n,u);
    if(!u.dead||u.fled||outcome!=='win'){const k=nemLearn(n);if(k)learned.push(`${n.name} hat aus diesem Kampf gelernt: ${NEM_ADAPT[k].n}. Beim nächsten Mal wird es schwerer.`)}}}catch(e){errLog&&errLog('erzfeinde',String(e),'nemAfter__43')}
  let h=nemAfter__43_vor.apply(this,arguments);
  try{const T=[];for(const u of B.units.filter(x=>x.nem!=null)){const n=nemById(u.nem);if(n&&n.alive&&n.trophy&&n.trophy.d===S.day&&!T.includes(n))T.push(n)}
    const extra=[...learned,...T.map(n=>`${n.name} hat die Waffe von ${n.trophy.owner} genommen und wird sie gegen euch führen.`)];
    if(extra.length){const li=extra.map(l=>`<li>${esc(l)}</li>`).join('');h=h?h.replace('</ul></div>',li+'</ul></div>'):`<div class="nem-res"><span class="label">Erzfeinde</span><ul>${li}</ul></div>`}}catch(e){}
  return h}
nemAfter=nemAfter__43;
const nemEnd__43_vor=nemEnd;
function nemEnd__43(n,fate){const r=nemEnd__43_vor.apply(this,arguments);try{if(n.trophy&&!/Seiten/.test(fate||''))nemTrophyBack(n,null)}catch(e){}return r}
nemEnd=nemEnd__43;
const nemChips__43_vor=nemChips;
function nemChips__43(n){let h=nemChips__43_vor.apply(this,arguments);try{nemAbilSync(n);const a=(n.abil||[]).map(k=>`<span class="chip nem-a" title="${esc(NEM_ABIL[k].d)}">✦ ${esc(NEM_ABIL[k].n)}</span>`).join('');
  const l=(n.adapt||[]).map(k=>`<span class="chip nem-l" title="${esc(NEM_ADAPT[k].d)}">Gelernt: ${esc(NEM_ADAPT[k].n)}</span>`).join('');
  const t=n.trophy&&WEAPONS[n.trophy.k]?`<span class="chip nem-t" title="Erlegt ihn, um die Waffe zurückzuholen">Trägt ${esc(WEAPONS[n.trophy.k].name)} von ${esc(n.trophy.owner)}</span>`:'';
  if(a||l||t)h=h.replace(/<\/div>$/,a+l+t+'</div>')}catch(e){}return h}
nemChips=nemChips__43;
const applyDamage__43_vor=applyDamage;
function applyDamage__43(t,D0,w){const a=LEG_ATK;if(a&&a.side!=='p'&&B&&(B.nemAdapt||[]).includes('brecher')&&w)w={...w,armor:w.armor*1.25};const r=applyDamage__43_vor.call(this,t,D0,w);
  try{if(a&&a.nemGift&&r.hp>0&&t.hp>0&&!(t.dots||[]).some(d=>d.name==='Gift')){(t.dots=t.dots||[]).push({dmg:a.nemGift,turns:3,name:'Gift',src:a});setTimeout(()=>B&&float(t,'vergiftet','#9ad24a',.85),D(300))}}catch(e){}return r}
applyDamage=applyDamage__43;
const targetValue__43_vor=targetValue;
function targetValue__43(u,t){const v=targetValue__43_vor.apply(this,arguments);try{if(B&&(B.nemAdapt||[]).includes('kopfjagd')&&u.side!=='p'&&t&&t.ref){const top=Math.max(...B.units.filter(x=>x.side==='p'&&x.ref&&!x.dead).map(x=>x.ref.lvl));if(t.ref.lvl===top)return v*1.3+4}}catch(e){}return v}
targetValue=targetValue__43;
{const st=document.createElement('style');st.textContent=`.chip.nem-a{color:#ffb27a;box-shadow:inset 0 0 0 1px #a8481e}.chip.nem-l{color:#9fc6e0;box-shadow:inset 0 0 0 1px #3e6480}.chip.nem-t{color:#f3d68a;box-shadow:inset 0 0 0 1px #7a6230}`;document.head.appendChild(st)}

/* ================= v61: Rangordnung, Racheakte, Entführung, Zweikampf, Hass, Gespräch, Buch der Feinde ================= */
const nemLord=n=>{const l=n&&nemById(n.lord);return l&&l.alive&&!l.captive?l:null};
const nemIsWarlord=n=>!!n&&n.alive&&ensureNem().list.some(o=>o.alive&&o.lord===n.id);
const nemMercById=id=>S.roster.find(m=>m.id===id)||null;

/* --- 1: Rangordnung --- */
function nemHierarchy(){const free=nemFree().filter(n=>n.hold==null||true);
  for(const n of free)if(n.lord!=null&&!nemLord(n))n.lord=null;
  const lords=free.filter(n=>n.rank>=4&&n.lord==null);if(!lords.length)return;
  for(const n of free){if(n.lord!=null||n.rank>=4||nemIsWarlord(n)||Math.random()>.12)continue;const L=pick(lords);if(L===n)continue;
    n.lord=L.id;nemMem(n,`Schwor ${nemFull(L)} die Gefolgschaft.`);nemMem(L,`${nemFull(n)} dient jetzt unter dem eigenen Banner.`);if(n.met||n.heard)chron(`${nemFull(n)} dient jetzt dem Kriegsherrn ${nemFull(L)}.`)}}
function nemSuccession(L,notes){const vas=ensureNem().list.filter(n=>n.alive&&!n.captive&&n.lord===L.id);vas.forEach(v=>v.lord=null);if(!vas.length)return;
  if(vas.length===1){const h=vas[0];nemGain(h,6,notes,'Erbe des Kriegsherrn');nemMem(h,`Übernahm nach dem Fall von ${nemFull(L)} dessen Gefolgschaft.`);notes&&notes.push(`${nemFull(h)} tritt das Erbe von ${L.name} an und wird stärker.`);return}
  vas.sort((a,b)=>(b.rank+Math.random()*2)-(a.rank+Math.random()*2));const w=vas[0];nemGain(w,6,notes,'gewann den Nachfolgekampf');
  for(const v of vas.slice(1)){if(Math.random()<.35){v.alive=false;v.died=S.day;v.fate=`Im Nachfolgekampf durch ${w.name} getötet`;nemMem(v,v.fate+'.');if(v.band!=null)S.bands=S.bands.filter(b=>b.id!==v.band);v.band=null}else{v.lord=w.id;nemMem(v,`Unterwarf sich ${nemFull(w)} nach dem Nachfolgekampf.`)}}
  nemMem(w,`Gewann den Kampf um das Erbe von ${nemFull(L)}.`);const t=`Nach dem Fall von ${L.name} kämpfen die Hauptleute um die Macht. ${nemFull(w)} geht als neuer Anführer hervor.`;
  notes?notes.push(t):chron(t);if(!S.news&&!B)S.news={title:'Kampf um das Erbe',text:t+' Wer unterlag, ist tot oder hat sich unterworfen.'}}

/* --- 3: Racheakte --- */
function nemRevenge(n){if(n.met<1||!['groll','verachtung'].includes(n.mood)||Math.random()>.035+.01*n.rank)return;const P=S.party,acts=[];
  const towns=S.towns.filter(t=>(S.rep[t.faction]||0)>=25&&hdist(t.c,t.r,P.c,P.r)<=22&&!(t.raided>S.day-8)&&!(t.c===P.c&&t.r===P.r));if(towns.length)acts.push('stadt');
  const trav=(S.trav||[]).filter(x=>x.k==='m'&&x.friend&&!x.halt);if(trav.length)acts.push('haendler');
  const dorf=(S.pois||[]).filter(p=>p.type==='dorf'&&!p.burnt&&hdist(p.c,p.r,P.c,P.r)<=18);if(dorf.length)acts.push('dorf');if(!acts.length)return;
  const a=pick(acts);let t='';
  if(a==='stadt'){const T=pick(towns);T.raided=S.day;T.recruits=(T.recruits||[]).slice(0,1);T.contracts=(T.contracts||[]).slice(0,Math.max(1,(T.contracts||[]).length-2));changeRep(T.faction,-4);t=`${nemFull(n)} hat die Umgebung von ${T.name} geplündert, weil man dort euer Wappen ehrt. In der Taverne sitzt kaum noch jemand, das Anschlagbrett ist halb leer.`}
  if(a==='haendler'){const x=pick(trav);x.gone=true;S.trav=S.trav.filter(y=>!y.gone);t=`Der ${x.name}, der euch Freundschaftspreise gab, wurde von den Leuten von ${nemFull(n)} überfallen. Vom Händler fehlt jede Spur.`}
  if(a==='dorf'){const p=pick(dorf);p.burnt=S.day;t=`${nemFull(n)} hat ${p.name} niedergebrannt, um euch zu treffen. Für einige Zeit gibt es dort nichts mehr zu holen.`}
  n.bounty+=40;nemGain(n,1,null,'Racheakt');nemMem(n,t.replace(nemFull(n),'').trim());chron(t);if(!S.news)S.news={title:'Ein Racheakt',text:t+` Das Kopfgeld auf ${n.name} steigt auf ${n.bounty} Gold.`}}

/* --- 4: Entführung --- */
const NEM_KID_DAYS=10;
function nemKidnapPlan(outcome){B.nemKid=[];const P=B.units.filter(x=>x.side==='p'&&x.ref&&x.downed);if(!P.length)return[];const lines=[];
  for(const u of B.units.filter(x=>x.nem!=null&&x.side==='e')){const n=nemById(u.nem);if(!n||!n.alive||n.beast||n.hostage)continue;
    const ok=outcome==='win'?u.fled:!u.dead||u.fled;if(!ok||Math.random()>.4)continue;const p=P.find(x=>!B.nemKid.some(k=>k.m===x.ref));if(!p)break;
    if(outcome==='loss'){p.dead=false}B.nemKid.push({n,m:p.ref});lines.push(`${p.ref.name} lag am Boden und wurde von ${n.name} verschleppt! Ihr habt ${NEM_KID_DAYS} Tage, um ${n.name} zu stellen.`)}
  return lines}
function nemKidnapApply(){for(const k of B&&B.nemKid||[]){const{n,m}=k;if(!S.roster.includes(m))continue;S.roster=S.roster.filter(x=>x!==m);m.deployed=false;n.hostage={m,d:S.day};
  bioAdd(m,`Wurde von ${nemFull(n)} verschleppt.`);nemMem(n,`Verschleppte ${m.name}.`);let bd=n.band!=null&&S.bands.find(x=>x.id===n.band);if(!bd)bd=nemSpawnBand(n,true);if(bd){bd.hunt=false;reveal(bd.c,bd.r,2);n.tracked=S.day}
  chron(`${m.name} wurde von ${nemFull(n)} verschleppt.`)}if(B)B.nemKid=[]}
function nemFreeHostage(n,lines){const h=n.hostage;if(!h)return;n.hostage=null;const m=h.m;m.hp=Math.max(1,Math.round(eff(m).hpMax*.4));m.deployed=false;S.roster.push(m);bioAdd(m,`Wurde aus der Gewalt von ${nemFull(n)} befreit.`);
  const t=`${m.name} ist befreit und zurück in der Kompanie.`;lines?lines.push(t):chron(t)}
function nemHostageDay(n){const h=n.hostage;if(!h)return;if(n.band!=null){const bd=S.bands.find(x=>x.id===n.band);if(bd&&(S.day-h.d)%3===0){n.tracked=S.day;reveal(bd.c,bd.r,1)}}else if(!n.captive&&n.hold==null)nemSpawnBand(n,true);
  if(S.day-h.d>=NEM_KID_DAYS){n.hostage=null;n.kills.push(h.m.name);nemMem(n,`Ließ ${h.m.name} hinrichten, weil niemand kam.`);chron(`${h.m.name} wurde von ${nemFull(n)} hingerichtet. Die Frist ist verstrichen.`);
    if(!S.news)S.news={title:'Zu spät',text:`Ein Bote bringt das Wappen von ${h.m.name} zurück, blutverschmiert. ${nemFull(n)} hat Wort gehalten.`};S.roster.forEach(m=>bioAdd(m,`Trauerte um ${h.m.name}, verschleppt und hingerichtet von ${nemFull(n)}.`))}
  else if(S.day-h.d===NEM_KID_DAYS-3&&!S.news)S.news={title:'Die Zeit läuft ab',text:`Noch drei Tage, dann stirbt ${h.m.name}. ${nemFull(n)} ist auf der Karte markiert.`}}

/* --- 7: Persönlicher Hass --- */
function nemHateOf(m,n){m.nemHate=m.nemHate||{};if(!m.nemHate[n.id]){const tr=allTraits(m);let r=tr.includes('mutig')||tr.includes('blutdurstig')?.85:tr.includes('feige')?.2:.6;m.nemHate[n.id]=Math.random()<r?'rache':'albtraum';
  bioAdd(m,m.nemHate[n.id]==='rache'?`Schwört Rache an ${nemFull(n)}.`:`Wird von Albträumen über ${nemFull(n)} heimgesucht.`)}return m.nemHate[n.id]}
function nemHateApply(){for(const u of B.units.filter(x=>x.nem!=null&&!x.dead)){const n=nemById(u.nem);if(!n||n.rival==null)continue;const p=B.units.find(x=>x.side==='p'&&x.ref&&x.ref.id===n.rival);if(!p)continue;
  const h=nemHateOf(p.ref,n);if(h==='rache'){p.ms+=10;p.rs+=10;p.nemRage=n.id;p.morale=Math.min(100,p.morale+10);addLog(`${p.name} brennt auf Rache an ${n.name}.`,'sys')}else{p.morale=Math.max(10,p.morale-12);p.md-=5;p.rd-=5;addLog(`${p.name} wird beim Anblick von ${n.name} bleich. Die Albträume kehren zurück.`,'sys')}}}
function nemHateEnd(n,killerId){for(const m of S.roster){if(!m.nemHate||!m.nemHate[n.id])continue;const h=m.nemHate[n.id];delete m.nemHate[n.id];
  if(m.id===killerId){m.nemTitles=m.nemTitles||[];m.nemTitles.push(`Bezwinger von ${n.name}`);if(!m.ptitle)m.ptitle=`Bezwinger von ${n.name}`;bioAdd(m,`Hat ${nemFull(n)} eigenhändig erschlagen.${h==='albtraum'?' Die Albträume sind vorbei.':' Die Rache ist vollbracht.'}`)}
  else bioAdd(m,h==='albtraum'?`Schläft wieder ruhig, seit ${nemFull(n)} nicht mehr lebt.`:`${nemFull(n)} ist tot, doch nicht durch die eigene Hand.`)}}

/* --- 5: Zweikampf --- */
function nemDuelSim(a,b){const log=[];const w=x=>{const k=WEAPONS[x.weapon];return k&&!k.ranged?k:{min:12,max:22}};let ha=a.hp,hb=b.hp;
  for(let i=0;i<8&&ha>a.hpMax*.3&&hb>b.hpMax*.3;i++){const[x,y,hx]=i%2?[b,a,'b']:[a,b,'a'];const ch=clamp(Math.round(x.ms-y.md*1.2),15,90);const hit=R(1,100)<=ch;
    if(hit){const W=w(x);const d=Math.max(4,Math.round(R(W.min,W.max)*(1+.1*(x.wq||0))-(y.armor||0)*.08));if(hx==='a')hb-=d;else ha-=d;log.push(`${x.name.split(' ')[0]} trifft (${d})`)}else log.push(`${x.name.split(' ')[0]} verfehlt`)}
  const aw=ha/a.hpMax>=hb/b.hpMax;a.hp=Math.max(1,Math.round(ha));b.hp=Math.max(1,Math.round(hb));return{aw,log}}
function nemDuelUI(u,n){const p=B.units.find(x=>x.side==='p'&&x.ref&&x.ref.id===n.rival&&!x.dead);if(!p)return'';
  return `<div class="nem-talk"><p><b>${esc(n.name)}</b> zeigt mit der Waffe auf <b>${esc(p.name)}</b>: „Du und ich. Allein. Jetzt.“</p><div class="dlg-row"><button data-nd="ja">Zweikampf annehmen</button><button data-nd="nein">Ablehnen</button></div></div>`}
function nemDuelDo(yes,u,n,box){const p=B.units.find(x=>x.side==='p'&&x.ref&&x.ref.id===n.rival&&!x.dead);if(!p)return;
  if(!yes){B.units.filter(x=>x.side==='p'&&!x.dead).forEach(x=>changeMorale(x,-6,'Zweikampf abgelehnt'));u.morale=Math.min(100,u.morale+10);n.mood='verachtung';nemMem(n,`Forderte ${p.name} heraus. Die Kompanie lehnte ab.`);box.innerHTML=`<p>${esc(n.name)} lacht laut. Eure Leute senken die Köpfe.</p>`;return}
  const r=nemDuelSim(p,u);const win=r.aw;const our=B.units.filter(x=>team(x)==='p'&&!x.dead),their=B.units.filter(x=>team(x)===team(u)&&!x.dead);
  (win?our:their).forEach(x=>x.morale=Math.min(100,(x.morale||50)+15));(win?their:our).forEach(x=>changeMorale(x,-15,'Zweikampf verloren'));
  const t=win?`${p.name} gewinnt den Zweikampf! ${n.name} taumelt blutend zurück.`:`${n.name} gewinnt den Zweikampf. ${p.name} kann sich kaum noch halten.`;addLog(t,'sys');
  nemMem(n,win?`Verlor einen Zweikampf gegen ${p.name}.`:`Besiegte ${p.name} im Zweikampf.`);bioAdd(p.ref,win?`Gewann einen Zweikampf gegen ${nemFull(n)}.`:`Unterlag ${nemFull(n)} im Zweikampf.`);if(!win)nemGain(n,1,null,'Zweikampf');
  box.innerHTML=`<p class="muted" style="font-size:.85rem">${r.log.map(esc).join(' · ')}</p><p><b>${esc(t)}</b></p>`}

/* --- 8: Gespräch vor dem Kampf --- */
const nemBribe=n=>60+n.rank*40,nemToll=n=>40+n.rank*30;
function nemTalkUI(u,n){const c=B.contract||{};const b=[];if(c.bandId)b.push(`<button data-nt="zoll" ${S.gold<nemToll(n)?'disabled':''}>Wegzoll zahlen <span class="num">${nemToll(n)}</span></button>`);
  b.push(`<button data-nt="spott">Verspotten</button>`);if(!n.beast){b.push(`<button data-nt="geld" ${S.gold<nemBribe(n)?'disabled':''}>Bestechen <span class="num">${nemBribe(n)}</span></button>`);if(n.rank<=3)b.push(`<button data-nt="seite">Seitenwechsel anbieten</button>`)}
  return `<div class="nem-talk"><span class="label">Vor dem Kampf</span><div class="dlg-row" style="flex-wrap:wrap;gap:.4rem">${b.join('')}</div></div>`}
function nemTalkDo(k,u,n,box){const say=t=>{box.innerHTML=`<p>${t}</p>`};
  if(k==='zoll'){const g=nemToll(n);if(S.gold<g)return;S.gold-=g;n.mood='verachtung';n.bounty+=20;nemMem(n,`Kassierte ${g} Gold Wegzoll von der Kompanie.`);const bd=S.bands.find(x=>x.id===(B.contract||{}).bandId);if(bd)bd.cool=6;chron(`Ihr zahlt ${nemFull(n)} ${g} Gold Wegzoll.`);
    closeOverlay();B=null;showView('world');save();return}
  if(k==='spott'){u.md-=10;u.rd-=10;u.ms+=5;u.morale=Math.min(100,u.morale+5);n.mood='groll';nemMem(n,'Wurde von der Kompanie verspottet.');addLog(`${u.name} schäumt vor Wut und wird unvorsichtig.`,'sys');say(`Euer Spott trifft. ${esc(n.name)} brüllt vor Wut und wird unvorsichtig: −10 Abwehr, aber +5 Angriff.`);return}
  if(k==='geld'){const g=nemBribe(n);if(S.gold<g)return;const ch={ehrgeiz:.7,furcht:.8,verachtung:.4,groll:.12}[n.mood]||.3;
    if(Math.random()<ch){S.gold-=g;u.dead=true;u.fled=true;u.nemBribed=1;B.units.filter(x=>team(x)===team(u)&&!x.dead).forEach(x=>x.morale=Math.max(5,x.morale-15));nemMem(n,`Nahm ${g} Gold und ließ das eigene Gefolge im Stich.`);addLog(`${u.name} nimmt das Gold und zieht ab. Das Gefolge ist fassungslos.`,'sys');say(`${esc(n.name)} wiegt den Beutel, grinst und verschwindet. Das Gefolge bleibt verunsichert zurück.`)}
    else{u.morale=Math.min(100,u.morale+10);say(`„Gold? Von euch?“ ${esc(n.name)} spuckt aus. Das Angebot macht alles nur schlimmer.`)}return}
  if(k==='seite'){const ch=({ehrgeiz:.4,furcht:.45,verachtung:.12,groll:.05}[n.mood]||.1)-(n.kills.length?.15:0);
    if(Math.random()<ch){u.side='a';u.name='Verbündet: '+u.name;n.turned=1;B.units.filter(x=>x.side==='e'&&!x.dead).forEach(x=>changeMorale(x,-15,'Verrat'));nemMem(n,'Wechselte vor dem Kampf die Seiten.');addLog(`${n.name} wechselt die Seiten und kämpft für die Kompanie!`,'sys');say(`${esc(n.name)} dreht sich um und hebt die Waffe gegen das eigene Gefolge. Nach dem Kampf wartet ${esc(n.name)} im Reiter „Erzfeinde“ auf euer Angebot.`)}
    else{u.morale=Math.min(100,u.morale+8);n.mood='groll';say(`${esc(n.name)} lacht nur. „Eher fresse ich meinen Schild.“`)}return}}

/* --- Einhängen --- */
const nemBattleStart__43b_vor=nemBattleStart;
function nemBattleStart__43b(){try{if(B&&B.units)nemHateApply();
  for(const u of B.units.filter(x=>x.nem!=null&&!x.dead)){const n=nemById(u.nem),L=n&&nemLord(n);if(L){u.ms+=4;u.md+=3;u.morale=Math.min(100,u.morale+5);addLog(`${u.name} kämpft unter dem Banner von ${nemFull(L)}.`,'sys')}if(n&&n.hostage)addLog(`${n.name} hält ${n.hostage.m.name} gefangen.`,'sys')}}catch(e){errLog&&errLog('erzfeinde',String(e),'nemBattleStart__43b')}
  const r=nemBattleStart__43b_vor.apply(this,arguments);
  try{const go=$('nem-go');if(go&&B&&!B.over){const u=B.units.find(x=>x.nem!=null&&x.side==='e'&&!x.dead),n=u&&nemById(u.nem);if(n){const box=document.createElement('div');box.className='nem-talkwrap';
      let h='';if(!n.beast&&n.rival!=null&&Math.random()<(n.mood==='groll'?.55:.35))h+=nemDuelUI(u,n);h+=nemTalkUI(u,n);box.innerHTML=h;go.parentNode.insertBefore(box,go);
      box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const area=b.closest('.nem-talk');if(b.dataset.nd)nemDuelDo(b.dataset.nd==='ja',u,n,area);if(b.dataset.nt){box.querySelectorAll('[data-nt]').forEach(x=>x.disabled=true);nemTalkDo(b.dataset.nt,u,n,area)}renderPanel&&B&&renderPanel()})}}}catch(e){errLog&&errLog('erzfeinde',String(e),'nemTalk')}
  return r}
nemBattleStart=nemBattleStart__43b;
const nemAfter__43b_vor=nemAfter;
function nemAfter__43b(outcome){let pre=[];const dead0=new Set(ensureNem().list.filter(n=>!n.alive).map(n=>n.id));
  try{pre=nemKidnapPlan(outcome)}catch(e){errLog&&errLog('erzfeinde',String(e),'nemKidnapPlan')}
  const turned=B.units.filter(x=>x.nem!=null&&x.side==='a');
  let h=nemAfter__43b_vor.apply(this,arguments);const post=[...pre];
  try{for(const u of turned){const n=nemById(u.nem);if(!n||!n.alive)continue;if(outcome==='win'){n.captive={d:S.day,v:1};n.band=null;post.push(`${n.name} hat für euch gekämpft und wartet im Reiter „Erzfeinde“ auf euer Angebot. Anwerben gelingt sicher.`)}else{n.turned=0;n.mood='verachtung'}}
    for(const u of B.units.filter(x=>x.nem!=null)){const n=nemById(u.nem);if(!n)continue;
      if(n.hostage&&outcome==='win'&&(!n.alive||n.captive||u.dead))nemFreeHostage(n,post);
      if(!n.alive&&!dead0.has(n.id)){n.succDone=1;nemHateEnd(n,u.killedBy);if(nemIsWarlord(n)||ensureNem().list.some(o=>o.lord===n.id))nemSuccession(n,post);if(n.hostage)nemFreeHostage(n,post)}}
    if(post.length){const li=post.map(l=>`<li>${esc(l)}</li>`).join('');h=h?h.replace('</ul></div>',li+'</ul></div>'):`<div class="nem-res"><span class="label">Erzfeinde</span><ul>${li}</ul></div>`}}catch(e){errLog&&errLog('erzfeinde',String(e),'nemAfter__43b')}
  return h}
nemAfter=nemAfter__43b;
const finishBattle__43_vor=finishBattle;
function finishBattle__43(){const b=B;const r=finishBattle__43_vor.apply(this,arguments);try{const keep=B;B=b;nemKidnapApply();B=keep;save()}catch(e){errLog&&errLog('erzfeinde',String(e),'nemKidnapApply')}return r}
finishBattle=finishBattle__43;
const nemEnd__43b_vor=nemEnd;
function nemEnd__43b(n,fate){const lord=nemIsWarlord(n);const r=nemEnd__43b_vor.apply(this,arguments);try{if(n.hostage)nemFreeHostage(n,null);nemHateEnd(n,null);if(lord)nemSuccession(n,null)}catch(e){}return r}
nemEnd=nemEnd__43b;
const nemDay__43_vor=nemDay;
function nemDay__43(){const r=nemDay__43_vor.apply(this,arguments);try{const dead=ensureNem().list.filter(n=>!n.alive&&!n.succDone&&n.died>=S.day-1);
  for(const L of dead){L.succDone=1;if(ensureNem().list.some(o=>o.alive&&o.lord===L.id))nemSuccession(L,null)}
  nemHierarchy();for(const n of nemFree()){nemHostageDay(n);if(n.hold==null)nemRevenge(n)}}catch(e){errLog&&errLog('erzfeinde',String(e),'nemDay__43')}return r}
nemDay=nemDay__43;
const openPoi__43_vor=openPoi;
async function openPoi__43(p){if(p&&p.type==='dorf'&&p.burnt&&S.day-p.burnt<10){return poiDialog({label:'Dorf · niedergebrannt',name:p.name},'Verkohlte Balken, ein leerer Brunnen. Die Überlebenden sind fortgezogen. In einigen Tagen kehren vielleicht ein paar zurück.',[{t:'Weiterziehen'}]).then(()=>null)}
  if(p&&p.burnt&&S.day-p.burnt>=10)p.burnt=null;return openPoi__43_vor.apply(this,arguments)}
openPoi=openPoi__43;
const applyDamage__43b_vor=applyDamage;
function applyDamage__43b(t,D0,w){const a=LEG_ATK;if(a&&a.nemRage!=null&&t&&t.nem===a.nemRage)D0=Math.round(D0*1.1);return applyDamage__43b_vor.call(this,t,D0,w)}
applyDamage=applyDamage__43b;
const storyHTML__43_vor=storyHTML;
function storyHTML__43(m){const h=storyHTML__43_vor.apply(this,arguments);try{const l=Object.entries(m.nemHate||{}).map(([id,k])=>{const n=nemById(+id);return n&&n.alive?`<p><span class="label" style="color:${k==='rache'?'#e0622f':'#9fb3c8'}">${k==='rache'?'Rachsucht':'Albträume'}</span> ${esc(nemFull(n))} · ${k==='rache'?'+10 Angriff und +10 % Schaden gegen ihn':'−12 Moral und −5 Abwehr, wenn er mitkämpft'}</p>`:''}).join('');
  const t=(m.nemTitles||[]).length?`<p class="muted">Titel: ${m.nemTitles.map(esc).join(', ')}</p>`:'';return l||t?`<div class="nem-merc">${l}${t}</div>`+h:h}catch(e){return h}}
storyHTML=storyHTML__43;

/* --- 10: Buch der Feinde --- */
function nemChronicle(n){const m=n.mem||[];if(!m.length)return'';const first=m[0],last=m[m.length-1];
  const mid=m.slice(1,-1).filter(x=>/Erschlug|Besiegte|Aufgestiegen|Pakt|Besetzte|Verschleppte|Nahm|gelernt|Gefolgschaft|Zweikampf|niedergebrannt|überfallen/.test(x.t)).slice(-6);
  return `<p>${esc(n.story||'')}</p><p>Am Tag ${first.d} begann es: ${esc(first.t)}</p>${mid.map(x=>`<p>Tag ${x.d}: ${esc(x.t)}</p>`).join('')}<p>${n.alive?'Bis heute':'Am Ende, Tag '+last.d}: ${esc(last.t)}</p><p class="muted">${n.alive?'':`Kopfgeld zuletzt ${n.bounty} Gold. Höchster Rang: ${esc(nemRankN(n))}.`}</p>`}
function nemNetSVG(){const L=nemVisible().filter(n=>n.alive);if(L.length<2&&!L.some(n=>n.rival!=null))return'';
  const merc=[...new Set(L.map(n=>n.rival).filter(id=>id!=null&&nemMercById(id)))];const W=360,H=Math.max(260,40+26*Math.max(L.length,merc.length)),cx=W/2;
  const pos={};L.forEach((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/L.length,rr=Math.min(110,H/2-40);pos['n'+n.id]=[cx-40+Math.cos(a)*rr*.75,H/2+Math.sin(a)*rr]});
  merc.forEach((id,i)=>pos['m'+id]=[W-38,30+i*(H-60)/Math.max(1,merc.length-1||1)]);
  let e='';for(const n of L){const p=pos['n'+n.id];const al=nemById(n.ally);if(al&&pos['n'+al.id]&&n.id<al.id){const q=pos['n'+al.id];e+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#e0622f" stroke-dasharray="4 3" stroke-width="1.5"/>`}
    const lo=nemLord(n);if(lo&&pos['n'+lo.id]){const q=pos['n'+lo.id];e+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#e3b866" stroke-width="2"/>`}
    if(n.rival!=null&&pos['m'+n.rival]){const q=pos['m'+n.rival];e+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#9fb3c8" stroke-width="1" opacity=".7"/>`}}
  let nd='';for(const n of L){const[x,y]=pos['n'+n.id],wl=nemIsWarlord(n);nd+=`<circle cx="${x}" cy="${y}" r="${7+n.rank*1.6}" fill="${wl?'#e3b866':'#e0622f'}" stroke="#1a110a" stroke-width="1.5"/><text x="${x}" y="${y+18+n.rank*1.6}" text-anchor="middle" font-size="13" fill="#f0d9b0">${esc(n.name)}${wl?' ♛':''}${n.hostage?' ⛓':''}</text>`}
  for(const id of merc){const[x,y]=pos['m'+id],m=nemMercById(id);nd+=`<rect x="${x-6}" y="${y-6}" width="12" height="12" fill="#80a8bf"/><text x="${x-10}" y="${y+4}" text-anchor="end" font-size="13" fill="#cfe0ea">${esc(m.name.split(' ')[0])}</text>`}
  return `<div class="card nem-net"><span class="label">Netz der Feinde</span><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Beziehungen der Erzfeinde">${e}${nd}</svg><p class="hint"><span style="color:#e3b866">━</span> dient dem Kriegsherrn ♛ · <span style="color:#e0622f">┅</span> Pakt · <span style="color:#9fb3c8">━</span> Rivale in eurer Kompanie · ⛓ hält Geisel</p></div>`}
const nemPane__43_vor=nemPane;
function nemPane__43(){let h=nemPane__43_vor.apply(this,arguments);try{const net=nemNetSVG();if(net)h=h.replace('<div class="grid-cards">',net+'<div class="grid-cards">')}catch(e){}return h}
nemPane=nemPane__43;
const nemCard__43_vor=nemCard;
function nemCard__43(n){let h=nemCard__43_vor.apply(this,arguments);try{const x=[];const L=nemLord(n);if(L)x.push(`Dient dem Kriegsherrn <b>${esc(nemFull(L))}</b>.`);
  const v=ensureNem().list.filter(o=>o.alive&&o.lord===n.id);if(v.length)x.push(`<b>Kriegsherr</b> über ${v.map(o=>esc(o.name)).join(', ')}.`);
  if(n.hostage)x.push(`<span style="color:#f0a08a">Hält <b>${esc(n.hostage.m.name)}</b> gefangen · noch ${Math.max(0,NEM_KID_DAYS-(S.day-n.hostage.d))} Tage</span>`);
  if(x.length)h=h.replace('<div class="nem-rank"',`<p class="nem-rv">${x.join('<br>')}</p><div class="nem-rank"`);
  if((n.mem||[]).length>=3)h=h.replace(/<details><summary class="label" style="cursor:pointer">Erinnerungen/,`<details><summary class="label" style="cursor:pointer">Ausführliche Chronik</summary><div class="nem-chron">${nemChronicle(n)}</div></details><details><summary class="label" style="cursor:pointer">Erinnerungen`)}catch(e){}return h}
nemCard=nemCard__43;
{const st=document.createElement('style');st.textContent=`.nem-talk{margin:.6rem 0;padding:.5rem .6rem;border:1px solid #4a2a1a;background:rgba(224,98,47,.05)}.nem-talk p{margin:.2rem 0 .4rem}.nem-net svg{display:block;max-width:420px;margin:.3rem auto}.nem-chron p{margin:.25rem 0;font-size:.9rem}`;document.head.appendChild(st)}
