'use strict';
/* Sold und Stahl – Zufallsereignisse auf Reisen (Teil 12, Reihenfolge zählt) */
/* ================= Zufallsereignisse auf Reisen ================= */
function randMerc(f){const l=S.roster.filter(f||(()=>true));return l.length?pick(l):null}
const EVENTS=[
  {id:'haendler',title:'Ein Händler am Wegesrand',text:()=>'Ein Händler liegt verletzt neben seinem umgestürzten Karren. Räuber haben ihn liegen lassen, die Waren sind noch da.',
    opts:[{t:'Helfen und verbinden (−20 Gold)',ok:()=>S.gold>=20,run:n=>{S.gold-=20;changeRep(nearestTown().faction,8,n);return'Der Händler erzählt in der nächsten Stadt von euch.'}},
          {t:'Den Rest selbst plündern',run:n=>{const g=R(60,130);S.gold+=g;n.push('+'+g+' Gold');changeRep(nearestTown().faction,-10,n);const m=randMerc(x=>x.traits.includes('mutig')||x.bg==='moench');if(m){m.rel=m.rel||{};S.roster.forEach(o=>{if(o!==m){m.rel[o.id]=(m.rel[o.id]||0)-5;o.rel=o.rel||{};o.rel[m.id]=m.rel[o.id]}});n.push(m.name+' ist angewidert.')}return'Niemand wird es erfahren. Vermutlich.'}},
          {t:'Weiterziehen',run:()=> 'Ihr lasst ihn liegen.'}]},
  {id:'pruegelei',cond:()=>S.roster.length>=3,title:'Prügelei in der Schenke',text:()=>'Am Abend kippt die Stimmung in einer Schenke. Ein paar Bauern beschimpfen die Kompanie als Halsabschneider.',
    opts:[{t:'Mitmischen',run:n=>{const m=randMerc();const inj=addInjury(m,'light');if(inj)n.push(m.name+': '+inj.name);const ms=S.roster.slice().sort(()=>Math.random()-.5).slice(0,3);ms.forEach(a=>ms.forEach(b=>{if(a!==b){a.rel=a.rel||{};a.rel[b.id]=(a.rel[b.id]||0)+8}}));n.push('Die Raufbolde rücken enger zusammen.');return'Ein Abend, über den man noch lange redet.'}},
          {t:'Den Wirt entschädigen (−30 Gold)',ok:()=>S.gold>=30,run:n=>{S.gold-=30;return'Ein paar Münzen glätten die Wogen.'}}]},
  {id:'lager',title:'Ein verlassenes Lager',text:()=>'Zwischen den Bäumen glimmt ein Feuer. Zelte, aber niemand zu sehen.',
    opts:[{t:'Durchsuchen',run:n=>{if(Math.random()<.6){const k=pick(['beil','speer','schild','bogen','hammer','armbrust']);S.stash.push({t:'w',k});n.push('Beute: '+WEAPONS[k].name);return'Ihr findet eine gut gepflegte Waffe.'}return{battle:{event:true,title:'Hinterhalt im Lager',place:'',reward:R(50,100),foes:[...rep('dieb',R(1,2)),'wilderer'],biome:wtile(S.party.c,S.party.r).t},text:'Es war eine Falle!'}}},
          {t:'Weiterziehen',run:()=>'Vorsicht ist die Mutter der Söldner.'}]},
  {id:'prediger',title:'Ein Wanderprediger',text:()=>'Ein ausgemergelter Prediger segnet die Kompanie und hält die Hand auf.',
    opts:[{t:'25 Gold spenden',ok:()=>S.gold>=25,run:n=>{S.gold-=25;const m=randMerc(x=>!x.traits.includes('eisern')&&x.traits.length<3);if(m&&Math.random()<.6){m.traits.push('eisern');n.push(m.name+' erhält den Zug „Eiserner Wille“.');return'Seine Worte treffen einen von euch tief.'}return'Er dankt euch überschwänglich.'}},
          {t:'Ignorieren',run:()=>'Er ruft euch Flüche hinterher.'}]},
  {id:'deserteur',title:'Ein Deserteur bittet um Aufnahme',text:()=>'Ein Mann in zerschlissener Hausfarbe tritt aus dem Gebüsch. Er sucht einen neuen Herrn und verlangt keinen Handgeld.',
    opts:[{t:'Aufnehmen',ok:()=>S.roster.length<MAX_ROSTER,run:n=>{const m=makeMerc('soeldner');m.traits=[pick(['gierig','feige','trinker']),...m.traits.slice(0,1)];m.deployed=S.roster.filter(x=>x.deployed).length<MAX_DEP;S.roster.push(m);n.push(m.name+' schließt sich an.');return'Ein erfahrener Arm, aber vielleicht kein verlässlicher.'}},
          {t:'Den Häschern ausliefern (+40 Gold)',run:n=>{S.gold+=40;changeRep(nearestTown().faction,6,n);return'Das Haus zahlt für Fahnenflüchtige.'}},
          {t:'Wegschicken',run:()=>'Er verschwindet wortlos im Wald.'}]},
  {id:'rivalen',cond:()=>S.roster.some(m=>rivalsOf(m).length),title:'Streit in den eigenen Reihen',text:()=>{const m=S.roster.find(x=>rivalsOf(x).length),o=S.roster.find(x=>x.id===rivalsOf(m)[0]);EV.ctx={m,o};return`${m.name} und ${o?o.name:'ein Kamerad'} gehen mit Messern aufeinander los.`},
    opts:[{t:'Dazwischengehen und beide bestrafen',run:n=>{const{m,o}=EV.ctx;[m,o].forEach(x=>x&&(x.xp=Math.max(0,x.xp-10)));return'Ruhe kehrt ein, aber die Blicke bleiben finster.'}},
          {t:'Es austragen lassen',run:n=>{const{m,o}=EV.ctx;const loser=Math.random()<.5?m:o;const inj=loser&&addInjury(loser,'light');if(inj)n.push(loser.name+': '+inj.name);if(m&&o){m.rel[o.id]=(m.rel[o.id]||0)+25;o.rel[m.id]=m.rel[o.id]}return'Nach der Schlägerei teilen sie sich einen Krug.'}},
          {t:'Mit Silber schlichten (−40 Gold)',ok:()=>S.gold>=40,run:n=>{const{m,o}=EV.ctx;S.gold-=40;if(m&&o){m.rel[o.id]=(m.rel[o.id]||0)+15;o.rel[m.id]=m.rel[o.id]}return'Gold heilt viele Wunden.'}}]},
  {id:'fieber',cond:()=>S.roster.length>=2,title:'Fieber im Lager',text:()=>'Nach einer Nacht im Regen glühen zwei Männer vor Fieber.',
    opts:[{t:'Eine Kräuterfrau holen (−50 Gold)',ok:()=>S.gold>=50,run:()=>{S.gold-=50;return'Ihr Sud schmeckt furchtbar, aber er hilft.'}},
          {t:'Durchhalten',run:n=>{S.roster.slice().sort(()=>Math.random()-.5).slice(0,2).forEach(m=>{const inj=addInjury(m,'light');if(inj)n.push(m.name+': '+inj.name)});return'Das Fieber muss von selbst gehen.'}}]},
  {id:'jagd',title:'Wild im Unterholz',text:()=>'Frische Spuren von Rotwild kreuzen den Weg.',
    opts:[{t:'Jagen',run:n=>{const j=S.roster.some(m=>m.bg==='jaeger'||m.bg==='holzfaeller'||(m.traits||[]).includes('scharfaeugig'));if(j||Math.random()<.5){S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+12));n.push('Alle heilen 12 Leben.');return'Am Abend gibt es Braten.'}const m=randMerc();const inj=m&&addInjury(m,'light');if(inj)n.push(m.name+': '+inj.name);return'Das Wild entkommt, einer stürzt in eine Senke.'}},
          {t:'Weiterziehen',run:()=>'Kein Braten heute.'}]},
  {id:'zoll',title:'Zoll an der Brücke',text:()=>{const T=nearestTown();EV.ctx={T};return`Bewaffnete von ${house(T.faction).name} verlangen Brückenzoll.`},
    opts:[{t:'Zahlen (−30 Gold)',ok:()=>S.gold>=30,run:()=>{S.gold-=30;return'Ihr zahlt zähneknirschend.'}},
          {t:'Verweigern',run:n=>{changeRep(EV.ctx.T.faction,-8,n);return'Sie lassen euch ziehen, aber merken sich euer Banner.'}},
          {t:'Sich den Weg freikämpfen',run:n=>{changeRep(EV.ctx.T.faction,-20,n);return{battle:{event:true,title:'Zöllner von '+house(EV.ctx.T.faction).name,place:'',reward:R(80,140),foes:rep('deserteur',2),biome:'ebene'},text:'Die Klingen sind draußen.'}}}]},
  {id:'training',title:'Ein ruhiger Abend',text:()=>'Das Wetter ist mild, die Vorräte reichen. Zeit für Waffenübungen.',
    opts:[{t:'Hart trainieren',run:n=>{const ups=[];S.roster.forEach(m=>gainXp(m,15,ups));ups.forEach(u=>n.push(u));n.push('Alle erhalten Erfahrung.');return'Schweiß und blaue Flecken.'}},
          {t:'Ausruhen',run:n=>{S.roster.forEach(m=>m.hp=Math.min(eff(m).hpMax,m.hp+10));return'Alle heilen etwas.'}}]},
];
const EV={ctx:null};
function runEvent(){
  return new Promise(res=>{
    const pool=EVENTS.filter(e=>!e.cond||e.cond());const e=pick(pool);const text=e.text();
    const opts=e.opts.filter(o=>true);
    showOverlay(`<span class="label">Ereignis unterwegs · Tag ${S.day}</span><h2>${esc(e.title)}</h2><p>${esc(text)}</p><div class="list">${opts.map((o,i)=>`<button data-ev="${i}" ${o.ok&&!o.ok()?'disabled':''}>${esc(o.t)}</button>`).join('')}</div>`);
    $('overlay-root').querySelectorAll('button[data-ev]').forEach(b=>b.onclick=()=>{
      const n=[];let r=opts[+b.dataset.ev].run(n);let battle=null;if(r&&typeof r==='object'){battle=r.battle;r=r.text}
      chron(e.title+': '+r);save();
      showOverlay(`<h2>${esc(e.title)}</h2><p>${esc(r)}</p>${n.length?`<ul>${n.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<button class="primary" id="ev-ok">${battle?'Zum Kampf':'Weiter'}</button>`);
      $('ev-ok').onclick=()=>{closeOverlay();renderPurse();res(battle)};
    });
  });
}
