'use strict';
/* ================= v62: Die Aschenwende – sehr schweres Endspiel =================
   Ab etwa Tag 70 (nach der ersten Krise) erwacht im Glutschlund der Aschenkönig.
   Vier Glutherolde halten je ein Siegel. Erst wenn alle vier gefallen sind, öffnet sich
   der Schlund: drei Kämpfe hintereinander, ohne Rast. Die Aschenflut steigt mit jedem gebrochenen Siegel (js/47, FLUT_NACH_TATEN).
   Nach dem Sieg bleibt der Schlund offen: Abstiege in immer größere Tiefe, ohne Ende.
   Alte Spielstände: S.ash fehlt einfach, bis die Aschenwende beginnt. */

/* --- Gegner (höchstens 6 je Kampf) --- */
Object.assign(FOES,{
  aschenknecht:{name:'Aschenknecht',hp:[92,102],ms:[70,74],rs:[25,30],md:[14,17],rd:[10,13],init:[96,104],weapons:['bartaxt','kriegsflegel','zweihaender'],armors:['spangen','gotisch'],xp:75,fearless:true,ash:1},
  glutschuetze:{name:'Glutschütze',hp:[72,80],ms:[46,50],rs:[72,78],md:[8,11],rd:[14,17],init:[104,112],weapons:['stahlarmbrust','kriegslangbogen'],armors:['brigant'],xp:70,fearless:true,ash:1},
  aschenwaechter:{name:'Aschenwächter',hp:[112,122],ms:[66,70],rs:[20,25],md:[24,28],rd:[26,30],init:[84,90],weapons:['pavese','turmschild'],armors:['gotisch'],xp:85,fearless:true,ash:1},
  glutpriester:{name:'Glutpriester',hp:[66,74],ms:[50,55],rs:[62,66],md:[10,13],rd:[14,16],init:[100,108],weapons:['schleuder'],armors:['waffenrock'],xp:80,fearless:true,ash:1,priest:1},
  brandhund:{name:'Brandhund',hp:[74,82],ms:[70,74],rs:[0,0],md:[16,19],rd:[16,19],init:[132,142],weapons:['biss'],armors:['fell'],ap:12,xp:60,fearless:true,ash:1},
  vaskar:{name:'Vaskar, der Brandvogt',hp:[190,205],ms:[82,86],rs:[35,40],md:[20,23],rd:[18,21],init:[104,110],weapons:['richtschwert'],armors:['gotisch'],xp:350,boss:true,fearless:true,ash:1,herald:'vaskar'},
  morwen:{name:'Morwen, die Aschenseherin',hp:[160,172],ms:[60,64],rs:[84,88],md:[18,21],rd:[24,27],init:[112,118],weapons:['kriegslangbogen'],armors:['spangen'],xp:350,boss:true,fearless:true,ash:1,herald:'morwen'},
  hegemon:{name:'Der Eiserne Hegemon',hp:[230,245],ms:[80,84],rs:[30,34],md:[26,30],rd:[26,30],init:[88,94],weapons:['rabenschnabel'],armors:['prunk'],xp:350,boss:true,fearless:true,ash:1,herald:'hegemon'},
  skell:{name:'Skell, der Seelenfänger',hp:[180,195],ms:[84,88],rs:[30,35],md:[22,25],rd:[20,23],init:[118,124],weapons:['kriegsflegel'],armors:['gotisch'],xp:350,boss:true,fearless:true,ash:1,herald:'skell'},
  aschenkoenig:{name:'Der Aschenkönig',hp:[300,320],ms:[90,95],rs:[45,50],md:[28,32],rd:[28,32],init:[106,112],weapons:['richtschwert'],armors:['prunk'],xp:800,boss:true,fearless:true,ash:1,king:1},
  glutgeborener:{name:'Glutgeborener',hp:[260,280],ms:[88,92],rs:[45,50],md:[26,29],rd:[26,29],init:[108,114],weapons:['bartaxt','richtschwert','kriegsflegel'],armors:['prunk'],xp:600,boss:true,fearless:true,ash:1,king:1},
});
const ASH_HERALDS={
  vaskar:{site:'Glutmal des Brandvogts',foes:['vaskar','aschenknecht','aschenknecht','brandhund','brandhund','glutschuetze'],
    text:'Ein Kreis aus schwarzem Glas, mitten darin ein Mann in glühendem Harnisch. Wer ihm zu nahe kommt, verbrennt. Vaskar sengt jeden, der neben ihm steht, und er steht gern mitten im Gewühl.',
    hint:'Glutaura: verbrennt zu Beginn seines Zuges alle eure Leute im Umkreis von 2 Feldern, Rüstung hilft nicht.'},
  morwen:{site:'Glutmal der Seherin',foes:['morwen','aschenknecht','aschenknecht','glutschuetze','glutschuetze','glutpriester'],
    text:'Asche fällt hier wie Schnee. Eine Frau mit verbundenen Augen singt, und die Toten um sie herum stehen wieder auf. Ihre Pfeile finden ihr Ziel auch ohne Blick.',
    hint:'Ruft jeden zweiten Zug einen gefallenen Diener zurück. Erst sie fällen, sonst endet der Kampf nie.'},
  hegemon:{site:'Glutmal des Hegemons',foes:['hegemon','aschenwaechter','aschenwaechter','aschenknecht','glutschuetze','glutschuetze'],
    text:'Ein Riese in Prunkharnisch, umgeben von Wächtern mit Turmschilden. Solange sie stehen, prallt jeder Schlag an ihm ab.',
    hint:'Unbeugsam: nimmt kaum Schaden, solange einer seiner Aschenwächter lebt.'},
  skell:{site:'Glutmal des Seelenfängers',foes:['skell','aschenknecht','aschenknecht','aschenknecht','brandhund','brandhund'],
    text:'Ketten klirren im Rauch. Skell sammelt die Seelen der Gefallenen, auf beiden Seiten. Jeder Tod macht ihn stärker, und er lässt seine eigenen Leute gern sterben.',
    hint:'Seelenfang: jeder Tote im Kampf, Freund oder Feind, gibt ihm Leben und Wucht. Seine Nähe zehrt an der Moral.'},
};
const ASH_WAVES=[
  {t:'Das Aschentor',foes:()=>['aschenwaechter','aschenwaechter','aschenknecht','aschenknecht','glutschuetze','glutschuetze']},
  {t:'Die Glutgarde',foes:()=>['aschenknecht','aschenknecht','glutpriester','glutpriester','brandhund','brandhund']},
  {t:'Der Thron aus Asche',foes:()=>[S.ash&&S.ash.king?'glutgeborener':'aschenkoenig','aschenwaechter','glutpriester','glutschuetze','aschenknecht']},
];
const ASH_MAXSTAGE=5,ASH_STAGE_DAYS=12;let ASH_MATCH=2.5,ASH_DMG=.012;
/* Diener des Aschenkönigs werden keine Erzfeinde: sie gehören zu ihm */
try{Object.keys(FOES).filter(k=>FOES[k].ash).forEach(k=>NEM_STORY.add(k))}catch(e){}

