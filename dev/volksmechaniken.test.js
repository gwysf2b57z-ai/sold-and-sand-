// Test der Volksmechaniken (v66): Untote mit Totenbeschwörer, Aufstehen, Grabeskälte.
// Start: node dev/volksmechaniken.test.js [stufe=5] [kaempfe je Volk=4] [gefahr=3]   AUS=1 schaltet die Mechaniken für den Vergleich ab, VOLK=ork nur ein Volk.
const { chromium } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const LVL = +process.argv[2] || 5, N = +process.argv[3] || 4, TIER = +(process.argv[4] || 3), AUS = !!process.env.AUS, VOLK = process.env.VOLK || '';
function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
  const srv = http.createServer((q, s) => { let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch (e) { s.writeHead(400); return s.end(); } if (p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  return new Promise(r => srv.listen(0, () => r(srv)));
}
(async () => {
  const srv = await serve(), port = srv.address().port, browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } }), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(`http://localhost:${port}/index.html`); await page.waitForTimeout(1200);
  const rep = await page.evaluate(async ({ LVL, N, TIER, AUS, VOLK }) => {
    const w = ms => new Promise(r => setTimeout(r, ms)); SPEED = 400; const out = [];
    if (AUS) { const M = VOLK_MECH; M.untot.beschwoerer.chance = 0; M.untot.aufstehen.ueberschuss = 0; M.untot.kaelte.moral = 0; for (const k of ['mensch', 'nord', 'elf', 'zwerg', 'ork']) Object.values(M[k])[0].chance = 0; for (const k of ['echse', 'pardel', 'drache']) Object.values(M[k])[0].ap = 99; }
    newGame(); showView('world');
    const trupp = () => { const jobs = [['waechter', 'schild', 'schildtraeger'], ['bauer', 'zweihaender', 'haudegen'], ['jaeger', 'armbrust', 'schuetze'], ['holzfaeller', 'kriegsbeil', 'haudegen'], ['waechter', 'speer', 'schildtraeger']];
      S.roster = jobs.map(([bg, wpn, job]) => { const m = makeMerc(bg, { lvl: 1 }); m.weapon = wpn; m.armor = job === 'schuetze' ? 'leder' : 'kette'; m.job = job; m.deployed = true;
        while (m.lvl < LVL) gainXp(m, 400, []); let g = 0; const rg = WEAPONS[wpn].ranged; while (m.points > 0 && g++ < 99) { const k = rg ? 'rs' : ['ms', 'md', 'hp'][m.points % 3]; PERKS[k].f(m); m.points--; } m.hp = eff(m).hpMax; return m }); };
    const KAMPF = {
      untot: ['grabfuerst', 'wiedergaenger', 'wiedergaenger', 'wiedergaenger', 'knochenschuetze'],
      mensch: ['hauptmann', 'deserteur', 'deserteur', 'deserteur', 'wilderer'],
      nord: ['klanmann', 'klanmann', 'klanberserker', 'klanmann'],
      elf: ['hainklinge', 'hainlaeufer', 'hainlaeufer', 'hainlaeufer'],
      zwerg: ['sippenwaechter', 'sippenwaechter', 'sippenschuetze', 'sippenschuetze'],
      ork: ['orkkrieger', 'orkkrieger', 'orkjung', 'goblin'],
      echse: ['schuppenkrieger', 'schuppenkrieger', 'sumpfjaeger', 'sumpfjaeger'],
      pardel: ['pardelklinge', 'pardelklinge', 'pardeljaeger', 'pardeljaeger'],
      drache: ['glutwaechter', 'glutwaechter', 'glutwaechter'] };
    const MUSTER = /Totenbeschwörer|steht wieder auf|ruft die Toten|Spuk|Banner|Eisnebel|Wurzeln|Pulverfass|explodiert|Explosion|Lunte|Keiler|Anlauf|Fangzunge|halten .* fest|Bolas|Glut/;
    const ges = { win: 0, n: 0 };
    for (const [volk, foes] of Object.entries(KAMPF)) { if (VOLK && VOLK !== volk) continue; const st = { win: 0, runden: 0, ereig: {} };
      for (let i = 0; i < N; i++) { trupp(); const w0 = S.wins;
        startBattle({ title: 'Probe ' + volk, foes: [...foes], tier: TIER, biome: 'ebene', gold: 100, renown: 1 }); await w(30); if (B && B.setup) beginFight(); const t0 = Date.now(); const log = new Set();
        while (B && !B.over && Date.now() - t0 < 90000) { const u = B.order[B.idx]; if (u && !u.dead && u.side === 'p' && !B.busy) await runAI(u); B && B.log.forEach(l => log.add(l.t)); await w(15); if (B && B.round > 40) break; }
        if (B) B.log.forEach(l => log.add(l.t));
        for (const t of log) { const m = t.match(MUSTER); if (m) st.ereig[m[0]] = (st.ereig[m[0]] || 0) + 1 }
        if (i === 0) out.push(`[${volk}] Beispiel: ` + [...log].filter(t => MUSTER.test(t)).slice(0, 5).join(' | '));
        st.runden += B ? B.round : 0; if (S.wins > w0) st.win++;
        await w(80); closeOverlay(); B = null; showView('world'); await w(100); }
      ges.win += st.win; ges.n += N;
      out.push(`[${volk}] Siege ${st.win}/${N}, Ø Runden ${(st.runden / N).toFixed(1)}, Ereignisse ${JSON.stringify(st.ereig)}`); }
    out.push(`GESAMT Stufe ${LVL}, Gefahr ${TIER}, ${AUS ? 'OHNE' : 'MIT'} Mechaniken: Siege ${ges.win}/${ges.n}`);
    return out;
  }, { LVL, N, TIER, AUS, VOLK });
  rep.forEach(l => console.log(l));
  [...new Set(errors)].forEach(e => console.log('!! ' + e));
  await browser.close(); srv.close();
})();
