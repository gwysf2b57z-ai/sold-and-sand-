'use strict';
/* Sold und Stahl – Laufbahn-Eigenheiten und Bewährungsproben (Teil 6, Reihenfolge zählt) */
/* ================= Laufbahn-Eigenheiten und Bewährungsproben ================= */
const JOB_TRIALS={
  schildtraeger:{stat:'block',need:[10,30,70],label:'Nahkampfangriffe abgewehrt',passive:'Standfest: Gegner bekommen hier keinen Flankenbonus.',
    ranks:['Deckung: Verbündete daneben +5 Fernabwehr','Deckung +10, Schildwall +5','Deckung +15, Schildwall +10, Nachsetzen trifft hier −15']},
  haudegen:{stat:'kills',need:[3,10,25],label:'Feinde im Nahkampf erschlagen',passive:'Kampfeslust: +5 Nahkampf, wenn 2 oder mehr Feinde angrenzen.',
    ranks:['Gnadenlos: +10 % Schaden gegen Verwundete','Gnadenlos +20 %, Kill gibt +2 AP','Gnadenlos +30 %, Kill gibt +3 AP, Kampfeslust +10']},
  schuetze:{stat:'far',need:[5,15,40],label:'Treffer auf 5 oder mehr Felder',passive:'Anlegen: +5 Treffer ohne Bewegung im selben Zug.',
    ranks:['Ruhige Hand: +5 % Fernschaden, Anlegen +8','Weitblick: +1 Reichweite, +10 % Fernschaden','Meisterschütze: +15 % Fernschaden, Anlegen +12']},
  feldscher:{stat:'healed',need:[60,200,500],label:'Lebenspunkte geheilt',passive:'Beistand: Verbündete im Umkreis von 2 Feldern gewinnen jeden Zug +3 Moral.',
    ranks:['Kundige Hände: Verbinden +5, nach dem Kampf alle +8 Leben','Verbinden +10, nach dem Kampf alle +16 Leben','Verbinden +15, nach dem Kampf alle +24 Leben, Verletzungen heilen schneller']},
};
const RANK_N=['','I','II','III'];
const jm=x=>x&&(x.ref||x);
function jobRank(x,j){const m=jm(x);return m&&m.jrank&&m.jrank[j||baseJob(m)]||0}
const isJob=(x,j)=>{const m=jm(x);return !!m&&(m.job===j||(m.path||[]).includes(j))};
function jobBump(x,n,st){if(st==='healed')habit(x,'healed',n);const m=x&&x.ref;if(!m||!st)return;mcnt(m);m.cnt[st]=(m.cnt[st]||0)+(n||1)}
/* Alle Taten zählen immer mit, unabhängig von der aktiven Laufbahn. Daraus entscheidet sich, welche Laufbahnen offenstehen. */
const BG_CNT={jaeger:{rhit:4,far:2},waechter:{block:6,reach:3},holzfaeller:{kills:2},schmied:{kills:2,taken:80},dieb:{moveAp:60,duel:6},moench:{aid:4},spielmann:{aid:4},bauer:{reach:3},knappe:{block:6},soeldner:{kills:2,rhit:2}};
function mcnt(m){if(!m.cnt){m.cnt={...(BG_CNT[m.bg]||{})};for(const j in m.jp||{})for(const st in m.jp[j])if(st!=='abil')m.cnt[st]=(m.cnt[st]||0)+m.jp[j][st]}return m.cnt}
function cntFor(m,j){const T=JOB_TRIALS[j];if(!T)return 0;const st=T.stat==='abil'?'ab:'+JOBS[j].ability:T.stat;const c=mcnt(m);return Math.max(c[st]||0,(m.hab||{})[st]||0)}
const UNLOCK={schildtraeger:{st:'block',need:6,label:'Nahkampfangriffe abgewehrt'},haudegen:{st:'kills',need:2,label:'Feinde im Nahkampf erschlagen'},schuetze:{st:'rhit',need:4,label:'Fernkampftreffer'},feldscher:{st:'aid',need:4,label:'Züge an der Seite verwundeter Kameraden'},
  speerknecht:{st:'reach',need:3,label:'Treffer auf 2 Felder Abstand'},kundschafter:{st:'moveAp',need:60,label:'Aktionspunkte für Bewegung'},fechter:{st:'duel',need:6,label:'Nahkampfangriffe im Zweikampf'},raufer:{st:'taken',need:80,label:'Schaden eingesteckt'}};
