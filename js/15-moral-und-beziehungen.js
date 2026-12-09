'use strict';
/* Sold und Stahl – Moral und Beziehungen (Teil 15, Reihenfolge zählt) */
/* ================= Moral und Beziehungen ================= */
const MSTATE=[[80,'Standhaft','#8fc46a'],[45,'Gefasst','#d9d0a0'],[25,'Wankend','#e0a040'],[0,'Flüchtend','#e05a3a']];
const mstate=u=>MSTATE.find(s=>u.morale>=s[0]);
function baseMorale(m){let v=60+traitSum(m,'morale')+tfx(m,'morale')+talBonus(m).mor;if(BGS[m.bg].steady)v+=10;v-=Math.min(30,(S.hunger||0)*10)+Math.min(30,(S.debt||0)*10);return clamp(v,20,100)}
function changeMorale(u,d,why){if(u.foe&&FOES[u.foe]&&FOES[u.foe].fearless)return;
  if(u.dead||u.morale==null)return;const before=mstate(u)[1];
  if(d<0&&u.ref&&BGS[u.ref.bg].steady)d=Math.round(d*.6);
  if(d<0&&(has(u,'unerschuetterlich')||(has(u,'berserker')&&u.hp<u.hpMax*.25)))return;
  if(d<0&&allyNear(u,'vorbild',2))d=Math.round(d/2);
  u.morale=clamp(u.morale+d,u.ref&&BGS[u.ref.bg].steady?30:0,100);
  const after=mstate(u)[1];
  if(after!==before&&B&&u.side==='p'&&after==='Wankend')bsOf(u).waver=1;
  if(after!==before&&B){float(u,after,mstate(u)[2]);addLog(`${u.name} ist ${after.toLowerCase()}${why?' ('+why+')':''}.`,'sys')}
}
const friendsOf=m=>Object.entries(m.rel||{}).filter(([id,v])=>v>=40).map(([id])=>+id);
const rivalsOf=m=>Object.entries(m.rel||{}).filter(([id,v])=>v<=-30).map(([id])=>+id);
function onFall(t,a){
  for(const x of B.units){if(x.dead||x===t)continue;
    if(team(x)===team(t)&&udist(x,t)<=3){let d=t.downed?-10:-15;if(x.ref&&t.ref&&friendsOf(x.ref).includes(t.ref.id)){d-=20}if(x.ref&&allTraits(x.ref).includes('blutdurstig'))d+=5;changeMorale(x,d,t.name+' fällt')}
    if(team(x)!==team(t)&&udist(x,t)<=4){let d=8;if(x.ref&&allTraits(x.ref).includes('blutdurstig'))d+=6;changeMorale(x,d)}}
}
function moraleTurnStart(u){
  const adj=foesOf(u).filter(f=>udist(f,u)===1).length;
  if(adj>=2){if(!pr(u,'kuehn'))changeMorale(u,-5,'umzingelt')}else if(adj===0)changeMorale(u,4);
  if(u.side==='p'&&B.units.some(x=>!x.dead&&x.side==='p'&&x!==u&&x.ref&&BGS[x.ref.bg].moraleAura&&udist(x,u)<=3))changeMorale(u,3);
  if(u.side==='p'&&B.units.some(x=>!x.dead&&x.side==='p'&&x!==u&&isJob(x,'feldscher')&&udist(x,u)<=2))changeMorale(u,3);
}
async function fleeTurn(u){
  B.busy=true;renderPanel();await sleep(D(350));if(!B)return;
  const rm=reach(u),foes=foesOf(u);let best=null,bs=-1e9;
  for(const[k,v]of rm){const[c,r]=unkey(k);const md=Math.min(...foes.map(f=>hdist(f.c,f.r,c,r)));const edge=team(u)!=='p'?c:(COLS-1-c);const s=md*3+edge*(team(u)!=='p'?1:0)-v.cost*.1+(team(u)!=='p'?c*1.5:-c*1.5);if(s>bs){bs=s;best=k}}
  if(best&&rm.get(best).prev){
    const eng=foes.filter(f=>!f.dead&&udist(f,u)===1&&!WEAPONS[f.weapon].ranged);
    for(const f of eng){if(u.dead||!B||B.over)break;addLog(`${f.name} schlägt dem fliehenden ${u.name} nach.`,'hit');float(f,'Nachsetzen!','#e3b866',.8,1);const ap=f.ap;f.fleeAtk=1;await doAttack(f,u,null);f.fleeAtk=0;f.ap=ap;if(!B)return}
    if(!B||B.over)return;if(u.dead){B.busy=false;if(checkEnd())return;endTurn();return}
    await moveAlong(u,pathTo(rm,best),rm.get(best).cost)}
  if(team(u)!=='p'&&(u.c===COLS-1||u.c===0)&&!foesOf(u).some(f=>udist(f,u)===1)){u.dead=true;u.fled=true;addLog(u.name+' flieht vom Schlachtfeld.','kill')}
  else addLog(u.name+' weicht in Panik zurück.','sys');
  B.busy=false;await sleep(D(200));if(B&&!B.over){if(checkEnd())return;endTurn()}
}
function afterBattleRelations(units,notes){
  const ms=units.filter(u=>!u.dead||u.downed).map(u=>u.ref);
  for(let i=0;i<ms.length;i++)for(let j=i+1;j<ms.length;j++){const a=ms[i],b=ms[j];a.rel=a.rel||{};b.rel=b.rel||{};
    const old=a.rel[b.id]||0;let d=3+R(-7,7);
    const shared=a.traits.filter(t=>b.traits.includes(t)).length;d+=shared*4;
    if(a.traits.includes('gierig')||b.traits.includes('gierig'))d-=3;if(a.traits.includes('trinker')&&b.traits.includes('trinker'))d+=5;
    if(a.bg===b.bg)d+=2;
    const nv=clamp(old+d,-100,100);a.rel[b.id]=nv;b.rel[a.id]=nv;
    if(old<40&&nv>=40)notes.push(`${a.name} und ${b.name} sind jetzt Freunde.`);
    if(old>-30&&nv<=-30)notes.push(`${a.name} und ${b.name} können sich nicht ausstehen.`);
  }
}
function relChips(m){const n=id=>{const x=S.roster.find(y=>y.id===id);return x?x.name.split(' ')[0]:null};
  const f=friendsOf(m).map(n).filter(Boolean),r=rivalsOf(m).map(n).filter(Boolean);
  return f.length||r.length?`<div class="injs">${f.map(x=>`<span class="chip rel-f">Freund: ${esc(x)}</span>`).join('')}${r.map(x=>`<span class="chip rel-r">Rivale: ${esc(x)}</span>`).join('')}</div>`:''}
