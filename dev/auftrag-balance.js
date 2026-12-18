// Balance-Messung einzelner Aufträge: Spiel-KI auf beiden Seiten, frische Kompanie mit Startausrüstung.
// Start: node dev/auftrag-balance.js "<Titel>" tag stufe anzahl gefahr kaempfe  (z. B. "Deserteure jagen" 25 4 6 1 10)
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..'); const [TITEL = 'Deserteure jagen', TAG = 25, ST = 4, N_M = 6, GEF = 1, N = 10, MODUS = 'neu'] = process.argv.slice(2);
function serve() { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); return new Promise(r => s.listen(0, () => r(s))); }
(async () => { const srv = await serve(), br = await chromium.launch(), pg = await (await br.newContext()).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForTimeout(1500);
  const res = await pg.evaluate(async ([TITEL, TAG, ST, N_M, GEF, N, MODUS]) => { const w = ms => new Promise(r => setTimeout(r, ms)); SPEED = 400;
    newGame(); try { ensureStory(); S.story.pro = true; S.story.dlg = null; } catch (e) { } try { closeOverlay(); } catch (e) { }
    S.day = TAG; const bgs = Object.keys(BGS); while (S.roster.length < N_M) S.roster.push(makeMerc(bgs[S.roster.length % bgs.length]));
    S.roster.forEach(m => { while ((m.lvl || 1) < ST) { m.lvl = (m.lvl || 1) + 1; levelStats(m); } let g = 0; while (m.points > 0 && g++ < 60) { const r = WEAPONS[m.weapon] && WEAPONS[m.weapon].ranged; const k = r ? (m.points % 3 === 0 ? 'rd' : 'rs') : ['ms', 'md', 'hp'][m.points % 3]; PERKS[k].f(m); m.points--; } m.hp = eff(m).hpMax; m.deployed = true; });
    if (MODUS === 'alt') { FOES.deserteur.ms = [55, 62]; FOES.hauptmann.ms = [66, 72]; FOES.hauptmann.hp = [70, 80]; const cc = CONTRACTS.find(x => x.title === 'Deserteure jagen'); cc.foes = () => [...rep('deserteur', R(2, 3)), 'hauptmann']; }
    const T = S.towns[0]; S.party = { c: T.c, r: T.r }; const tpl = CONTRACTS.findIndex(c => c.title === TITEL); const snap = JSON.stringify(S); const out = [];
    for (let i = 0; i < N; i++) { S = JSON.parse(snap); const c = { tpl, title: TITEL, place: 'X', text: '', diff: CONTRACTS[tpl].diff, reward: 500, target: { c: S.party.c, r: S.party.r }, tier: GEF, biome: 'ebene' };
      const w0 = S.wins; startBattle(c); await w(150); if (B.setup) beginFight(); const t0 = Date.now();
      while (B && !B.over && Date.now() - t0 < 120000) { const u = B.order[B.idx]; if (u && !u.dead && u.side === 'p' && !B.busy) await runAI(u); await w(8); if (B && B.round > 45) { finishBattle('retreat'); break; } }
      const P = B.units.filter(u => u.side === 'p'), E = B.units.filter(u => u.side === 'e'); const hp = P.reduce((a, u) => a + (u.dead ? 0 : u.hp), 0) / P.reduce((a, u) => a + u.hpMax, 0);
      out.push({ sieg: S.wins > w0, rest: +hp.toFixed(2), tot: P.filter(u => u.dead && !u.downed).length, nE: E.length, eMs: Math.round(E.reduce((a, u) => a + u.ms, 0) / E.length), eHp: Math.round(E.reduce((a, u) => a + u.hpMax, 0) / E.length), pMs: Math.round(P.reduce((a, u) => a + u.ms, 0) / P.length), r: B.round });
      await w(300); try { closeOverlay(); } catch (e) { } B = null; await w(80); }
    return out; }, [TITEL, +TAG, +ST, +N_M, +GEF, +N, MODUS]);
  const s = res.filter(x => x.sieg).length, knapp = res.filter(x => x.sieg && x.rest < .5).length;
  console.log(`[${MODUS}] ${TITEL} Tag ${TAG} St.${ST} x${N_M} Gefahr ${GEF}: Siege ${s}/${res.length}, knapp ${knapp}, Gegner Ø ms ${Math.round(res.reduce((a, x) => a + x.eMs, 0) / res.length)} hp ${Math.round(res.reduce((a, x) => a + x.eHp, 0) / res.length)} vs eigene ms ${res[0] && res[0].pMs}, Fehler ${errs.length}`); errs.slice(0, 3).forEach(e => console.log("!! " + e.slice(0, 300)));
  await br.close(); srv.close(); })();