function unlockVal(m,j){const U=UNLOCK[j];const c=mcnt(m);return Math.max(c[U.st]||0,(m.hab||{})[U.st]||0)}
const baseOpen=(m,j)=>unlockVal(m,j)>=UNLOCK[j].need;
const baseFit=(m,j)=>unlockVal(m,j)/UNLOCK[j].need;
function openBases(m){return Object.keys(UNLOCK).filter(j=>baseOpen(m,j))}
function openNote(m,notes){m.opened=m.opened||openBases(m);for(const j of openBases(m))if(!m.opened.includes(j)){m.opened.push(j);notes.push(`${m.name}: Der Spielstil öffnet die Laufbahn ${JOBS[j].name}.`)}}
function styleLean(m){return Object.keys(UNLOCK).sort((a,b)=>baseFit(m,b)-baseFit(m,a))[0]}
function jobCheck(m,notes){for(let i=0;i<3;i++){const b=(m.jrank||{})[m.job]||0;jobCheck1(m,notes);if(((m.jrank||{})[m.job]||0)===b)break}}
function jobCheck1(m,notes){const T=JOB_TRIALS[m.job];if(!T)return;m.jrank=m.jrank||{};const cur=m.jrank[m.job]||0;if(cur>=3)return;const v=cntFor(m,m.job);
  if(v>=T.need[cur]){m.jrank[m.job]=cur+1;const txt=`${m.name} erreicht Rang ${RANK_N[cur+1]} als ${JOBS[m.job].name}: ${T.ranks[cur]}.`;notes.push(txt);bioAdd(m,`Bewährte sich als ${JOBS[m.job].name} und erreichte Rang ${RANK_N[cur+1]}.`);if(cur+1===3&&nextJobs(m).length)notes.push(`${m.name} kann im Lager eine ${jobTier(m.job)===1?'fortgeschrittene':'Meister-'}Laufbahn wählen.`);chron(txt)}}
function jobTrialHTML(m){const T=JOB_TRIALS[m.job];if(!T)return'';const rk=jobRank(m,m.job),v=cntFor(m,m.job);
  return `<div class="trial"><div class="card-row"><span class="label">${JOBS[m.job].name} · Rang ${RANK_N[rk]||'–'}</span>${rk<3?`<span class="num muted">${Math.min(v,T.need[rk])}/${T.need[rk]}</span>`:(canAdvance(m)?'<span class="job">Rang III erreicht</span>':'<span class="job">Meister</span>')}</div>
    ${rk<3?`<span class="track"><span style="width:${clamp(v/T.need[rk]*100,0,100)}%"></span></span><p class="hint">Probe: ${T.label}. Nächster Rang: ${esc(T.ranks[rk])}.</p>`:''}
    <p class="hint">${esc(T.passive)}${rk?' '+T.ranks.slice(0,rk).map(esc).join(' · '):''}</p></div>`}
function abilOf(k,lvl){const a={...ABIL[k],key:k};const x=Math.max(0,lvl-2);
  if(k==='wall')a.guard=15+x*2;if(k==='smash')a.mult=+(1.5+x*.05).toFixed(2);if(k==='aim')a.hit=15+x*2;if(k==='heal')a.amount=15+lvl*2;
  a.desc=k==='wall'?`+${a.guard} Abwehr bis zum nächsten eigenen Zug.`:k==='smash'?`Nahkampfangriff, −5 Treffer, ×${String(a.mult).replace('.',',')} Schaden.`:k==='aim'?`Fernangriff, +${a.hit} Treffer, ×1,2 Schaden.`:`Heilt einen angrenzenden Verbündeten (oder sich selbst) um ${a.amount} Leben.`;
  return a}