/* --- Zustand --- */
const ashOn=()=>!!(S&&S.ash);
const ashSite=id=>ashOn()?S.ash.sites.find(s=>s.id===id):null;
const ashSeals=()=>ashOn()?S.ash.sites.filter(s=>s.k!=='schlund'&&s.done).length:0;
const ashSchlund=()=>ashOn()?S.ash.sites.find(s=>s.k==='schlund'):null;
/* Wie stark die Asche ist: Flut-Stufe, Abstiegstiefe und wie oft ein Herold euch schon geschlagen hat */
/* Die Asche misst sich an der Kompanie: Stufe und Talente der sechs Besten */
function ashMatch(){const d=S.roster.filter(m=>m.deployed).sort((a,b)=>(zaehlStufe341(b)+(b.talents||[]).length*.5)-(zaehlStufe341(a)+(a.talents||[]).length*.5)).slice(0,6);if(!d.length)return 0;
  const p=d.reduce((s,m)=>s+zaehlStufe341(m)+(m.talents||[]).length*.5,0)/Math.max(4,d.length);return Math.max(0,Math.round((p-10)*ASH_MATCH))}
function ashBoost(k){if(!ashOn())return 0;const a=S.ash;let b=(a.king?0:(a.stage-1)*5)+(a.depth||0)*8+ashMatch();const h=FOES[k]&&FOES[k].herald;if(h){const s=a.sites.find(x=>x.k===h);if(s)b+=(s.hard||0)*6}return b}
function ashDue(){if(ashOn()||!S.roster.length)return false;return S.day>=110||(S.day>=70&&(S.crisisDone||0)>=1)||(S.day>=50&&(S.renown||0)>=300)}
function ashStart(){
  const P=S.party,taken=[];const ok=(c,r)=>!S.towns.some(t=>hdist(t.c,t.r,c,r)<4)&&!taken.some(q=>hdist(q.c,q.r,c,r)<6)&&!(S.pois||[]).some(p=>p.c===c&&p.r===r);
  const sites=[];let id=1;
  const free=(c,r)=>!S.towns.some(t=>t.c===c&&t.r===r)&&!taken.some(q=>q.c===c&&q.r===r)&&!(S.pois||[]).some(p=>p.c===c&&p.r===r);
  const put=(k,dmin,dmax)=>{const sp=landNear(P.c,P.r,dmin,dmax,ok)||landNear(P.c,P.r,4,dmax+8,free)||landNear(P.c,P.r,2,40,free);if(!sp)return false;taken.push(sp);sites.push({id:id++,k,c:sp.c,r:sp.r,done:false,hard:0});reveal(sp.c,sp.r,1);return true};
  if(!put('schlund',16,24))return false;
  for(const k of Object.keys(ASH_HERALDS))if(!put(k,8,20)){sites.length=0;return false} /* lieber später neu versuchen als ein unerreichbares Siegel */
  S.ash={day0:S.day,stage:1,sites,wave:0,pending:null,king:false,depth:0,best:0,falls:0,runs:0};
  chron('Die Aschenwende beginnt. Der Aschenkönig ist erwacht.');
  S.news={title:'Die Aschenwende',text:'Der Himmel im Osten glüht seit drei Nächten. Aus einem Riss in der Erde, den die Alten den Glutschlund nennen, steigt ein König aus Asche, der vor tausend Jahren begraben wurde. Vier Glutherolde haben je ein Siegel um den Schlund gelegt. Erst wenn alle vier gefallen sind, öffnet sich der Weg zum Thron. Mit jedem Siegel, das fällt, steigt die Aschenflut, und mit ihr die Stärke seiner Diener. Der König wartet. Er hat tausend Jahre gewartet, er kann auch warten, bis ihr bereit seid. Dies ist kein Auftrag für eine gewöhnliche Kompanie. Die Glutmale und der Schlund sind auf der Karte markiert.'};
  for(let i=0;i<2;i++)ashSpawnBand();
  return true}
