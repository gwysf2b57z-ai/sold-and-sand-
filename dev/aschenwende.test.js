// Test der Aschenwende (v62): Start, Herolde, Schlund-Wellen, Altstand.
// Start: node dev/aschenwende.test.js [stufe=10] [kaempfe je Ziel=2]
const { chromium, devices } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const LVL = +process.argv[2] || 10, N = +process.argv[3] || 2, TP = +process.argv[4] || 20, MATCH = process.env.MATCH ? +process.env.MATCH : null, DMG = process.env.DMG ? +process.env.DMG : null, KONLY = !!process.env.KONLY;
function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
  const srv = http.createServer((q, s) => { let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch (e) { s.writeHead(400); return s.end(); } if (p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  return new Promise(r => srv.listen(0, () => r(srv)));
}
(async () => {
  const srv = await serve(), port = srv.address().port, browser = await chromium.launch();
  let bad = 0;
  for (const [label, opts] of [['desktop', { viewport: { width: 1400, height: 900 } }], ['handy', { ...devices['Pixel 7'] }]].filter(x => !process.env.ONLY || x[0] === process.env.ONLY)) {
    const ctx = await browser.newContext(opts), page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    await page.goto(`http://localhost:${port}/index.html`); await page.waitForTimeout(1200);
    const rep = await page.evaluate(async ({ LVL, N, label, TP, MATCH, DMG, KONLY }) => {
      const w = ms => new Promise(r => setTimeout(r, ms)); SPEED = 400; const out = []; if (MATCH != null) ASH_MATCH = MATCH; if (DMG != null) ASH_DMG = DMG;
      newGame(); showView('world');
      const veteran = () => { const jobs = [['waechter', 'schild', 'schildtraeger'], ['bauer', 'zweihaender', 'haudegen'], ['jaeger', 'kriegslangbogen', 'schuetze'], ['holzfaeller', 'bartaxt', 'haudegen'], ['waechter', 'pavese', 'schildtraeger'], ['jaeger', 'stahlarmbrust', 'schuetze']];
        S.roster = jobs.map(([bg, wpn, job]) => { const m = makeMerc(bg, { lvl: 1 }); m.weapon = wpn; m.wq = 2; m.armor = job === 'schuetze' ? 'brigant' : 'gotisch'; m.aq = 1; m.job = job; m.deployed = true; m.jrank = { [job]: 3 };
          while (m.lvl < LVL) gainXp(m, 400, []);
          const rg = WEAPONS[wpn].ranged; let g = 0; while (m.points > 0 && g++ < 99) { const k = rg ? (m.points % 3 ? 'rs' : 'rd') : ['ms', 'md', 'hp'][m.points % 3]; PERKS[k].f(m); m.points--; }
          m.tp = TP; m.style = m.style || {}; for (const k of Object.keys(m.style)) m.style[k] += 400; m.style.front = (m.style.front || 0) + 400; m.style.kills = 400;
          g = 0; while (m.tp > 0 && g++ < 40) { let best = null, bv = -1; TREE.forEach((br, bi) => br.nodes.forEach((n, ti) => { if (nodeState(m, bi, ti) === 'open') { const v = brVal(m, br) - ti; if (v > bv) { bv = v; best = n; } } })); if (!best) break; m.talents.push(best.id); m.tp--; }
          m.hp = eff(m).hpMax; return m }); out.tal = S.roster.map(m => m.lvl + ':' + m.talents.length).join(' ') + ' Abgleich +' + ashMatch(); };
      async function fight(ct) { const w0 = S.wins; startBattle(ct); await w(30); if (B && B.setup) beginFight(); const t0 = Date.now();
        while (B && !B.over && Date.now() - t0 < 90000) { const u = B.order[B.idx]; if (u && !u.dead && u.side === 'p' && !B.busy) await runAI(u); await w(15); if (B && B.round > 40) break; }
        const res = { t: ct.title, r: B ? B.round : -1, win: S.wins > w0, over: B && B.over, left: S.roster.length, foes: B ? B.units.filter(u => u.side === 'e').map(u => u.name + ':' + Math.round(u.hp) + (u.dead ? '†' : '')).join(' ') : '' };
        await w(80); const ov = document.querySelector('#overlay-root .dialog'); res.ov = ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 220) : ''; closeOverlay(); B = null; showView('world'); await w(150); return res; }
      S.day = 72; S.crisisDone = 1; S.renown = Math.max(S.renown || 0, 270); /* v64: Wende beginnt mit Ruhmesrang Heerbann */ out.push('ashDue=' + ashDue()); crisisDay(); out.push('gestartet=' + !!S.ash + ' Orte=' + (S.ash && S.ash.sites.length) + ' news=' + (S.news && S.news.title));
      renderWorld(); out.push('Karte: ' + ($('wpanel').textContent.includes('Aschenwende') ? 'Karte da' : 'FEHLT'));
      if (KONLY) { S.ash.sites.forEach(s => { if (s.k !== 'schlund') s.done = S.day }); let wins = 0; for (let i = 0; i < N; i++) { veteran(); const r = await fight(ashWaveBattle(3)); out.push('König frisch: ' + JSON.stringify(r).slice(0, 160)); if (r.win) { wins++; S.ash.king = false; } } out.push('König-Siege ' + wins + '/' + N); return out; }
      for (const s of S.ash.sites.filter(s => s.k !== 'schlund')) for (let i = 0; i < N; i++) { veteran(); const r = await fight(ashHeraldBattle(s)); out.push(JSON.stringify(r)); if (r.win) break; }
      S.ash.sites.forEach(s => { if (s.k !== 'schlund') s.done = s.done || S.day });
      for (let run = 0; run < N; run++) { veteran(); let ok = true; for (let wv = 1; wv <= 3 && ok; wv++) { const r = await fight(ashWaveBattle(wv)); out.push('Welle ' + wv + ': ' + JSON.stringify(r)); ok = r.win; if (ok && wv < 3) { out.push('pending=' + JSON.stringify(S.ash.pending)); const ov = document.querySelector('#ash-go'); out.push('Weiter-Knopf ' + (ov ? 'da' : 'fehlt')); closeOverlay(); S.ash.pending = null; } } if (S.ash.king) break; }
      out.push('Talente ' + out.tal); out.push('König=' + S.ash.king + ' Tiefe=' + S.ash.depth);
      for (let d = 0; d < 9; d++) { S.day++; ashDay(); } out.push('Stufe=' + S.ash.stage + ' Banden=' + S.bands.filter(b => b.ash).length);
      save(); const ld = load(); out.push('Laden ' + (ld ? 'ok' : 'FEHLER'));
      return out;
    }, { LVL, N, label, TP, MATCH, DMG, KONLY });
    console.log(`\n=== ${label}`); rep.forEach(l => console.log(l));
    if (process.env.SHOT) { await page.evaluate(() => { renderWorld() }); await page.screenshot({ path: process.env.SHOT.replace('.png', `-${label}.png`) }); }
    [...new Set(errors)].forEach(e => { bad++; console.log('!! ' + e) });
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(bad ? `\nERGEBNIS: ${bad} Probleme` : '\nERGEBNIS: keine Fehler gefunden'); process.exit(bad ? 1 : 0);
})();
