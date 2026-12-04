// Automatischer Rauchtest für "Sold und Stahl".
// Start: node dev/smoketest.js [anzahlKaempfe] [anzahlTage]
// Lädt index.html in Chromium (Desktop + Handy), spielt Kämpfe per KI auf beiden Seiten,
// lässt Tage vergehen und meldet alle JS-Fehler. Exit-Code 1 bei Fehlern.
const { chromium, devices } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const FIGHTS = +process.argv[2] || 12;
const DAYS = +process.argv[3] || 40;

function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
  const srv = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
  });
  return new Promise(r => srv.listen(0, () => r(srv)));
}

async function run(browser, port, label, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(`[${label}] pageerror: ${e.message}\n${(e.stack || '').split('\n').slice(0, 4).join('\n')}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`[${label}] console.error: ${m.text()}`); });
  await page.goto(`http://localhost:${port}/index.html`);
  await page.waitForTimeout(1500);
  const report = await page.evaluate(async ({ FIGHTS, DAYS }) => {
    const out = { fights: [], days: 0, notes: [] };
    const process_dbg = false; const wait = ms => new Promise(r => setTimeout(r, ms));
    SPEED = 400;
    newGame(); showView('world');
    // Kämpfe: alle Aufträge, verschiedene Gelände und Stufen
    const biomes = Object.keys(BIOMES);
    for (let i = 0; i < FIGHTS; i++) {
      const tpl = i % CONTRACTS.length, tier = i % 4, biome = biomes[i % biomes.length];
      S.roster.forEach(m => { m.hp = m.hpMax; m.inj = []; });
      if (S.roster.length < 3) { S.roster.push(makeMerc('waechter',{weapon:'schild',lvl:2,job:'schildtraeger'}), makeMerc('bauer',{lvl:2,job:'haudegen'}), makeMerc('jaeger',{lvl:2,job:'schuetze'})); }
      const rec = { tpl: CONTRACTS[tpl].title, tier, biome, result: null, rounds: 0 }; const w0 = S.wins||0, n0 = S.roster.length;
      try {
        startBattle({ tpl, tier, biome, reward: 100, title: 'Test' });
        await wait(50); beginFight();
        const t0 = Date.now();
        while (B && !B.over && Date.now() - t0 < 60000) {
          const u = B.order[B.idx];
          if (u && !u.dead && u.side === 'p' && !B.busy) { await runAI(u); }
          await wait(20);
          if (B && B.round > 60) { rec.note = 'über 60 Runden'; break; }
        }
        rec.rounds = B ? B.round : -1; rec.won = (S.wins||0) > w0 ? 'Sieg' : 'Niederlage'; rec.lost = n0 - S.roster.length; if (process_dbg) rec.dbg = B.units.map(u=>u.side+':'+u.name+':'+Math.round(u.hp)+(u.dead?'†':'')).join(' ')+' || '+B.log.slice(0,4).map(l=>l.t||JSON.stringify(l)).join(' / ');
        rec.result = !B ? 'B weg' : B.over ? 'fertig' : 'HÄNGT (Zeitlimit)';
        // Abschluss-Overlay wegklicken, zurück zur Welt
        await wait(200);
        try { if (typeof closeOverlay === 'function') closeOverlay(); } catch (e) {}
        B = null; showView('world');
      } catch (e) { rec.result = 'FEHLER: ' + e.message; rec.stack = (e.stack||'').split('\n').slice(0,3).join(' | '); try { B = null; showView('world'); } catch (e2) {} }
      out.fights.push(rec);
    }
    // Reise- und Tagessimulation
    for (let d = 0; d < DAYS; d++) {
      try { restDay(); } catch (e) { out.notes.push('restDay: ' + e.message + ' @' + (e.stack||'').split('\n')[1]); break; }
      if (d % 5 === 0) { try { showView('camp'); showView('world'); } catch (e) { out.notes.push('Ansicht: ' + e.message); } }
      if (S.gold < 300) S.gold = 2000;
      if (S.food < 10) S.food = 50;
      out.days++;
      if (d === DAYS - 1) out.rosterAfterDays = S.roster.length;
    }
    try { save(); const s = load(); if (!s) out.notes.push('Speichern/Laden liefert nichts'); } catch (e) { out.notes.push('save/load: ' + e.message); }
    out.day = S.day; out.wins = S.wins; out.roster = S.roster.length; out.gold = S.gold;
    return out;
  }, { FIGHTS, DAYS });
  // Klick-Test: zufällige sichtbare Knöpfe in Welt und Lager drücken
  const clicks = +(process.env.CLICKS || 150);
  const clickLog = [];
  for (let i = 0; i < clicks; i++) {
    try {
      const n = await page.evaluate(() => {
        if (typeof B !== 'undefined' && B && !B.over) return 'kampf';
        const vis = [...document.querySelectorAll('button:not([disabled]), [data-act]')].filter(e => e.offsetParent && !/neu|new|löschen|delete|reset|laden/i.test(e.textContent + (e.dataset.act||'')));
        if (!vis.length) { showView(Math.random() < .5 ? 'camp' : 'world'); return 'ansicht'; }
        const e = vis[Math.floor(Math.random() * vis.length)]; const t = (e.textContent || e.dataset.act || '').trim().slice(0, 30); e.click(); return t;
      });
      clickLog.push(n);
      if (n === 'kampf') { await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (B.setup) beginFight(); const t0 = Date.now(); while (B && !B.over && Date.now() - t0 < 30000) { const u = B.order[B.idx]; if (u && !u.dead && u.side === 'p' && !B.busy) await runAI(u); await w(20); } }); }
      await page.waitForTimeout(40);
    } catch (e) { errors.push(`[${label}] Klick-Test: ${e.message.split('\n')[0]}`); break; }
  }
  report.clicks = clickLog.length;
  if (errors.length) report.lastClicks = clickLog.slice(-8).join(' → ');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT.replace('.png', `-${label}.png`) });
  await ctx.close();
  return { label, report, errors };
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch();
  const results = [];
  results.push(await run(browser, port, 'desktop', { viewport: { width: 1400, height: 900 } }));
  results.push(await run(browser, port, 'handy', { ...devices['Pixel 7'] }));
  await browser.close(); srv.close();
  let bad = 0;
  for (const r of results) {
    console.log(`\n=== ${r.label}: ${r.report.days} Tage, Tag ${r.report.day}, ${r.report.roster} Leute, ${r.report.clicks} Klicks`); if (r.report.lastClicks) console.log('    letzte Klicks: ' + r.report.lastClicks);
    for (const f of r.report.fights) { const ok = f.result === 'fertig'; if (!ok) bad++; console.log(`${ok ? 'OK ' : '!! '} ${f.tpl} | Stufe ${f.tier} | ${f.biome} | ${f.result} | ${f.won} (−${f.lost}) | Runden ${f.rounds}${f.note ? ' | ' + f.note : ''}${f.stack ? '\n     ' + f.stack : ''}${f.dbg ? '\n     ' + f.dbg : ''}`); }
    for (const n of r.report.notes) { bad++; console.log('!!  ' + n); }
    const uniq = [...new Set(r.errors)];
    for (const e of uniq) { bad++; console.log('!!  ' + e); }
  }
  console.log(bad ? `\nERGEBNIS: ${bad} Probleme` : '\nERGEBNIS: keine Fehler gefunden');
  process.exit(bad ? 1 : 0);
})();