function ashSpawnBand(){if(!ashOn()||S.ash.king)return;const n0=S.bands.length;const st=S.ash.stage;
  const pool=st>=4?['aschenknecht','aschenknecht','glutschuetze','brandhund','aschenwaechter','glutpriester']:st>=2?['aschenknecht','glutschuetze','brandhund','brandhund','aschenwaechter']:['aschenknecht','brandhund','brandhund','glutschuetze'];
  const foes=pool.slice(0,Math.min(6,3+st));
  spawnBand({name:st>=4?'Aschenheer':'Aschenrotte',foes,loot:[260,420]});const b=S.bands[S.bands.length-1];if(S.bands.length>n0&&b){b.ash=true;b.tier=Math.max(b.tier||0,4);b.foes=foes.slice(0,6)}}
/** Ziel-Stufe der Aschenflut (1..5). Grundform: alle 12 Tage eine Stufe; js/47 ersetzt sie (Flut nur durch Taten). Andere Module dürfen diese Funktion ersetzen. */
function ashFlutStufe(){const a=S.ash;return Math.min(ASH_MAXSTAGE,Math.max(a.stage,1+Math.floor((S.day-a.day0)/ASH_STAGE_DAYS)))}
function ashDay(){
  if(!ashOn()){if(ashDue())ashStart();return}
  const a=S.ash;if(a.king)return;
  const st=ashFlutStufe();
  if(st>a.stage){a.stage=st;chron(`Die Aschenflut steigt: Stufe ${st} von ${ASH_MAXSTAGE}.`);
    S.news={title:`Die Aschenflut steigt (${st} von ${ASH_MAXSTAGE})`,text:st>=ASH_MAXSTAGE?'Die Asche bedeckt das Land. Die Diener des Königs sind so stark wie nie und ziehen in Heeren umher. Stärker werden sie nicht mehr, aber sie warten auch nicht länger.':'Der Himmel wird dunkler. Die Diener des Aschenkönigs werden zäher, schneller und zahlreicher. Mit jedem Siegel, das ihr brecht, wehrt sich der König heftiger. Doch er rührt sich erst, wenn ihr es tut.'}}
  const ashB=S.bands.filter(b=>b.ash).length;if(S.day%3===0&&ashB<2+(a.stage>=3?1:0))ashSpawnBand();
}

/* --- Kampfaufträge --- */
function ashHeraldBattle(s){const H=ASH_HERALDS[s.k];return{title:H.site,place:'',reward:1500+(s.hard||0)*300,foes:H.foes.slice(0,6),event:true,ash:{site:s.id,k:s.k},tier:5,biome:wtile(s.c,s.r).t}}
function ashWaveBattle(w){const s=ashSchlund(),W=ASH_WAVES[w-1];const d=S.ash.king?S.ash.depth||1:0;
  return{title:W.t+(d?` · Tiefe ${d}`:''),place:'',reward:w===3?(S.ash.king?1500*d:6000):600+d*200,foes:W.foes().slice(0,6),event:true,ash:{schlund:true,wave:w,depth:d},tier:6,biome:'huegel',noSetup:false}}

