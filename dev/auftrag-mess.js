// Siegquote je Auftragsvorlage, KI steuert beide Seiten (die Spieler-KI verfolgt Kampfziele nicht, misst also eher zu streng).
// Start: node dev/auftrag-mess.js [Sekunden=60] [Vorlagen, z. B. 9,10,11]
// Die Kompanie passt zum Schwierigkeitsgrad der Vorlage (Tag, Stufe, Zahl, Rüstung), 4 Seiten laufen parallel.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'..'),SEK=+(process.argv[2]||60),TP=(process.argv[3]||'').split(',').filter(Boolean).map(Number);
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
srv.listen(0,async()=>{const br=await chromium.launch();const alle=[];
 await Promise.all([0,1,2,3].map(async k=>{const p=await(await br.newContext({viewport:{width:900,height:700},serviceWorkers:'block'})).newPage();await p.route('**/pixi*',r=>r.abort());p.on('pageerror',e=>console.log('!! '+e.message));await p.goto('http://localhost:'+srv.address().port);await p.waitForTimeout(1500);
  alle.push(...await p.evaluate(async([SEK,TP,von])=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),out=[];window.runSaga=async()=>{};SPEED=1e5;draw=()=>{};// ohne Zeichnen und ohne Glut-Ebene (PixiJS), beides bremst nur
   const ende=Date.now()+SEK*1000;
   const PR={1:[1,1,3,0],2:[4,2,4,0],3:[12,5,5,1],4:[26,8,6,2],5:[46,12,6,3]};// Tag, Stufe, Zahl, Rüstungsstufe
   const liste=CONTRACTS.map((c,i)=>i).filter(i=>!TP.length||TP.includes(i));
   for(let n=Math.floor(von*liste.length/4);Date.now()<ende;n++){const tp=liste[n%liste.length];const C=CONTRACTS[tp],[tag,lvl,zahl,rs]=PR[C.diff];closeOverlay();B=null;newGame();S.formAuto=false;S.day=tag;
    const ak=Object.keys(ARMORS).filter(k=>!ARMORS[k].legendary&&!ARMORS[k].natural&&ARMORS[k].price>0&&(ARMORS[k].tier||0)===rs);const bg=Object.keys(BGS);while(S.roster.length<zahl)S.roster.push(makeMerc(bg[Math.floor(Math.random()*bg.length)]));
    S.roster.forEach(m=>{while((m.lvl||1)<lvl){m.lvl=(m.lvl||1)+1;levelStats(m)}if(rs&&ak.length)m.armor=ak[Math.floor(Math.random()*ak.length)];m.wq=m.aq=Math.max(0,rs-1);m.hp=eff(m).hpMax;m.deployed=true});
    const w0=S.wins;startBattle({tpl:tp,tier:0,biome:Object.keys(BIOMES)[Math.floor(Math.random()*4)],reward:10,title:C.title,place:'X'});const b=B;beginFight();const t0=Date.now();
    while(!b.over&&Date.now()-t0<15000){const u=active();if(u&&u.side==='p'&&!u.dead&&!B.busy)await runAI(u);await w(0)}
    const P=b.units.filter(u=>u.side==='p');out.push([tp,C.diff,C.title,S.wins>w0?1:0,P.filter(u=>u.dead).length/P.length,b.round,b.over?0:1])}return out},[SEK,TP,k]));}));
 const m={};alle.forEach(x=>{const q=m[x[0]]=m[x[0]]||{d:x[1],t:x[2],n:0,s:0,b:0,r:0,o:0};q.n++;q.s+=x[3];q.b+=x[4];q.r+=x[5];q.o+=x[6]});
 Object.entries(m).sort((a,b)=>a[1].d-b[1].d||a[0]-b[0]).forEach(([i,q])=>console.log(`${q.d} ${i.padStart(2)} ${q.t.padEnd(32)} Siege ${q.s}/${q.n}  am Boden ${Math.round(q.b/q.n*100)} %  Runden ${(q.r/q.n).toFixed(1)}${q.o?'  offen '+q.o:''}`));
 await br.close();srv.close()});
