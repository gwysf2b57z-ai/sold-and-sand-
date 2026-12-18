// Test v70: Aufstiegs-Karten (js/60). Start: node dev/aufstiegskarten.test.js [ordner-fuer-bilder]
// Prüft: Karten ersetzen die festen Knöpfe (Bogen und Kampfergebnis), Umdrehen, Wahl wirkt genau einmal,
// Karten bleiben bei „Später“ liegen, Erwartungswert ≈ fester Punkt, PERKS (Kampagnen-Bot) geht weiter.
const { chromium, devices } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const OUT=process.argv[2]||path.join(ROOT,'production/qa/evidence/v70');
function serve(){const s=http.createServer((q,r)=>{let p;try{p=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}if(p==='/')p='/index.html';const f=path.join(ROOT,p);if((f!==ROOT&&!f.startsWith(ROOT+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();let bad=0;fs.mkdirSync(OUT,{recursive:true});
 for(const [label,opts] of [['desktop',{viewport:{width:1400,height:900},deviceScaleFactor:1}],['handy',{...devices['Pixel 7'],deviceScaleFactor:1}]]){
  const ctx=await br.newContext(opts);const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
  // Aufbau: Söldner mit 2 offenen Steigerungen, eine seltene Karte fest ausgelegt (für das Bild)
  const a=await pg.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newGame();ensureStory();S.story.pro=true;S.story.dlg=null;try{closeOverlay()}catch(e){}
    const T=S.towns[0];S.party={c:T.c,r:T.r};const m=S.roster[0];m.points=2;m.lvl=5;
    m.akarten=[{k:'ms',r:0},{k:'hp',r:1},{k:'md',r:2}];
    campTab='kompanie';campSel=m.id;sheetTab='werte';showView('camp');await w(250);
    const o={id:m.id};o.alteKnoepfe=document.querySelectorAll('#view-camp [data-act="perk"]').length;o.kartenKnopf=!!document.querySelector('#view-camp [data-akarte]');
    document.querySelector('#view-camp [data-akarte]').click();await w(250);
    o.layer=!!$('ak-layer');o.verdeckt=document.querySelectorAll('#ak-layer .ak-k:not(.auf)').length;return o});
  await pg.waitForTimeout(2400);
  await pg.screenshot({path:path.join(OUT,`aufstiegskarten-${label}.png`)});
  const b=await pg.evaluate(async(id)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const m=S.roster.find(x=>x.id===id);const o={};
    o.offen=document.querySelectorAll('#ak-layer .ak-k.auf').length;o.hint=document.querySelector('#ak-layer .ak-hint').textContent;
    const md0=m.md;document.querySelector('#ak-layer .ak-k[data-aki="2"]').click();await w(120);
    document.querySelector('#ak-layer .ak-k[data-aki="2"]').click();await w(120); // Doppelklick darf nicht doppelt wirken
    o.mdPlus=m.md-md0;o.punkte=m.points;await w(1000);
    // nächste Steigerung wird direkt ausgelegt; neue Karten gezogen
    o.naechste=!!$('ak-layer')&&Array.isArray(m.akarten)&&m.akarten.length===3;const gezogen=JSON.stringify(m.akarten);
    document.querySelector('#ak-layer .ak-spaeter').click();await w(150);o.zu=!$('ak-layer');
    o.liegenBleiben=JSON.stringify(m.akarten)===gezogen&&m.points===1;
    // Kampfergebnis-Pfad (js/24 ptsHTML/ptsWire)
    let neu=0;const again=()=>{neu++;showOverlay(`<h2>Sieg</h2>${ptsHTML()}`);ptsWire(again,()=>closeOverlay())};again();await w(100);
    o.ergAlt=document.querySelectorAll('#overlay-root [data-ppk]').length;const kb=document.querySelector(`#overlay-root [data-akarte="${id}"]`);o.ergKnopf=!!kb;
    kb.click();await w(100);document.querySelector('#ak-layer .ak-k').click();await w(80); // überspringt Umdrehen
    o.alleAuf=document.querySelectorAll('#ak-layer .ak-k.auf').length;document.querySelector('#ak-layer .ak-k').click();await w(1000);
    o.ergDbg=[m.points,!!$("ak-layer"),neu,!!document.querySelector("#overlay-root [data-akarte]")];o.ergFertig=m.points===0&&!$('ak-layer')&&neu>=2&&!document.querySelector(`#overlay-root [data-akarte="${id}"]`);closeOverlay();
    // Balance: exakter Erwartungswert (gierig = obere Schranke), Bot-Pfad
    const nah={weapon:Object.keys(WEAPONS).find(k=>!WEAPONS[k].ranged&&!WEAPONS[k].natural)},fern={weapon:Object.keys(WEAPONS).find(k=>WEAPONS[k].ranged)};
    o.evNah=+akErwartung(nah).toFixed(4);o.evFern=+akErwartung(fern).toFixed(4);
    const gw=akGewichte(fern);o.evFernPassend=+akErwartung(fern,cs=>{let b=0,bv=-1;cs.forEach((c,i)=>{const v=akNorm(c)*(gw[c.k]>=2?1:.5);if(v>bv){bv=v;b=i}});return b}).toFixed(4);
    let fernOben=0;for(let i=0;i<300;i++)if(akZiehe(fern).some(c=>c.k==='rs'))fernOben++;o.fernAnteil=fernOben/300;
    const g1=Object.keys(PERKS).every(k=>AK_CFG.werte[k][1]===({hp:6,ms:4,rs:4,md:3,rd:3,init:6})[k]);o.gutGleichFest=g1;
    m.points=1;const ms0=m.ms;PERKS.ms.f(m);m.points--;o.bot=m.ms===ms0+4&&m.points===0;
    o.sog=typeof window.SOG_EXTRA==='function'?window.SOG_EXTRA():-1;return o},a.id);
  const o={...a,...b};
  const ok=o.alteKnoepfe===0&&o.kartenKnopf&&o.layer&&o.verdeckt===3&&o.offen===3&&o.mdPlus===5&&o.punkte===1&&o.naechste&&o.zu&&o.liegenBleiben
    &&o.ergAlt===0&&o.ergKnopf&&o.alleAuf===3&&o.ergFertig&&o.evNah>.97&&o.evNah<1.03&&o.evFern>.97&&o.evFern<1.03&&o.evFernPassend<=o.evFern&&o.fernAnteil>.7&&o.gutGleichFest&&o.bot&&o.sog>=2&&!errs.length;
  if(!ok)bad++;console.log(ok?'OK ':'!! ',label,JSON.stringify(o),errs.join(' | '));
  // Bild der Erinnerung im Bogen (Knopf)
  await pg.evaluate(async(id)=>{const m=S.roster.find(x=>x.id===id);m.points=2;delete m.akarten;renderCamp();await new Promise(r=>setTimeout(r,200));const e=document.querySelector('#view-camp .ak-start');if(e)e.scrollIntoView({block:'center'})},a.id);
  await pg.waitForTimeout(300);await pg.screenshot({path:path.join(OUT,`aufstiegskarten-knopf-${label}.png`)});
  await ctx.close()}
 await br.close();srv.close();console.log(bad?`ERGEBNIS: ${bad} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(bad?1:0)})();