/* --- Einheiten: Asche-Stärke --- */
const unitFromFoe__46_vor=unitFromFoe;
function unitFromFoe__46(k){const u=unitFromFoe__46_vor.apply(this,arguments);try{const f=FOES[k];if(f&&f.ash){const b=ashBoost(k);if(b){u.hp+=b;u.hpMax+=b;u.ms+=b;u.rs+=b;u.md+=Math.round(b/2);u.rd+=Math.round(b/2);u.init+=Math.round(b/3)}
  if(u.elite&&typeof HART!=='undefined'){const E=HART.elite;u.elite=false;u.ms-=E.ms;u.rs-=E.rs;u.md-=E.md;u.rd-=E.rd;u.hp-=E.hp;u.hpMax-=E.hp;u.armor=u.armorMax=ARMORS[u.armorKey].val}
  if(u.vet){u.vet=false;u.hp-=18;u.hpMax-=18;u.ms-=8;u.rs-=8;u.md-=4;u.rd-=4;u.xp=f.xp}
  u.ashDmg=+(1.15+b*ASH_DMG).toFixed(2);u.armor=u.armorMax=Math.round(u.armorMax*(1+b/120));
  u.ashK=f.herald||(f.king?'king':f.priest?'priest':null);u.morale=100;u.name=f.name}}catch(e){errLog&&errLog('aschenwende',String(e),'unitFromFoe__46')}return u}
unitFromFoe=unitFromFoe__46;

/* --- Fähigkeiten im Kampf --- */
function ashHurt(t,dmg,src,why){if(!t||t.dead)return;t.hp-=dmg;float(t,'−'+dmg,'#ff7a3c',.95);
  if(t.hp>0)return;t.hp=0;
  if(t.side==='p'&&t.ref){const die=45;if(R(1,100)>die){t.downed=true;bsOf(t).downed=1;const inj=addInjury(t.ref,'heavy');(B.injLog=B.injLog||[]).push(`${t.name} niedergestreckt (${why}): ${inj?inj.name:'überlebt'}`);addLog(`${t.name} bricht zusammen (${why}).`,'kill')}else addLog(`${t.name} verbrennt (${why}).`,'kill')}
  t.dead=true;t.deathT=performance.now();try{onFall(t,src)}catch(e){}}
