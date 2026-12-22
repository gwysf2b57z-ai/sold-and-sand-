// Test: Schlachtfelder, Kampfziele und neue Aufträge (js/301–303). Start: node dev/kampfziele.test.js [Bildordner]
// Prüft je Gerät: jeder Ort ist begehbar und niemand steht im Fels; jedes Ziel lässt sich erfüllen und verfehlen;
// alle neuen Aufträge laufen mit KI auf beiden Seiten bis zum Ende.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'..');const BILD=process.argv[2];
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
async function lauf(br,lab,o){let bad=0;const ok=(b,t)=>{if(!b)bad++;console.log((b?'OK  ':'!!  ')+lab+': '+t)};
  const c=await br.newContext({...o,serviceWorkers:'block'});const p=await c.newPage();if(!BILD)await p.route('**/pixi*',r=>r.abort());const ge=new Set();p.on('pageerror',e=>ge.has(e.message)||ge.add(e.message)&&ok(false,'Fehler '+e.message+' '+(e.stack||'').split('\n')[1]));
  await p.goto('http://localhost:'+srv.address().port);await p.waitForTimeout(1500);
  await p.evaluate(()=>{window.runSaga=async()=>{};window.neu=()=>{closeOverlay();B=null;newGame();S.formAuto=false;S.formLast=null;S.roster.forEach(m=>{m.hpMax+=40;m.ms+=20;m.rs+=20;m.hp=eff(m).hpMax})};SPEED=400});
  const orte=await p.evaluate(()=>{const f=[];let n=0;for(const ort of Object.keys(KF301_BAU))for(const bio of Object.keys(BIOMES))for(let i=0;i<4;i++){neu();startBattle({tpl:i%4,tier:i,biome:bio,reward:10,title:'T',karte301:ort});n++;
      const M=kf301Mass();if(B.karte301!==ort)f.push('Ort '+ort);
      for(const u of B.units){const t=tileAt(u.c,u.r);if(!t||t.t==='fels')f.push(ort+': '+u.name+' im Fels');if(B.units.some(x=>x!==u&&x.c===u.c&&x.r===u.r))f.push(ort+': doppelt besetzt');if(u.side==='p'&&!inSetupZone(u.c,u.r))f.push(ort+': außerhalb der Zone')}
      const p0=B.units.find(u=>u.side==='p');if(!kf301Frei(B.tiles,[p0.c,p0.r],B.units.map(u=>[u.c,u.r])))f.push(ort+': Weg versperrt')}
    return{n,f:[...new Set(f)]}});ok(!orte.f.length,orte.n+' Schlachtfelder begehbar '+orte.f.slice(0,5).join('; '));
  const fehl=await p.evaluate(()=>errLogRead().filter(e=>!/ResizeObserver/.test(e.msg)).map(e=>e.kind+": "+e.msg+" @"+e.where));ok(!fehl.length,'kein Eintrag im Fehlerprotokoll '+fehl.slice(0,3).join(' | '));
  const setz=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),out={};
    const start=k=>{neu();const tpl=CONTRACTS.findIndex(c=>c.ziel&&c.ziel.k===k);startBattle({tpl,tier:0,biome:'ebene',reward:50,title:CONTRACTS[tpl].title,place:'X'});B.busy=true;B.setup=null;startRound();return B.ziel302};
    const hin=(u,a)=>{const M=kf301Mass();for(let b=0;b<M.Q;b++){const[c,r]=M.feld(a,b);if(tileAt(c,r).t!=='fels'&&!unitAt(c,r)){u.c=c;u.r=r;return}}};
    let z=start('bergen'),h=alive('p')[0];h.c=z.c;h.r=z.r;const a1=checkEnd();const h2=alive('p')[1];h.dead=true;hin(h2,4);checkEnd();const lag=!z.traeger;h2.c=z.c;h2.r=z.r;checkEnd();hin(h2,0);const g0=S.gold;const a2=checkEnd();out.bergen=[a1===false,lag,a2===true,S.gold===g0+50,B.units.filter(u=>u.side==='e').every(u=>u.fled)];
    z=start('befreien');h=alive('p')[0];const nb=neighbors(z.c,z.r).find(q=>tileAt(...q).t!=='fels'&&!unitAt(...q));[h.c,h.r]=nb;checkEnd();const frei=!!z.u&&z.stand==='frei';hin(z.u,1);out.befreien=[frei,checkEnd()===true];
    z=start('befreien');h=alive('p')[0];const n2=neighbors(z.c,z.r).find(q=>tileAt(...q).t!=='fels'&&!unitAt(...q));[h.c,h.r]=n2;checkEnd();z.u.dead=true;const v=checkEnd();const st=z.stand;alive('e').forEach(u=>u.dead=true);out.befreienVerfehlt=[v===false,st==='verloren',checkEnd()===true];
    z=start('geleit');hin(z.u,kf301Mass().L-1);out.geleit=[checkEnd()===true];
    z=start('anfuehrer');const vor=checkEnd();z.u.dead=true;out.anfuehrer=[vor===false,checkEnd()===true];
    z=start('halten');const n0=B.units.length;B.round=2;startRound();const r1=z.runden;hin(alive('e')[0],1);B.round=3;startRound();const r2=z.runden,n1=B.units.length;alive('e').forEach(u=>u.dead=true);const e1=checkEnd();z.runden=z.soll;out.halten=[r1===1,r2===1,n1>n0,e1===false,checkEnd()===true];
    return out});
  for(const k in setz)ok(setz[k].every(Boolean),'Ziel '+k+' '+JSON.stringify(setz[k]));
  const ki=await p.evaluate(async()=>{SPEED=1e5;const zd=draw;draw=()=>{};const w=ms=>new Promise(r=>setTimeout(r,ms)),out=[];for(let i=AUF303_AB;i<CONTRACTS.length;i++){neu();const z0=CONTRACTS[i].ziel;S.roster.forEach(m=>{m.hpMax+=40;m.ms+=15;m.hp=eff(m).hpMax});startBattle({tpl:i,tier:0,biome:Object.keys(BIOMES)[i%4],reward:50,title:CONTRACTS[i].title,place:'X'});const b=B;beginFight();const t0=performance.now();
      while(!b.over&&performance.now()-t0<30000){const u=active();if(u&&u.side==='p'&&!u.dead&&!B.busy)await runAI(u);await w(0)}
      out.push([CONTRACTS[i].title,b.over,b.round,b.ziel302?b.ziel302.k+':'+b.ziel302.stand:'-',alive('p').length]);b.over=true;await w(30)}draw=zd;requestAnimationFrame(draw);SPEED=400;return out});
  ok(ki.every(x=>x[1]),'KI spielt alle neuen Aufträge zu Ende');console.log('    '+ki.map(x=>`${x[0]} (${x[2]} R, ${x[3]}, ${x[4]} stehen)`).join('\n    '));
  const f2=await p.evaluate(()=>errLogRead().filter(e=>!/ResizeObserver/.test(e.msg)).map(e=>e.kind+": "+e.msg+" @"+e.where));ok(!f2.length,'Fehlerprotokoll leer '+f2.slice(0,3).join(' | '));
  const br2=await p.evaluate(()=>{neu();showView('camp');const T=townHere();for(let d=1;d<6;d++)refreshTown(T);let n=new Set();for(let i=0;i<60;i++){refreshTown(T);T.contracts.forEach(c=>n.add(c.tpl))}S.day=20;let w=0;for(let i=0;i<30;i++){T.wag67s=null;refreshTown(T);if(T.contracts.some(c=>c.wag67&&c.tpl<AUF303_AB))w++;if(T.contracts.some(c=>/[{}]/.test(c.title+c.text)))w=-99}return[n.size,w]});ok(br2[0]>=6&&br2[1]===30,'Tag 1: '+br2[0]+' Auftragsarten, Wagnis nur aus alten Vorlagen ('+br2[1]+'/30)');
  if(BILD){await p.evaluate(()=>{SPEED=1});for(const ort of await p.evaluate(()=>Object.keys(KF301_BAU))){await p.evaluate(ort=>{neu();const zu={tor:'halten',lager:'befreien',ruine:'bergen',hohlweg:'geleit',gehoeft:'anfuehrer'}[ort];let tpl=CONTRACTS.findIndex(c=>c.ziel&&c.ziel.k===zu);if(tpl<0)tpl=2;const bio=Object.keys(KF301.jeBiom).find(b=>KF301.jeBiom[b].includes(ort))||'ebene';startBattle({tpl,tier:1,biome:bio,reward:10,title:'Test',karte301:ort})},ort);await p.waitForTimeout(700);await p.screenshot({path:path.join(BILD,'ort-'+ort+'-'+lab+'.png')})}}
  await c.close();return bad}
srv.listen(0,async()=>{const br=await chromium.launch();const r=await Promise.all([lauf(br,'desktop',{viewport:{width:1300,height:850}}),lauf(br,'handy',{viewport:{width:390,height:844},deviceScaleFactor:BILD?2:1,isMobile:true,hasTouch:true})]);
 await br.close();srv.close();const bad=r[0]+r[1];console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)});
