// Test v77.1: Erzählfäden (js/80). Start: node dev/erzaehlfaeden.test.js [ordner-fuer-bilder]
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||'';
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);let ok=false;try{ok=f.startsWith(ROOT+path.sep)&&fs.statSync(f).isFile()}catch(e){}if(!ok){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7']}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  const shot=async n=>{if(OUT)await pg.screenshot({path:path.join(OUT,`${n}-${label}.png`)})};
  // 1) Viele Durchläufe mit zufälligen Antworten: jeder Faden bis zum Ende, inklusive Handlungsstrang
  const r1=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;
   const o={txt:[],enden:{},kaempfe:0,schritte:0,haenger:0,gramfeld:0};
   for(let lauf=0;lauf<(window.innerWidth>1000?40:12);lauf++){
    newGame();showView('world');S.roster.push(makeMerc('moench',{lvl:3}),makeMerc('dieb',{lvl:2}),makeMerc('soeldner',{lvl:2}),makeMerc('soeldner',{lvl:8}));{const alt=S.roster.find(m=>m.lvl>=8),jung=S.roster.find(m=>m.lvl<=2&&m!==alt);if(alt&&jung)jung.lehrer55=alt.id}{const a=S.roster.find(m=>m.bg==='moench'),b=S.roster.find(m=>m.bg==='dieb');if(a&&b)wbSchliessen(a,b)}{const x=S.roster.find(m=>m.bg==='soeldner'&&m.lvl===2),y=S.roster.find(m=>m.lvl>=8);if(x&&y)relSet48(x,y,-60)}
    S.gold=lauf%3?2000:20;S.day=lauf%2?90:30;S.ash={day0:1,stage:1,sites:[],wave:0,pending:null,king:false,depth:0,best:0,falls:0,runs:0};S.wins=10;S.renown=60;ensureVoelker();{const vb=Object.keys(VOELKER).filter(k=>!VOELKER[k].hostile);S.bund[vb[lauf%vb.length]]=1}S.krieg[Object.keys(VOELKER).find(k=>k!=='mensch')||Object.keys(VOELKER)[0]]={since:1,siege:0};S.feuer={log:[1,2,3,4,5,6],neu:0};S.lehen57={stufe:1,c:S.party.c,r:S.party.r};S.wegNach=[];delete S.f80;if(S.nem)S.nem.list=[];{const e=nemCreate({foe:'deserteur',kind:'sieg',origin:'kompanie'});e.met=1;e.alive=false;e.died=20}{const e2=nemCreate({foe:'hauptmann',kind:'sieg',origin:'kompanie'});e2.met=1}{const vb=Object.keys(VOELKER).filter(k=>!VOELKER[k].hostile&&!S.krieg[k]&&!S.bund[k]);if(vb.length)S.besiegt[vb[lauf%vb.length]]=5}
    let guard=0;const siegQuote=lauf%2?1:.4;
    while(guard++<90){f80Init();S.day++;S.f80.next=0;S.f80.aktiv.forEach(st=>{if(st.tag>S.day)st.tag=0});S.wegNach=[];
      if(!f80Due())break;const p=runSaga();let b=null,klicks=0;
      while(klicks++<6){await w(5);const root=document.querySelector('#overlay-root');o.txt.push(root.innerText);
        const ok=document.getElementById('f80-ok');if(ok){ok.click();break}
        const bt=[...root.querySelectorAll('button[data-f80],button[data-f80n]')].filter(x=>!x.disabled);
        if(!bt.length){o.haenger++;o.txt.push('KEINE WAHL: '+root.innerText);closeOverlay();break}
        bt[Math.floor(Math.random()*bt.length)].click()}
      b=await p;o.schritte++;
      if(b){o.kaempfe++;if(!b.f80)o.ohneMarke=(o.ohneMarke||0)+1;const sieg=Math.random()<siegQuote;if(sieg)S.wins++;else o.niederlagen=(o.niederlagen||0)+1;f80KampfEnde(b,sieg?'win':'loss')}}
    if(S.f80.aktiv.some(st=>st.wartet==='kampf'))o.haenger++;
    o.erz=(o.erz||0)+(S.nem&&S.nem.list||[]).filter(x=>x.f80).length;
    S.f80.done.forEach(d=>{o.enden[d.id+':'+d.ende]=1});if(S.f80.done.some(d=>d.id==='gramfeld'))o.gramfeld++;
    o.fertig=(o.fertig||0)+(S.f80.done.length===FAEDEN80.length?1:0)}
   o.bad=o.txt.filter(t=>/undefined|NaN|\{[a-zA-Z]+\}|\[object|Euer stellt|Euer sagt|Euer entwaffnet|Euer Bester/.test(t));o.lagerfeuer=lagerGespraech()&&true;return o});
  const nEnden=Object.keys(r1.enden).length;
  const ok1=!r1.bad.length&&!r1.haenger&&!r1.ohneMarke&&r1.niederlagen>0&&(label!=='desktop'||r1.erz>0)&&r1.gramfeld>0&&!errs.length&&nEnden>=12;if(!ok1)bad++;
  console.log(ok1?'OK ':'!! ',label,'Schritte',r1.schritte,'Kämpfe',r1.kaempfe,'Enden',nEnden,'Strang fertig',r1.gramfeld,'Niederlagen',r1.niederlagen,'Erzfeinde',r1.erz,'alle fertig',r1.fertig,r1.bad.slice(0,2),errs.slice(0,3));
  if(label==='desktop')console.log('    Enden:',Object.keys(r1.enden).sort().join(' '));
  // 2) Altstand ohne S.f80 lädt, Kompanie-Reiter zeigt den Abschnitt
  const r2=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();S.roster.push(makeMerc('moench',{lvl:3}),makeMerc('dieb',{lvl:2}));delete S.f80;S.day=3;
   const due0=f80Due();showView('camp');campTab='kompanie';renderCamp();await w(50);const leer=!!document.querySelector('.f80s');
   S.day=20;S.wins=5;f80Init().next=0;const p=runSaga();await w(10);const titel=document.querySelector('#overlay-root h2').innerText;
   document.querySelector('#overlay-root button[data-f80]').click();await w(10);document.getElementById('f80-ok').click();await p;
   renderCamp();await w(50);const sec=document.querySelector('.f80s'),falte=sec&&sec.closest('details');if(falte)falte.open=true;return{due0,leer,titel,txt:sec?sec.innerText:''}});
  const ok2=r2.due0===false&&r2.leer&&/Akt 2 von/.test(r2.txt)&&/Gesichter der Straße|Was in der Luft/.test(r2.txt);if(!ok2)bad++;
  console.log(ok2?'OK ':'!! ',label,'Altstand/Reiter',JSON.stringify(r2).slice(0,240));
  // 2b) Fällt der Held bei Gleiches Blut, endet der Faden am Grab
  const r2b=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();showView('world');S.roster.push(makeMerc('soeldner',{lvl:3}),makeMerc('dieb',{lvl:2}),makeMerc('jaeger',{lvl:2}));delete S.f80;f80Init();
   const h=S.roster[0];S.f80.aktiv=[{id:'blut',akt:1,tag:0,fl:{held:1},log:[],held:h.id,heldName:h.name,start:0}];S.f80.gunst.jost=2;S.f80.met=['jost'];S.roster=S.roster.filter(m=>m!==h);S.f80.gefallen.push(h.id);S.day=10;
   const p=runSaga();await w(20);const t=document.querySelector('#overlay-root').innerText;document.getElementById('f80-ok').click();await p;
   return{ende:(S.f80.done[0]||{}).ende,jost:S.roster.some(m=>/^Jost/.test(m.name)),bad:/undefined|NaN|\{held\}/.test(t)}});
  const r2c=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();showView('world');S.roster.push(makeMerc('soeldner',{lvl:3}),makeMerc('dieb',{lvl:2}),makeMerc('jaeger',{lvl:2}));delete S.f80;f80Init();
   const h=S.roster[0];S.f80.aktiv=[{id:'spielmann',akt:2,tag:0,fl:{},log:[],held:h.id,heldName:h.name,start:0}];S.roster=S.roster.filter(m=>m!==h);S.day=10;
   const p=runSaga();await w(20);const t=document.querySelector('#overlay-root').innerText;closeOverlay();
   S.f80.aktiv=[{id:'spielmann',akt:2,tag:0,fl:{},log:[],held:h.id,heldName:h.name,start:0}];S.f80.gefallen.push(h.id);const p2=runSaga();await w(20);const t2=document.querySelector('#overlay-root').innerText;document.getElementById('f80-ok').click();await p2;
   return{entlassen:/Die Brücke im Moor/.test(t),gefallen:/Ein Lied für/.test(t2)&&!/\{held\}/.test(t2+JSON.stringify(S.f80.done))}});
  const ok2c=r2c.entlassen&&r2c.gefallen;if(!ok2c)bad++;console.log(ok2c?'OK ':'!! ',label,'Entlassen/gefallen',JSON.stringify(r2c));
  const r2d=await pg.evaluate(()=>{const o={};for(const v of Object.keys(F91VOLK)){const st={};S.krieg={[v]:{since:1}};S.besiegt={};o[v]=FAEDEN80.find(f=>f.id==='lazarett').akte[0].text(st)+' '+FAEDEN80.find(f=>f.id==='lazarett').akte[1].text({fl:{},vkk:st.vkk})}return Object.values(o).filter(t=>/die Die|der Hainvolk|die Hainvolk|undefined/.test(t))});
  const r2e=await pg.evaluate(()=>{const o=[];for(const v of Object.keys(VOLKFORM)){const n=[];o.push(vf(v,'nom',1)+' / mit '+vf(v,'dat')+' / Bote '+vf(v,'gen'))}return o});
  const bad2e=r2e.filter(t=>/die Die|den Hainvolk|der Hainvolk|undefined/.test(t));if(bad2e.length)bad++;console.log(bad2e.length?'!! ':'OK ',label,'js/33 Volksnamen',r2e.slice(0,2));
  if(r2d.length)bad++;console.log(r2d.length?'!! ':'OK ',label,'Volksnamen',r2d.slice(0,2));
  const ok2b=r2b.ende==='heldtot'&&r2b.jost&&!r2b.bad;if(!ok2b)bad++;console.log(ok2b?'OK ':'!! ',label,'Held gefallen',JSON.stringify(r2b));
  // 3) Andenken wirken: Feder gibt Moral im Kampf, Mette hält Gefallene in der Chronik
  const r3=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();S.roster.push(makeMerc('soeldner',{lvl:3}),makeMerc('dieb',{lvl:2}));f80Init().andenken.push({name:'Eine schwarze Feder',tag:1},{name:'Mettes Kohlebild der Kompanie',tag:1});
   showView('world');startBattle(w48kampf('Probe',['dieb'],10));await w(100);const feder=B.log.some(l=>/schwarze Feder/.test(l.t));
   const m=S.roster[1];B.units.filter(u=>u.ref===m).forEach(u=>{u.dead=true;u.hp=0});finishBattle('loss');await w(50);closeOverlay();
   const mette=(S.chronicle||S.chron||[]).some?JSON.stringify(S).includes('Mette zeichnet'):false;return{feder,mette}});
  const r3b=await pg.evaluate(()=>{newGame();S.roster.push(makeMerc('soeldner',{lvl:3}));f80Init();f80andenken('Trudes Grenzstein',[]);f80andenken('Trudes Grenzstein',[]);
   S.lehen57={stufe:1,c:S.party.c,r:S.party.r};const r0=S.renown||0;restDay();restDay();restDay();const r1=S.renown;
   const c=S.party.c;S.party.c=c+1;advanceHours(1,[]);S.party.c=c;restDay();restDay();return{doppelt:S.f80.andenken.length,erst:r1-r0,danach:S.renown-r1}});
  const ok3b=r3b.doppelt===1&&r3b.erst===1&&r3b.danach===1;if(!ok3b)bad++;console.log(ok3b?'OK ':'!! ',label,'Trude/Duplikate',JSON.stringify(r3b));
  const r3c=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();S.roster.push(makeMerc('soeldner',{lvl:3}));f80Init();f80andenken('Ein abgegriffener Schwertgriff',[]);
   advanceHours(1,[]);const alt=S.roster.map(m=>m.xp).join();advanceHours(1,[]);const alt2=S.roster.map(m=>m.xp).join();const neu=makeMerc('bauer');neu.lvl=1;neu.xp=0;S.roster.push(neu);advanceHours(1,[]);const x1=neu.xp+neu.lvl*1000;advanceHours(1,[]);advanceHours(1,[]);const nb=(neu.bio||[]).filter(b=>/Schwertgriff/.test(b.t)).length;
   f80andenken('Glut aus der alten Esse',[]);showView('world');startBattle(w48kampf('Probe',['aschenknecht'],10));await w(100);const glut=B.log.some(l=>/Glut aus der alten Esse/.test(l.t));finishBattle('win');await w(50);closeOverlay();
   f80andenken('Ein leerer Platz am Feuer',[]);f80andenken('Der Brief der Mutter',[]);const p1=S.roster[0],p2=S.roster[1];p1.rel=p1.rel||{};p2.rel=p2.rel||{};p1.rel[p2.id]=p2.rel[p1.id]=38;for(let i=0;i<5;i++)f90bandBis(1,40);const b1=p1.rel[p2.id];p1.rel[p2.id]=p2.rel[p1.id]=55;f90bandBis(1,40);const band=b1===40&&p1.rel[p2.id]===55?40:b1+'/'+p1.rel[p2.id];restDay();
   return{altGleich:alt===alt2,neuXp:x1>1000,einmal:nb===1,glut,band}});
  const ok3c=r3c.altGleich&&r3c.neuXp&&r3c.einmal&&r3c.glut&&r3c.band===40;if(!ok3c)bad++;console.log(ok3c?'OK ':'!! ',label,'Schwertgriff/Glut',JSON.stringify(r3c));
  const r3d=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();S.roster.push(makeMerc('soeldner',{lvl:3}));f80Init();f80andenken('Ein Stab aus schwarzem Holz',[]);f80andenken('Ein weißes Tuch',[]);
   const e=nemCreate({foe:'hauptmann',kind:'sieg',origin:'kompanie'});e.met=1;S.bands=S.bands||[];const bd={id:9999,nem:e.id,foes:['hauptmann','soldat'],c:S.party.c,r:S.party.r,name:'Probe'};S.bands.push(bd);e.band=bd.id;
   showView('world');const k=w48kampf('Probe',['dieb'],10);k.bandId=bd.id;startBattle(k);await w(100);const tuch=B.log.some(l=>/weiße Tuch/.test(l.t));
   S.roster.forEach(m=>m.hp=Math.max(1,m.hp-20));const h0=S.roster.map(m=>m.hp);finishBattle('win');await w(50);closeOverlay();const geheilt=S.roster.some((m,i)=>m.hp>h0[i]);return{tuch,geheilt}});
  const ok3d=r3d.tuch&&r3d.geheilt;if(!ok3d)bad++;console.log(ok3d?'OK ':'!! ',label,'Tuch/Stab',JSON.stringify(r3d));
  // Fester Test: run-Funktionen bekommen (n,st). Wer nur einen Parameter nimmt und trotzdem st benutzt, hat den alten Fehler.
  const r0=await pg.evaluate(()=>{const b=[];const chk=(fn,wo)=>{if(typeof fn==='function'&&fn.length===1&&/\bst\b/.test(fn.toString()))b.push(wo)};
   FAEDEN80.forEach(d=>{(d.akte||[]).forEach((a,i)=>(a.o||[]).forEach(o=>chk(o.run,d.id+' Akt '+(i+1)+': '+o.t)));Object.entries(d.enden||{}).forEach(([k,e])=>chk(e&&e.run,d.id+' Ende '+k));if(d.heldTot)chk(d.heldTot.run,d.id+' heldTot')});return b});
  if(r0.length)bad++;console.log(r0.length?'!! ':'OK ',label,'run-Parameter (n,st)',r0.slice(0,4));
  // Erzfeind stirbt mitten im Faden: eigenes Ende
  const r3e=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();showView('world');S.roster.push(makeMerc('soeldner',{lvl:3}));delete S.f80;f80Init();
   const e=nemCreate({foe:'hauptmann',kind:'sieg',origin:'kompanie'});e.met=1;e.f94=1;S.f80.aktiv=[{id:'feindbrief',akt:1,tag:0,fl:{hin:1},log:[],held:S.roster[0].id,start:0,nid:e.id}];e.alive=false;S.day=10;
   const p=runSaga();await w(20);const t=document.querySelector('#overlay-root').innerText;document.getElementById('f80-ok').click();await p;
   return{ende:(S.f80.done[0]||{}).ende,tuch:S.f80.andenken.some(a=>a.name==='Ein weißes Tuch'),bad:/undefined|NaN|\{/.test(t)}});
  const r3f=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();showView('world');S.roster.push(makeMerc('soeldner',{lvl:9}),makeMerc('dieb',{lvl:2}),makeMerc('bauer',{lvl:2}));delete S.f80;f80Init();
   const M=S.roster.find(m=>m.lvl>=9),L1=S.roster.find(m=>m.lvl===2&&m.bg==='dieb'),L2=S.roster.find(m=>m.lvl===2&&m.bg==='bauer');L1.lehrer55=M.id;L2.lehrer55=M.id;
   S.f80.aktiv=[{id:'lehre',akt:1,tag:0,fl:{},log:[],held:L1.id,heldName:L1.name,start:0,mid:M.id,mName:M.name}];S.roster=S.roster.filter(m=>m!==L1);M.lehrer55=null;L2.lehrer55=null;
   const X=makeMerc('jaeger',{lvl:9});S.roster.push(X);L2.lehrer55=X.id;S.day=10;
   const p=runSaga();await w(20);const t=document.querySelector('#overlay-root').innerText;document.getElementById('f80-ok').click();await p;
   return{ende:(S.f80.done[0]||{}).ende,bad:/undefined|NaN|\{/.test(t)}});
  const ok3f=r3f.ende==='abbruch'&&!r3f.bad;if(!ok3f)bad++;console.log(ok3f?'OK ':'!! ',label,'Lehrling entlassen',JSON.stringify(r3f));
  const r3g=await pg.evaluate(()=>{newGame();f80Init();const f=S.f80;f.done=[{id:'blut',ende:'heim',titel:'Heim',tag:1},{id:'lehre',ende:'abbruch',titel:'Eine Lehre ohne Lehrling',tag:2},{id:'kohle',ende:'frieden',titel:'Asche',tag:3},{id:'feindbrief',ende:'verrat',titel:'Das Tuch im Dreck',tag:4}];return f96lieder()});
  const ok3g=JSON.stringify(r3g)===JSON.stringify(['Der Brief der Mutter','Das Tuch im Dreck']);if(!ok3g)bad++;console.log(ok3g?'OK ':'!! ',label,'Fahrwigs Lieder',JSON.stringify(r3g));
  const r3h=await pg.evaluate(()=>[gen80('Ysolde'),gen80('Windkreis'),gen80('Fritz')].join(','));
  const ok3h=r3h==='Ysoldes,Windkreis’,Fritz’';if(!ok3h)bad++;console.log(ok3h?'OK ':'!! ',label,'Genitiv',r3h);
  const r3i=await pg.evaluate(()=>{newGame();S.roster=S.roster.slice(0,3);f80Init();const h=S.roster[0];const st={id:'schwester',fl:{},held:h.id,heldName:h.name,log:[]};const n=[];f80Def('schwester').enden.rekrutin.run(n,st);const l=S.roster[S.roster.length-1];return{name:l.name,sex:sexOf(l),por:portOf(l)&&portOf(l).sex}});
  const ok3i=/^Liesl/.test(r3i.name)&&r3i.sex==='f'&&(r3i.por==null||r3i.por==='f');if(!ok3i)bad++;console.log(ok3i?'OK ':'!! ',label,'Liesl als Rekrutin',JSON.stringify(r3i));
  const r3j=await pg.evaluate(()=>{newGame();while(S.roster.length<MAX_ROSTER)S.roster.push(makeMerc('bauer'));const g0=S.gold;const n=[];F80_LAUF=true;const r=w48rekrut(n,'bauer');F80_LAUF=false;const n2=[];const r2=w48rekrut(n2,'bauer');return{r,gold:S.gold-g0,hinweis:/Kein Platz/.test(n.join()),aussen:r2===false}});
  const ok3j=r3j.r===false&&r3j.hinweis&&r3j.aussen&&r3j.gold===60;if(!ok3j)bad++;console.log(ok3j?'OK ':'!! ',label,'Voller Kader',JSON.stringify(r3j));
  const ok3e=r3e.ende==='abbruch'&&r3e.tuch&&!r3e.bad;if(!ok3e)bad++;console.log(ok3e?'OK ':'!! ',label,'Erzfeind tot im Faden',JSON.stringify(r3e));
  const ok3=r3.feder&&r3.mette;if(!ok3)bad++;console.log(ok3?'OK ':'!! ',label,'Andenken',JSON.stringify(r3));
  // Bilder
  if(OUT){await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const sec=document.querySelector('.f80s');if(sec)sec.scrollIntoView()});await shot('f80-reiter');
   await pg.evaluate(async()=>{newGame();showView('world');S.roster.push(makeMerc('moench',{lvl:3}),makeMerc('dieb',{lvl:2}));S.day=30;S.wins=8;delete S.f80;f80Init();S.f80.met=['dagna'];S.f80.gunst={dagna:2};S.f80.aktiv=[{id:'raben',akt:2,tag:0,fl:{gerettet:1},log:[],held:S.roster[0].id}];window.__p=runSaga()});
   await pg.waitForTimeout(300);await shot('f80-akt');await pg.evaluate(()=>document.querySelector('#overlay-root button[data-f80]').click());await pg.waitForTimeout(200);await shot('f80-ende');}
  await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Fehler`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