const ashFoesOf=u=>B.units.filter(x=>!x.dead&&team(x)!==team(u));
const ashFriends=u=>B.units.filter(x=>!x.dead&&x!==u&&team(x)===team(u));
function ashFreeNear(u){const out=[];for(const[c,r]of neighbors(u.c,u.r)){const t=tileAt(c,r);if(t&&t.t!=='fels'&&!unitAt(c,r))out.push([c,r])}if(out.length)return pick(out);return nemFreeSpot?nemFreeSpot(u):null}
async function ashTurn(u){const k=u.ashK;if(!k)return false;const st=u.ashSt||(u.ashSt={n:0,souls:0});st.n++;const hpf=u.hp/u.hpMax;
  if(k==='priest'){const w=ashFriends(u).filter(x=>udist(x,u)<=4&&x.hp<x.hpMax*.85).sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax)[0];
    if(w){const h=Math.min(w.hpMax-w.hp,24);w.hp+=h;w.armor=Math.min(w.armorMax,w.armor+15);float(w,'+'+h+' Glut','#ffb27a',.95,1);addLog(`${u.name} gießt Glut in die Wunden von ${w.name}: +${h} Leben.`,'sys');await sleep(D(350))}}
  if(k==='vaskar'){const ps=ashFoesOf(u).filter(x=>udist(x,u)<=2);const dmg=9+2*(S.ash?S.ash.stage:1);
    if(ps.length){float(u,'Glutaura!','#ff5a1f',1.1,1);addLog(`Vaskars Glut sengt ${ps.length} Gegner in seiner Nähe.`,'hit');for(const p of ps)ashHurt(p,dmg,u,'Glutaura');await sleep(D(450));if(checkEnd())return true}}
  if(k==='morwen'){st.rev=st.rev||0;if(st.n%2===0&&st.rev<3){const dead=B.units.filter(x=>x.dead&&!x.fled&&x.side===u.side&&x.foe&&!FOES[x.foe].boss);const d=dead[dead.length-1];
    if(d){let sp=unitAt(d.c,d.r)?ashFreeNear(d):[d.c,d.r];if(sp){d.dead=false;d.downed=false;[d.c,d.r]=sp;d.hp=Math.round(d.hpMax*.5);d.armor=Math.round(d.armorMax*.5);d.morale=100;st.rev++;
      if(!B.order.includes(d))B.order.push(d);float(d,'erhebt sich','#c08ae0',1,1);addLog(`Morwen singt. ${d.name} steht aus der Asche wieder auf.`,'sys');await sleep(D(450))}}}}
  if(k==='skell'){const deaths=B.units.filter(x=>x.dead&&x!==u).length;if(deaths>st.souls){const nw=deaths-st.souls;st.souls=deaths;const g=nw*12;u.hp=Math.min(u.hpMax+60,u.hp+g);u.hpMax=Math.max(u.hpMax,u.hp);u.ms+=3*nw;u.md+=2*nw;
      float(u,`Seelenfang +${nw}`,'#9ad2ff',1.05,1);addLog(`Skell verschlingt ${nw} Seele${nw>1?'n':''}: +${g} Leben, härtere Schläge.`,'sys');await sleep(D(400))}
    const ps=ashFoesOf(u).filter(x=>x.side==='p'&&udist(x,u)<=3);ps.forEach(x=>changeMorale(x,-8,'Seelenfänger'))}
  if(k==='king'){
    if(!st.p2&&hpf<=.5){st.p2=1;u.armor=u.armorMax;u.apMax+=2;u.ap+=2;float(u,'Die Krone glüht!','#ff5a1f',1.2,1);addLog('Die Krone des Aschenkönigs glüht auf. Seine Rüstung schließt sich, er wird schneller.','sys');
      const al=B.units.filter(x=>!x.dead&&team(x)===team(u)).length;for(let i=0;i<Math.min(1,6-al);i++){const sp=ashFreeNear(u);if(!sp)break;const x=unitFromFoe('aschenknecht');x.side=u.side;[x.c,x.r]=sp;B.units.push(x);B.order.push(x)}
      await sleep(D(500))}
    if(!st.p3&&hpf<=.25){st.p3=1;u.ashRage=1;float(u,'Letzte Glut!','#ff3b1f',1.25,1);addLog('Der Aschenkönig brennt lichterloh. Eure Leute weichen vor der Hitze zurück.','sys');B.units.filter(x=>!x.dead&&x.side==='p').forEach(x=>changeMorale(x,-20,'Letzte Glut'));await sleep(D(450))}
    if(u.ashRage){const h=Math.min(u.hpMax-u.hp,12);if(h>0){u.hp+=h;float(u,'+'+h,'#ffb27a',.9)}}
    const ps=ashFoesOf(u).filter(x=>x.side==='p');if(ps.length){B.units.forEach(x=>{x.ashMark=false});const t=ps.slice().sort((a,b)=>(b.ref?b.ref.lvl:0)-(a.ref?a.ref.lvl:0)||b.hp-a.hp)[0];t.ashMark=true;
      float(t,'Brandmal','#ff7a3c',1,1);addLog(`Der Aschenkönig brennt ${t.name} sein Mal ein. Wer gebrandmarkt ist, nimmt ein Drittel mehr Schaden.`,'sys');await sleep(D(350))}}
  return false}

/* --- Einhänge-Schichten --- */
const runAI__46_vor=runAI;
async function runAI__46(u){if(u&&u.ashK&&B&&!B.over&&!u.dead){let gone=false;try{gone=await ashTurn(u)}catch(e){errLog&&errLog('aschenwende',String(e),'ashTurn')}if(gone||!B||B.over||u.dead)return}
  return runAI__46_vor.apply(this,arguments)}
runAI=runAI__46;
const applyDamage__46_vor=applyDamage;
function applyDamage__46(t,D0,w){try{if(B&&t){const a=LEG_ATK;
    if(t.ashK==='hegemon'&&B.units.some(x=>!x.dead&&x.foe==='aschenwaechter'&&team(x)===team(t))){D0=Math.max(1,Math.round(D0*.3));if(!t.ashHint){t.ashHint=1;setTimeout(()=>B&&float(t,'Unbeugsam!','#9cc3d8',1,1),D(200));addLog('Der Hegemon steht unter dem Schutz seiner Wächter. Erst sie, dann er.','sys')}}
    if(t.ashMark)D0=Math.round(D0*1.3);
    if(a&&a.ashDmg&&a.side!=='p')D0=Math.round(D0*a.ashDmg);
    if(a&&a.ashRage)D0=Math.round(D0*1.3);
    if(a&&a.ashK==='skell'&&a.ashSt)D0=Math.round(D0*(1+.05*Math.min(10,a.ashSt.souls)))}}catch(e){}
  return applyDamage__46_vor.call(this,t,D0,w)}
applyDamage=applyDamage__46;

