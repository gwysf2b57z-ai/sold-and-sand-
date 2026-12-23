// Test v98: Schwierigkeit nach echter Stärke (js/341): Stufen seit v97, Schadensdämpfung, Wappnung der Gegner, alte Spielstände.
// Start: node dev/schwierigkeit.test.js
const { chromium, devices } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
let bad = 0; const ok = (b, t) => { if (!b) bad++; console.log((b ? 'OK  ' : '!!  ') + t); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const br = await chromium.launch();
  for (const [name, o] of [['Desktop', { viewport: { width: 1400, height: 900 } }], ['Handy', { ...devices['Pixel 7'], defaultBrowserType: undefined }]]) {
    const ctx = await br.newContext(o), page = await ctx.newPage(), fehler = []; page.on('pageerror', e => fehler.push(e.message));
    await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForTimeout(1500);
    const r = await page.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), o = {}; SPEED = 400; newGame(); ensureStory(); S.story.pro = true; S.story.dlg = null; closeOverlay(); S.lehr306 = { ok: {}, aus: 1 }; showView('world');
      // Stufen: alte zählen einfach, seit v97 erspielte anderthalbfach
      S.roster.forEach(m => { m.lvl = 10; delete m.st97; }); o.alt = kompZuwachs(); S.roster.forEach(m => { m.st97 = 6; }); o.neu = kompZuwachs(); S.roster.forEach(m => { m.st97 = 0; });
      const m = S.roster[0]; m.xp = xpNeed(m.lvl) - 1; gainXp(m, 5, []); o.zaehlt = m.st97; o.lvl = m.lvl; m.lvl = 10; m.st97 = 0;
      // Dämpfung: normaler Schaden bleibt, großer wird kleiner, mehr bleibt mehr
      const W0 = { min: 40, max: 60 }; o.d = [50, 87, 100, 200, 300].map(d => schadenDaempfen341(d, W0)); o.leer = schadenDaempfen341(80, null);
      // Wappnung: braucht Ruhm UND Vorsprung, nicht bei leichten Gegnern, Ausrüstung zählt nicht
      const kampf = async tier => { S.active = null; const z = Math.random; Math.random = () => .42; startBattle({ tpl: 7, tier, biome: 'ebene', reward: 100, title: 'Test', place: 'Hier' }); Math.random = z; await w(40); const e = B.units.filter(u => u.side === 'e'), r = { hp: e.reduce((a, u) => a + u.hpMax, 0), rz: Math.max(0, ...e.map(u => u.wa341 || 0)), log: B.log.some(l => /gewappnet\./.test(l.t || '')) && B.log.some(l => /Taten sind bekannt/.test(l.t || '')) }; B = null; closeOverlay(); showView('world'); await w(20); return r; };
      const stark = x => S.roster.forEach(m => { m.ms = 57 + 4 * m.lvl + x; m.rs = 30; m.weapon = 'speer'; m.armor = 'kette'; });
      S.renown = 0; stark(40); o.ohneRuhm = await kampf(5); S.renown = 1500; stark(-20); o.schwach = await kampf(5); stark(60); o.mit = await kampf(5); o.leicht = await kampf(1); o.wa = wappnung341();
      const lw = Object.keys(WEAPONS).find(k => WEAPONS[k].legendary && !WEAPONS[k].ranged); S.roster.forEach(m => { m.weapon = lw; m.wq = 3; }); o.waLeg = wappnung341();
      // Speichern und Laden behält st97
      m.st97 = 4; save(); o.geladen = load().roster[0].st97; return o; });
    ok(r.alt === 8 && r.neu === 11, `${name}: Gegnerwachstum alt ${r.alt}, mit 6 neuen Stufen ${r.neu}`);
    ok(r.zaehlt === 1 && r.lvl === 11, `${name}: neue Stufe wird gemerkt (${r.zaehlt})`);
    ok(r.d[0] === 50 && r.d[1] === 87 && r.d[2] < 100 && r.d[3] < 200 && r.d[4] > r.d[3] && r.d[3] > r.d[2] && r.leer === 80, `${name}: Schadensdämpfung ${r.d}`);
    ok(r.ohneRuhm.rz === 0 && !r.ohneRuhm.log, `${name}: ohne Ruhm unverändert`);
    ok(r.schwach.rz === 0, `${name}: berühmt, aber geschwächt: keine Wappnung`);
    ok(r.mit.rz > 2 && r.mit.hp > r.ohneRuhm.hp * 1.5 && r.mit.log, `${name}: Ruhm und Vorsprung wappnen Gegner (${r.ohneRuhm.hp} → ${r.mit.hp} Leben)`);
    ok(r.wa === 2.5 && r.waLeg === r.wa, `${name}: legendäre Ausrüstung erhöht die Wappnung nicht`);
    ok(r.leicht.rz === 0, `${name}: leichte Gegner bleiben leicht`);
    ok(r.geladen === 4, `${name}: Spielstand behält neue Stufen`);
    ok(!fehler.length, `${name}: keine Fehler ${fehler.slice(0, 2)}`); await ctx.close();
  }
  await br.close(); srv.close(); console.log(bad ? `ERGEBNIS: ${bad} Probleme` : 'ERGEBNIS: keine Fehler gefunden'); process.exit(bad ? 1 : 0);
})();
