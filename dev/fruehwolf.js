// Messung Frühspiel-Wolfskampf (js/86): Spiel-KI auf beiden Seiten, Kompanie Tag 4, Stufe 1, 3 Söldner.
// Start: node dev/fruehwolf.js [kaempfe=12] [woelfe=3] [modus=beide|alt|neu]
// „alt“ schaltet js/86 ab (FS86.aus=true), „neu“ misst mit Frühschutz.
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..'); const [N = 12, WOELFE = 3, MODUS = 'beide'] = process.argv.slice(2);
function serve() { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); return new Promise(r => s.listen(0, () => r(s))); }
async function lauf(br, port, modus) { const pg = await (await br.newContext()).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://localhost:${port}/index.html`); await pg.waitForTimeout(1500);
  const res = await pg.evaluate(async ([N, WOELFE, modus]) => { const w = ms => new Promise(r => setTimeout(r, ms)); SPEED = 400;
    if (typeof FS86 !== 'undefined') FS86.aus = modus === 'alt';
    newGame(); try { ensureStory(); S.story.pro = true; S.story.dlg = null; } catch (e) { } try { closeOverlay(); } catch (e) { }
    S.day = 4; const bgs = Object.keys(BGS); while (S.roster.length < 3) S.roster.push(makeMerc(bgs[S.roster.length % bgs.length])); S.roster = S.roster.slice(0, 3);
    S.roster.forEach(m => { m.lvl = 1; m.hp = eff(m).hpMax; m.deployed = true; });
    const T = S.towns[0]; S.party = { c: T.c, r: T.r }; const snap = JSON.stringify(S); const out = [];
    for (let i = 0; i < N; i++) { S = JSON.parse(snap);
      const c = { event: true, title: 'Wölfe an der Weide', place: '', reward: 50, foes: Array(WOELFE).fill('wolf'), biome: 'ebene' };
      const w0 = S.wins; startBattle(c); await w(150); if (B.setup) beginFight(); const t0 = Date.now();
      while (B && !B.over && Date.now() - t0 < 120000) { const u = B.order[B.idx]; if (u && !u.dead && u.side === 'p' && !B.busy) await runAI(u); await w(8); if (B && B.round > 45) { finishBattle('retreat'); break; } }
      const P = B.units.filter(u => u.side === 'p'), E = B.units.filter(u => u.side === 'e');
      out.push({ sieg: S.wins > w0, tot: P.filter(u => u.dead && !u.downed).length, nE: E.length, eHp: Math.round(E.reduce((a, u) => a + u.hpMax, 0) / E.length) });
      await w(300); try { closeOverlay(); } catch (e) { } B = null; await w(80); }
    return out; }, [+N, +WOELFE, modus]);
  await pg.close(); const s = res.filter(x => x.sieg).length;
  console.log(`[${modus}] ${WOELFE} Wölfe, Tag 4, St.1 x3: Siege ${s}/${res.length}, Wölfe im Feld Ø ${(res.reduce((a, x) => a + x.nE, 0) / res.length).toFixed(1)}, Wolfsleben Ø ${Math.round(res.reduce((a, x) => a + x.eHp, 0) / res.length)}, Tote ${res.reduce((a, x) => a + x.tot, 0)}, Fehler ${errs.length}`); errs.slice(0, 3).forEach(e => console.log('!! ' + e.slice(0, 300))); return s; }
(async () => { const srv = await serve(), br = await chromium.launch(); const port = srv.address().port;
  for (const m of MODUS === 'beide' ? ['alt', 'neu'] : [MODUS]) await lauf(br, port, m);
  await br.close(); srv.close(); })();