/* Kampfbeginn: Hinweis auf die Eigenheit des Herolds */
const startBattle__46_vor=startBattle;
function startBattle__46(contract){const r=startBattle__46_vor.apply(this,arguments);try{if(B&&contract&&contract.ash){const a=contract.ash;
  if(a.k)addLog('Glutherold: '+ASH_HERALDS[a.k].hint,'sys');
  if(a.schlund)addLog(`Glutschlund, Kampf ${a.wave} von 3. Keine Rast zwischen den Kämpfen.`+(a.wave===3&&!S.ash.king?' Der Aschenkönig brandmarkt jede Runde euren Besten, glüht bei halbem Leben auf und rast im letzten Viertel.':''),'sys');
  if(S.ash&&!S.ash.king&&S.ash.stage>1)addLog(`Aschenflut Stufe ${S.ash.stage}: alle Diener des Königs sind stärker.`,'sys');
  renderPanel()}}catch(e){errLog&&errLog('aschenwende',String(e),'startBattle__46')}return r}
startBattle=startBattle__46;

/* Kampfende: Aschenwunden, Siegel, Wellen, Lohn */
const finishBattle__46_vor=finishBattle;
function finishBattle__46(outcome){const c=B&&B.contract;let extra=[];
  try{if(c&&c.ash&&outcome==='win'){for(const u of B.units.filter(x=>x.side==='p'&&x.dead&&x.downed)){if(Math.random()<.3){u.downed=false;extra.push(`${u.name} erliegt einer Aschenwunde.`)}}}}catch(e){errLog&&errLog('aschenwende',String(e),'aschenwunde')}
  try{if(c&&c.ash&&S.ash)ashResult(c,outcome,extra)}catch(e){errLog&&errLog('aschenwende',String(e),'ashResult')}
  const r=finishBattle__46_vor.apply(this,arguments);
  try{if(extra.length){const ul=document.querySelector('#overlay-root .dialog ul');if(ul)ul.insertAdjacentHTML('beforeend',extra.map(t=>`<li style="color:#ffb27a">${esc(t)}</li>`).join(''))}}catch(e){}
  return r}
finishBattle=finishBattle__46;
function ashTitle(m,t){if(!m.ptitle)m.ptitle=t;bioAdd(m,`Trägt seit Tag ${S.day} den Namen „${t}“.`)}
function ashResult(c,outcome,lines){const a=S.ash,x=c.ash;
  if(x.site){const s=ashSite(x.site);if(!s)return;
    if(outcome==='win'){s.done=S.day;S.renown=(S.renown||0)+40;giveLegendary(lines);const n=ashSeals();
      lines.push(`Das Siegel von ${FOES[s.k].name} ist gebrochen (${n} von 4). Ruhm +40.`);chron(`${FOES[s.k].name} ist gefallen. Siegel ${n} von 4 gebrochen.`);
      if(n>=4){lines.push('Alle vier Siegel sind gebrochen. Der Glutschlund steht offen.');S.news={title:'Der Schlund steht offen',text:'Das letzte Siegel zerspringt. Die Erde bebt bis in die Städte. Der Weg zum Thron des Aschenkönigs ist frei: drei Kämpfe in die Tiefe, ohne Rast dazwischen. Wer umkehrt, muss von vorn beginnen.'}}}
    else{s.hard=(s.hard||0)+1;a.falls++;lines.push(`${FOES[s.k].name} lacht euch nach. Die Niederlage nährt die Glut: beim nächsten Mal ist er stärker.`)}
    return}
  if(x.schlund){
    if(outcome==='win'&&x.wave<3){a.wave=x.wave;a.pending={wave:x.wave+1};lines.push(`Kampf ${x.wave} von 3 im Schlund gewonnen. Es gibt keine Rast. Der nächste Kampf wartet.`);return}
    if(outcome==='win'&&x.wave===3){a.wave=0;a.pending=null;a.runs++;
      if(!a.king){a.king=S.day;a.depth=1;a.best=0;S.renown=(S.renown||0)+120;giveLegendary(lines);giveLegendary(lines);S.bands=S.bands.filter(b=>!b.ash);
        const alive=B.units.filter(u=>u.side==='p'&&!u.dead&&u.ref).map(u=>u.ref);alive.forEach(m=>ashTitle(m,'Glutbrecher'));
        lines.push('Der Aschenkönig ist gefallen! Ruhm +120. Die Überlebenden tragen fortan den Namen „Glutbrecher“.','Der Schlund bleibt offen. Wer will, steigt tiefer hinab: jede Tiefe härter als die vorige.');
        chron('Der Aschenkönig ist gefallen. Die Aschenwende ist vorüber.');S.news={title:'Die Asche erkaltet',text:'Der Aschenkönig zerfällt auf seinem Thron. Seine Diener sinken in sich zusammen, der Himmel klart auf. Doch der Schlund schließt sich nicht. Aus der Tiefe dringt noch immer Glut, und manche sagen, dort unten warte noch mehr. Wer sich traut, kann tiefer hinabsteigen.'}}
      else{const d=a.depth;a.best=Math.max(a.best||0,d);a.depth=d+1;S.renown=(S.renown||0)+20+d*5;if(d%2===0||Math.random()<.35)giveLegendary(lines);
        lines.push(`Tiefe ${d} bezwungen. Bester Abstieg: Tiefe ${a.best}. Die nächste Tiefe ist härter.`);chron(`Der Glutschlund ist bis Tiefe ${d} bezwungen.`)}
      return}
    a.wave=0;a.pending=null;a.falls++;lines.push(outcome==='retreat'?'Ihr flieht aus dem Schlund. Der Abstieg ist verloren und beginnt beim nächsten Mal von vorn.':'Der Schlund hat euch verschlungen. Der Abstieg ist verloren.')}
}

