// Test v97: Ruhe zwischen den Kämpfen (js/340) samt langsamerem Licht (js/30), selteneren Stufen (js/08) und Reisetempo (js/29).
// Start: node dev/ruhe.test.js [bildordner]
const { chromium, devices } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..'), OUT = process.argv[2];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
let bad = 0; const ok = (b, t) => { if (!b) bad++; console.log((b ? 'OK  ' : '!!  ') + t); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const br = await chromium.launch();
  for (const [name, o] of [['Desktop', { viewport: { width: 1400, height: 900 } }], ['Handy', { ...devices['Pixel 7'], defaultBrowserType: undefined }]]) {
    const ctx = await br.newContext(o), page = await ctx.newPage(), fehler = []; page.on('pageerror', e => fehler.push(e.message));
    await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForTimeout(1500);
    const r = await page.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), o = {}; SPEED = 400; newGame(); ensureStory(); S.story.pro = true; S.story.dlg = null; closeOverlay(); S.lehr306 = { ok: {}, aus: 1 }; showView('world');
      // Stufen: 2,5-facher Bedarf, anderthalbfacher Zuwachs
      const m = S.roster[0]; m.lvl = 3; m.xp = 0; const v = [m.hpMax, m.ms, m.md]; gainXp__44_vor(m, 0, []); m.xp = xpNeed(3) - 1; gainXp(m, 2, []); o.need = xpNeed(3); o.lvl = m.lvl; o.plus = [m.hpMax - v[0], m.ms - v[1], m.md - v[2]];
      // Licht: über 20 Tage in 5-Stunden-Schritten wechselt es selten
      const zaehl = f => { const d = S.day, h = S.hours; let n = 0, a = null; for (let t = 0; t < 480; t += 5) { S.day = 1 + Math.floor(t / 24); S.hours = t % 24; const x = todOf(f()).night >= .5; if (a !== null && a !== x) n++; a = x; } S.day = d; S.hours = h; return n; };
      o.lichtNeu = zaehl(lichtStunde); o.lichtAlt = zaehl(() => S.hours); S.day = 1; S.hours = 0; o.start = lichtStunde();
      // Kampf mit Kleinkram: Fenster bleibt aufgeräumt
      S.active = null; S.day = 9; S.roster.forEach(x => { x.hp = x.hpMax; x.deployed = true; });
      startBattle({ tpl: 0, tier: 0, biome: 'ebene', reward: 100, title: 'Test', place: 'Hier' }); await w(60); if (B.setup) beginFight(); B.busy = true;
      const s = B.units.find(u => u.side === 'p'); h82Of(s).dmg = 60; B.wr80 = [{ w: 'Speer', m: s.name, rang: 'Kerbe', name: 'Probe', bonus: 1 }]; B.units.filter(u => u.side !== 'p').forEach(u => { u.dead = true; u.hp = 0; }); finishBattle('win'); await w(1300);
      const d = document.querySelector('#overlay-root .dialog'), k = d.querySelector('details.abk-more'); o.titel = d.querySelector('h2').textContent;
      o.offenliegend = d.querySelectorAll(':scope>.kampf66,:scope>.wr80-box,:scope>.h82-card,.bg-faden').length; o.imBericht = !!k.querySelector('.h82-card') && !!k.querySelector('.wr80-box') && /Sammelbuch/.test(k.textContent); o.zu = !k.open;
      o.toast = !!document.querySelector('#sb65-toast.an,.tw81-toast,.k83-toast'); o.weiter = !!document.getElementById('ov-weiter');
      // nach dem Punkteverteilen wird neu gezeichnet: Meldung bleibt genau einmal
      leise340('Probezeile'); showOverlay('<h2>Sieg</h2><p class="muted">Test</p><ul><li>Belohnung: +1 Gold</li></ul><button class="primary" id="ov-back">Zur Weltkarte</button>'); o.einmal = (document.querySelector('#overlay-root').textContent.match(/Probezeile/g) || []).length;
      return o; });
    if (OUT) { await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, `ruhe-sieg-${name.toLowerCase()}.png`) }); }
    const l = await page.evaluate(async () => {
      const o = {}; closeOverlay(); B = null; showView('world'); const P = S.party, t0 = S.day * 24 + S.hours, auf = h => { const t = t0 + h; S.day = Math.floor(t / 24); S.hours = t % 24; };
      S.towns = S.towns.filter(t => !(t.c === P.c && t.r === P.r)); S.bands = [{ id: 999, name: 'Probe', c: P.c + 1, r: P.r, foes: ['dieb'], cool: 0, tier: 0, loot: 0 }]; sagaInit(); S.saga.next = 1;
      o.bandeRuhe = bandContact(); o.sagaRuhe = sagaDue(); o.eventRuhe = await runEvent(); o.keinFenster = !document.querySelector('#overlay-root .dialog');
      for (let i = 0; i < 20; i++) moveBands(); o.steht = S.bands[0].c === P.c + 1 && S.bands[0].r === P.r; S.bands[0].c = P.c; o.selbst = !!bandContact(); S.bands[0].c = P.c + 1;
      auf(31); o.bandeDanach = !!bandContact(); o.sagaDanach = sagaDue(); const p = runEvent(); o.eventDanach = !!document.querySelector('#overlay-root .dialog'); closeOverlay();
      auf(60); o.abstand = !sagaDue(); auf(100); o.wieder = sagaDue();
      delete S.ruhe340; o.alt = sagaDue() === true && !!bandContact(); SPEED = 8; const a = reiseMs(250); SPEED = 1; o.reise = [reiseMs(250), a]; W.hT = 0; renderWorld(); return o; });
    ok(r.need === 500 && r.lvl === 4 && r.plus.join() === '5,3,2', `${name}: Stufe kostet das 2,5-Fache und gibt anderthalbfach (${r.need} EP, ${r.plus})`);
    ok(r.lichtNeu <= r.lichtAlt / 4 && r.start === 8, `${name}: Tag und Nacht wechseln in 20 Tagen ${r.lichtNeu}× statt ${r.lichtAlt}×`);
    ok(r.titel === 'Sieg' && !r.offenliegend && r.imBericht && r.zu, `${name}: Kleinkram steht zugeklappt im Bericht`);
    ok(!r.toast && !r.weiter && r.einmal === 1, `${name}: keine Einblendungen, kein „Weiter“ ohne Auftrag (${[r.toast, r.weiter, r.einmal]})`);
    ok(!l.bandeRuhe && !l.sagaRuhe && l.eventRuhe === null && l.keinFenster && l.steht && l.selbst, `${name}: Ruhe nach dem Kampf, eigener Angriff geht`);
    ok(l.bandeDanach && l.sagaDanach && l.eventDanach && l.abstand && l.wieder && l.alt, `${name}: danach geht es mit Abstand weiter, alter Spielstand läuft ${JSON.stringify(l)}`);
    ok(l.reise.join() === '250,125', `${name}: Reisetempo ${l.reise}`); ok(!fehler.length, `${name}: keine JS-Fehler ${fehler.join(' | ')}`); await ctx.close();
  }
  await br.close(); srv.close(); console.log(bad ? `ERGEBNIS: ${bad} Probleme` : 'ERGEBNIS: keine Fehler gefunden'); process.exit(bad ? 1 : 0);
})();
