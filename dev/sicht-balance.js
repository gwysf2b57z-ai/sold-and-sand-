// Messung v69: Kompanie mit zwei starken Schützen (wie Meiks Spielstand) gegen Gefahr 3–5, mit und ohne js/52.
// Start: node dev/sicht-balance.js [kaempfe-je-seite] [frueh]  (frueh = Startkompanie gegen Gefahr 0–2)
const { chromium } = require('playwright');const path=require('path'),http=require('http'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');const N=+process.argv[2]||20;const FRUEH=process.argv[3]==='frueh';const CFG=JSON.parse(process.argv[4]||'{}');
function serve(){const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});return new Promise(r=>s.listen(0,()=>r(s)))}
(async()=>{const srv=await serve();const br=await chromium.launch();const pg=await br.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(`http://localhost:${srv.address().port}/index.html`);await pg.waitForTimeout(1500);
 const r=await pg.evaluate(async([N,FRUEH,CFG])=>{const SD0={...SD};const w=ms=>new Promise(r=>setTimeout(r,ms));SPEED=400;newGame();showView('world');S.day=150;
  S.roster=[];const mk=(bg,o,b)=>{const m=makeMerc(bg,o);Object.assign(m,b);m.hp=m.hpMax;m.deployed=true;S.roster.push(m)};
  mk('jaeger',{lvl:15,job:'schuetze',weapon:'kriegslangbogen'},{rs:125,rd:40,md:30,ms:60,hpMax:110});mk('jaeger',{lvl:15,job:'schuetze',weapon:'hornbogen'},{rs:115,rd:40,md:30,ms:60,hpMax:110});
  for(let i=0;i<4;i++)mk('waechter',{lvl:15,job:i?'haudegen':'schildtraeger',weapon:i?'beil':'schild'},{ms:105,md:45,rd:40,hpMax:150});
  if(FRUEH){newGame();S.roster.forEach(m=>m.deployed=true)}
  const snap=JSON.stringify(S.roster);let kill=null;
  const da=doAttack;doAttack=async function(a,t,ab){const was=t.dead;const res=await da.apply(this,arguments);if(!was&&t.dead&&kill){const k=a.side==='p'?(WEAPONS[a.weapon].ranged?'pf':'pn'):'e';kill[k]++}return res};
  const out={};for(const an of[false,true]){Object.assign(SD,SD0,an?CFG:{});SD.an=an;const o={siege:0,runden:0,pf:0,pn:0,e:0,haenger:0};kill=o;
   for(let i=0;i<N;i++){S.roster=JSON.parse(snap);const w0=S.wins||0;startBattle({tpl:i%CONTRACTS.length,tier:FRUEH?i%3:3+i%3,biome:Object.keys(BIOMES)[i%Object.keys(BIOMES).length],reward:100,title:'Mess'});await w(20);beginFight();
    const t0=Date.now();while(B&&!B.over&&Date.now()-t0<60000){const u=B.order[B.idx];if(u&&!u.dead&&u.side==='p'&&!B.busy)await runAI(u);await w(10)}
    if(B&&!B.over)o.haenger++;o.runden+=B?B.round:0;if((S.wins||0)>w0)o.siege++;await w(100);try{closeOverlay()}catch(e){}B=null;showView('world')}
   o.fernAnteil=Math.round(100*o.pf/Math.max(1,o.pf+o.pn));o.runden=+(o.runden/N).toFixed(1);out[an?'mit52':'ohne52']=o}
  return out},[N,FRUEH,CFG]);
 console.log(JSON.stringify(r),errs.slice(0,3).join(' | '));await br.close();srv.close()})();
