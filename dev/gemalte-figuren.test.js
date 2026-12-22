// Test: gemalte Kampffiguren (js/321–323). Start: node dev/gemalte-figuren.test.js [ordner-fuer-bilder]
// Prüft: alle Köpfe, Rüstungen, Waffen, Gegner und Tiere werden gemalt, Feinde tragen kein Gesicht der eigenen Leute,
// Kampf und Seitenleiste zeigen dasselbe Gesicht, sichtbare Geschichte, Rückfall auf die alten Figuren ohne Bilddateien.
const {chromium,devices}=require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const TYP={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYP[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
async function lauf(br,label,opts,ohneBilder){const cx=await br.newContext(opts),pg=await cx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' < ')));if(ohneBilder)await pg.route('**/figuren/*',r=>r.abort());
  await pg.goto(`http://localhost:${srv.address().port}/`);await pg.waitForTimeout(1200);
  const o=await pg.evaluate(async leer=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o={},log=[];const el=errLog;errLog=function(a,m,b){if(a==='figuren')log.push(b+': '+m);return el.apply(this,arguments)};
    newGame();ensureStory&&ensureStory();if(S.story){S.story.pro=true;S.story.dlg=null}try{closeOverlay()}catch(e){}
    for(const k in GF_MASS.kopf)gfKopf(k);for(let i=0;i<60&&!leer&&(!gfAtlas()||Object.keys(GF_MASS.kopf).some(k=>!gfKopf(k)));i++)await w(50);
    S.roster.forEach(m=>{m.deployed=true});showView('battle');startBattle({tpl:0,tier:0,biome:'ebene',reward:50,title:'Probe'});await w(50);if(B.setup)beginFight();await w(900);
    if(leer){o.ersatz=!!figureSVG(figOf(S.roster[0]),true).includes('<path')&&!!rigFor(figOf(S.roster[0]));o.log=log.filter(x=>!x.includes('Bild fehlt'));return o}
    const bad=[],pr=(x,n)=>{const A=gfArt(x);if(!A)return bad.push(n+' ohne Bild');for(const t of['cape','legL','schL','fuL','legR','schR','fuR','armB','body','head','armU','armF','weap'])if(!gfTeil(t,A))bad.push(n+' fehlt '+t);if(/schild|bogen/.test(A.w)&&!gfTeil('offh',A))bad.push(n+' fehlt offh');if(!rigFor(x))bad.push(n+' ohne Skelett')};
    const b={side:'p',job:'haudegen',race:'mensch',weapon:Object.keys(WEAPONS)[0],armor:Object.keys(F3ARM)[0]};
    for(const pt in GF_MASS.kopf)pr({...b,pt,race:pt.split('-')[0]},pt);for(const a in F3ARM)pr({...b,armor:a},'Rüstung '+a);
    const wk={};for(const k in WEAPONS)wk[lookW(k)]=wk[lookW(k)]||k;for(const l in wk)if(l!=='biss')pr({...b,weapon:wk[l]},'Waffe '+l);
    let tiere=0;for(const f in FOES){const x={side:'e',foe:f,look:f,race:FOES[f].race,weapon:FOES[f].weapons[0],armor:FOES[f].armors[0]};if(gfTierArt(x)){tiere++;if(GF_TIER.some(n=>!gfTierTeil(gfTierArt(x),n))&&gfTierArt(x)!=='echse')bad.push(f+' Tierteile');if(!rigFor(x).beast)bad.push(f+' kein Tier')}else pr(x,'Gegner '+f)}
    o.fehler=[...new Set(bad)].slice(0,8);o.tiere=tiere;
    const own=new Set(S.roster.map(m=>m.portrait)),E=B.units.filter(u=>u.side!=='p'&&!u.ref&&lookW(u.weapon)!=='biss');o.feinde=E.length;o.gesichter=E.every(u=>u.gfPt)&&!E.some(u=>own.has(u.gfPt));o.verschieden=new Set(E.map(u=>u.gfPt)).size;
    // Stiefel: am Knöchel fest, am Boden flach und nie unter der Grundlinie
    {const R=rigFor({...b,race:'mensch'}),G=Math.max(...['fuL','fuR'].map(n=>R.T[n].bb[1]+R.T[n].bb[3])),bd=[];for(let x=-8;x<=8;x+=2)for(const y of[0,-3,-5.4])for(const by of[0,1.5,3.6]){const M=rigSolve(R,{...RIG0,flx:x,frx:-x,fly:y,fry:y,by});for(const s of['L','R']){const T=R.T['fu'+s].bb,k=R.Q(...GF_J['kno'+s]),a=mPt(M['sch'+s],k),c=mPt(M['fu'+s],k);if(Math.hypot(a[0]-c[0],a[1]-c[1])>.05)bd.push('Knöchel offen '+s);const u=Math.max(...[[T[0],T[1]+T[3]],[T[0]+T[2],T[1]+T[3]]].map(q=>mPt(M['fu'+s],q)[1]));if(y===0&&u>G+.3)bd.push('Stiefel unter Boden '+s+' '+(u-G).toFixed(1))}}o.fehler.push(...new Set(bd))}
    // Gleiches Gesicht, sichtbare Geschichte ändert das Bild
    const m=S.roster[0],k0=GF_KEY.head(gfArt(figOf(m))),b0=GF_KEY.body(gfArt(figOf(m)));m.kills=61;o.geschichte=GF_KEY.head(gfArt(figOf(m)))!==k0&&GF_KEY.body(gfArt(figOf(m)))!==b0;m.kills=0;
    o.menue=figureSVG(figOf(m),true).includes('data:image');errLog=el;o.log=log.slice(0,4);return o},!!ohneBilder);
  if(OUT)await pg.screenshot({path:path.join(OUT,`gemalt-${label}.png`)});
  const ok=!errs.length&&!o.log.length&&(ohneBilder?o.ersatz:!o.fehler.length&&o.tiere>=3&&o.gesichter&&o.verschieden>=Math.min(3,o.feinde)&&o.geschichte&&o.menue);
  console.log(ok?'OK ':'!! ',label,JSON.stringify(o),errs.join(' | '));await cx.close();return ok}
srv.listen(0,async()=>{const br=await chromium.launch(),D={viewport:{width:1280,height:850}},H={...devices['Pixel 7']};
  const r=await Promise.all([lauf(br,'desktop',D),lauf(br,'handy',H),lauf(br,'ohne-bilder',D,true)]);await br.close();srv.close();const n=r.filter(x=>!x).length;console.log(n?`ERGEBNIS: ${n} Probleme`:'ERGEBNIS: keine Fehler gefunden');process.exit(n?1:0)});
