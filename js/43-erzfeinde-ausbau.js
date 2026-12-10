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
  try{for(const u of B.units.filter(x=>x.nem!=null&&x.side!=='p')){const n=nemById(u.nem);if(!n||!n.alive)continue;nemTakeWeapon(n,u);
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