/* --- Weltkarte: Tag, Ankunft, Anzeige --- */
const crisisDay__46_vor=crisisDay;
function crisisDay__46(){const r=crisisDay__46_vor.apply(this,arguments);try{ashDay()}catch(e){errLog&&errLog('aschenwende',String(e),'ashDay')}return r}
crisisDay=crisisDay__46;
const ashSiteHere=()=>ashOn()?S.ash.sites.find(s=>s.c===S.party.c&&s.r===S.party.r&&!(s.k!=='schlund'&&s.done)):null;
const travContact__46_vor=travContact;
function travContact__46(){try{const s=ashSiteHere();if(s&&s.met!==S.day+':'+S.hours)return{ashSite:s.id}}catch(e){}return travContact__46_vor.apply(this,arguments)}
travContact=travContact__46;
const openTrav__46_vor=openTrav;
function openTrav__46(x){if(x&&x.ashSite!=null)return ashSiteDialog(ashSite(x.ashSite));return openTrav__46_vor.apply(this,arguments)}
openTrav=openTrav__46;
async function ashSiteDialog(s){if(!s)return null;s.met=S.day+':'+S.hours;const a=S.ash;
  const fl=a.king?'':` Aschenflut: Stufe ${a.stage} von ${ASH_MAXSTAGE}.`;
  if(s.k!=='schlund'){const H=ASH_HERALDS[s.k];
    const o=await poiDialog({label:'Glutmal · Siegel '+(ashSeals()+1)+' von 4',name:H.site},`${esc(H.text)}<br><br><b>${esc(H.hint)}</b>${s.hard?`<br>Er hat euch schon ${s.hard}× zurückgeworfen und ist dadurch stärker geworden.`:''}${esc(fl)}`,[
      {t:'Angreifen (sehr schwerer Kampf)',go:1},{t:'Weiterziehen',go:0}]);
    return o&&o.go?ashHeraldBattle(s):null}
  const n=ashSeals();
  if(n<4&&!a.king){await poiDialog({label:'Der Glutschlund',name:'Versiegelt'},`Ein Riss in der Erde, aus dem roter Rauch steigt. Vier Siegel aus schwarzem Glas versperren den Weg, ${n} davon sind gebrochen. Erst wenn alle vier Glutherolde gefallen sind, öffnet sich der Schlund.${esc(fl)}`,[{t:'Weiterziehen',go:0}]);return null}
  const d=a.king?a.depth:0;
  const o=await poiDialog({label:a.king?`Der Glutschlund · Tiefe ${d}`:'Der Glutschlund',name:a.king?'Tiefer hinab':'Der Weg zum Thron'},
    (a.king?`Tiefe ${d}. Jede Tiefe ist härter als die vorige. Bisher bezwungen: Tiefe ${a.best||0}.`:'Stufen aus Basalt führen hinab. Unten wartet der Aschenkönig mit seiner Garde.')+' Drei Kämpfe hintereinander, ohne Rast. Wunden bleiben, wer fällt, bleibt liegen. Wer umkehrt, beginnt von vorn.',
    [{t:a.king?`Abstieg in Tiefe ${d} beginnen`:'Abstieg beginnen',go:1},{t:'Weiterziehen',go:0}]);
  if(!o||!o.go)return null;a.wave=0;return ashWaveBattle(1)}
/* Zwischen den Kämpfen im Schlund: weiter oder umkehren */
function ashPendingCheck(){if(!ashOn()||!S.ash.pending||B||document.querySelector('#overlay-root .overlay'))return;const w=S.ash.pending.wave;
  showOverlay(`<span class="label">Der Glutschlund · Kampf ${w} von 3</span><h2>${esc(ASH_WAVES[w-1].t)}</h2><p>Hinter euch schließt sich der Rauch. Es gibt keine Rast: Wunden bleiben, wie sie sind. Wer jetzt umkehrt, gibt den Abstieg verloren.</p>
    <p class="muted">${S.roster.filter(m=>m.deployed).map(m=>`${esc(m.name.split(' ')[0])} ${m.hp}/${eff(m).hpMax}`).join(' · ')}</p>
    <div class="dlg-col"><button class="primary" id="ash-go">Weiter hinab</button><button id="ash-back">Umkehren (Abstieg verloren)</button></div>`);
  $('ash-go').onclick=()=>{closeOverlay();S.ash.pending=null;save();startBattle(ashWaveBattle(w))};
  $('ash-back').onclick=()=>{closeOverlay();S.ash.pending=null;S.ash.wave=0;S.ash.falls++;chron('Die Kompanie kehrt aus dem Glutschlund um.');save();renderWorld()}}
const showView__46_vor=showView;
function showView__46(v){const r=showView__46_vor.apply(this,arguments);try{if(v==='world'&&ashOn()&&S.ash.pending)setTimeout(ashPendingCheck,60)}catch(e){}return r}
showView=showView__46;
const nemWorldCard__46_vor=nemWorldCard;
function nemWorldCard__46(){let h=nemWorldCard__46_vor.apply(this,arguments)||'';try{if(ashOn())h=ashCard()+h}catch(e){}return h}
nemWorldCard=nemWorldCard__46;
function ashCard(){const a=S.ash,sch=ashSchlund();
  const seals=a.sites.filter(s=>s.k!=='schlund').map(s=>`<div class="card-row"><span>${s.done?'✓ ':''}${esc(FOES[s.k].name)}</span><span class="num muted">${s.done?'gefallen':travelLabel(S.party,s)}</span></div>`).join('');
  return `<div class="card ash-card"><span class="label" style="color:#ffb27a">${a.king?'Der offene Schlund':`Die Aschenwende · Flut ${a.stage} von ${ASH_MAXSTAGE}`}</span>
    <h3>${a.king?`Tiefe ${a.depth} wartet`:`Siegel ${ashSeals()} von 4`}</h3>
    ${a.king?`<p class="muted">Der Aschenkönig ist gefallen (Tag ${a.king}). Bester Abstieg: Tiefe ${a.best||0}.</p>`:seals}
    ${sch?`<p class="num">Glutschlund ${travelLabel(S.party,sch)} entfernt${!a.king&&ashSeals()<4?' (versiegelt)':''}</p>`:''}</div>`}
const drawClash__46_vor=drawClash;
function drawClash__46(ctx,now,HS){const r=drawClash__46_vor.apply(this,arguments);try{if(ashOn())for(const s of S.ash.sites){if(!wtile(s.c,s.r).v)continue;if(s.k!=='schlund'&&s.done)continue;
  const[x,y]=wcenter(s.c,s.r),pr=.5+.5*Math.sin(now/300+s.id),sz=HS*(s.k==='schlund'?.7:.5);
  rr(ctx,x,y,HS*(s.k==='schlund'?2:1.4),HS*(s.k==='schlund'?1.4:1),`rgba(255,90,20,${.22+pr*.22})`,'rgba(255,90,20,0)',0,0);
  ctx.fillStyle='#14100e';ctx.strokeStyle='#070809';ctx.lineWidth=1;ctx.beginPath();
  if(s.k==='schlund'){ctx.ellipse(x,y+sz*.4,sz*1.3,sz*.55,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=`rgba(255,${80+pr*60|0},20,.9)`;ctx.beginPath();ctx.ellipse(x,y+sz*.4,sz*.8,sz*.28,0,0,7);ctx.fill()}
  else{ctx.moveTo(x-sz*.5,y+sz*.7);ctx.lineTo(x-sz*.18,y-sz*1.9);ctx.lineTo(x+sz*.18,y-sz*1.9);ctx.lineTo(x+sz*.5,y+sz*.7);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=`rgba(255,${90+pr*80|0},30,${.6+pr*.4})`;ctx.beginPath();ctx.arc(x,y-sz*.9,sz*.2,0,7);ctx.fill()}}}catch(e){}return r}
drawClash=drawClash__46;
{const st=document.createElement('style');st.textContent=`.ash-card{box-shadow:0 0 0 1px #070809,0 0 0 2px #a8481e;background:linear-gradient(180deg,#2b1710,#1c1210)}.ash-card h3{color:#ffcf9a}`;document.head.appendChild(st)}
