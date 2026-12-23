// Test v99: „Alle warten“, „Runde beenden“ und „Anhalten“ im Kampf (js/342).
// Start: node dev/alle-befehle.test.js [bildordner]
const { chromium, devices } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..'), OUT = process.argv[2];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
let bad = 0; const ok = (b, t) => { if (!b) bad++; console.log((b ? 'OK  ' : '!!  ') + t); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const br = await chromium.launch();
  for (const [name, o] of [['Desktop', { viewport: { width: 1400, height: 900 } }], ['Handy', { ...devices['Pixel 7'], defaultBrowserType: undefined }], ['Handy klein', { ...devices['iPhone SE'], defaultBrowserType: undefined }]]) {
    const ctx = await br.newContext(o), page = await ctx.newPage(), fehler = []; page.on('pageerror', e => fehler.push(e.message));
    await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForTimeout(1500);
    // Kampf mit fester Reihenfolge: Söldner und Gegner abwechselnd, Gegner tun nichts
    await page.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)); SPEED = 1; newGame(); ensureStory(); S.story.pro = true; S.story.dlg = null; closeOverlay(); S.lehr306 = { ok: {}, aus: 1 }; S.day = 9;
      S.roster.forEach(m => { m.hp = m.hpMax; m.deployed = true; }); startBattle({ tpl: 0, tier: 0, biome: 'ebene', reward: 100, title: 'Test', place: 'Hier' }); await w(300);
      window.KI = []; window.KI0 = runAI; runAI = async u => { B.busy = true; renderPanel(); KI.push(u.name); await w(120); B.busy = false; endTurn(); };
      window.stelle = () => { const P = B.units.filter(u => u.side === 'p' && !u.dead), E = B.units.filter(u => u.side !== 'p' && !u.dead), L = []; while (P.length || E.length) { if (P.length) L.push(P.shift()); if (E.length) L.push(E.shift()); } L.forEach(u => { u.waited = false; u.morale = 70; }); B.order = L; B.idx = 0; B.busy = false; KI.length = 0; beginTurn(L[0]); };
      window.zug = async () => { for (let i = 0; i < 200; i++) { await w(30); if (amZug342()) return; } };
      if (B.setup) beginFight(); await zug(); });
    const knopf = async id => { const b = page.locator('#' + id); await b.click({ timeout: 4000 }); };
    // Layout
    await page.evaluate(() => stelle()); await page.waitForTimeout(700);
    if (OUT) await page.screenshot({ path: path.join(OUT, `alle-befehle-${name.toLowerCase().replace(' ', '-')}.png`) });
    const l = await page.evaluate(() => { const P = document.getElementById('panel'), r = P.getBoundingClientRect(), b = [...document.querySelectorAll('#alle342 button')].map(x => x.getBoundingClientRect()); return { n: b.length, hoch: Math.min(...b.map(x => x.height)), drin: b.every(x => x.bottom <= Math.min(innerHeight, r.bottom) + 1 && x.right <= innerWidth), scroll: P.scrollHeight - P.clientHeight }; });
    ok(l.n === 2 && l.hoch >= 36 && l.drin, `${name}: beide Knöpfe ohne Scrollen sichtbar ${JSON.stringify(l)}`);
    // Alle warten: erst alle Gegner, dann die eigenen in alter Reihenfolge
    const soll = await page.evaluate(() => { const p = B.order.filter(u => u.side === 'p').map(u => u.name), e = B.order.filter(u => u.side !== 'p').map(u => u.name); window.R0 = B.round; return { p, e }; });
    await knopf('b-allewarten');
    const w = await page.evaluate(async () => { const z = B.order.map(u => u.name); await zug(); return { z, ki: [...KI], dran: active().name, runde: B.round === R0, ap: active().ap >= active().apMax, zu: document.getElementById('b-allewarten').disabled }; });
    ok(w.z.join() === [...soll.e, ...soll.p].join() && w.ki.join() === soll.e.join() && w.dran === soll.p[0] && w.runde && w.ap && w.zu, `${name}: alle warten, die Gegner ziehen zuerst`);
    // Wer schon gehandelt hat, behält seinen Zug
    const t = await page.evaluate(() => { stelle(); const u = active(); u.ap -= 2; renderPanel(); alleWarten342(); return { bleibt: active() === u && !u.waited, rest: B.order.filter(x => x.side === 'p' && x !== u).every(x => x.waited) && B.order.slice(1).findIndex(x => x.side === 'p') === B.order.filter(x => x.side !== 'p').length }; });
    ok(t.bleibt && t.rest, `${name}: angefangener Zug bleibt, der Rest wartet`);
    // Runde beenden, mit einem Betäubten dabei
    await page.evaluate(() => { stelle(); window.R0 = B.round; window.HP = B.units.map(u => u.c + ',' + u.r).join('|'); B.order.filter(u => u.side === 'p')[1].stun = 1; });
    await knopf('b-rundeende');
    const r = await page.evaluate(async () => { const n = B.order.filter(u => u.side !== 'p').length; for (let i = 0; i < 600 && B.round === R0; i++) await new Promise(r => setTimeout(r, 20)); const ki = KI.slice(0, n), doppelt = new Set(ki).size; await zug(); return { runde: B.round - R0, n, ki: ki.length, doppelt, frei: amZug342() && !rundeAus342() && !!document.getElementById('b-rundeende') }; });
    ok(r.runde === 1 && r.ki === r.n && r.frei, `${name}: Runde beendet, nächste Runde gehört wieder dem Spieler ${JSON.stringify(r)}`);
    // Anhalten
    await page.evaluate(() => { stelle(); window.R0 = B.round; }); await knopf('b-rundeende');
    const q = await page.evaluate(() => { const r = document.getElementById('b-anhalten').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    if (o.hasTouch) await page.touchscreen.tap(...q); else await page.mouse.click(...q);
    const h = await page.evaluate(async () => { await zug(); await new Promise(r => setTimeout(r, 900)); return { zug: amZug342(), runde: B.round === R0, i: B.idx }; });
    ok(h.zug && h.runde && h.i > 0, `${name}: Anhalten gibt den Rest der Runde zurück ${JSON.stringify(h)}`);
    // Echte Gegner: ganze Kämpfe nur mit den beiden Knöpfen, keiner darf hängen
    const k = await page.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)); runAI = KI0; SPEED = 400; const aus = [];
      for (let n = 0; n < 4; n++) { B = null; newGame(); ensureStory(); S.story.pro = true; S.story.dlg = null; closeOverlay(); S.lehr306 = { ok: {}, aus: 1 }; S.roster.forEach(m => { m.hp = m.hpMax; m.deployed = true; }); startBattle({ tpl: 0, tier: 0, biome: 'ebene', reward: 100, title: 'Test', place: 'Hier' }); await w(40); if (B.setup) beginFight();
        const b = B; let i = 0; for (; i < 1500 && !b.over; i++) { if (amZug342()) { if (warteListe342().length && i % 2) alleWarten342(); else rundeBeenden342(); } await w(10); } aus.push(b.over ? 'R' + b.round : 'hängt in R' + b.round); }
      return aus; });
    ok(k.every(x => x[0] === 'R'), `${name}: vier echte Kämpfe laufen durch (${k})`);
    ok(!fehler.length, `${name}: keine JS-Fehler ${fehler.join(' | ')}`); await ctx.close();
  }
  await br.close(); srv.close(); console.log(bad ? `ERGEBNIS: ${bad} Probleme` : 'ERGEBNIS: keine Fehler gefunden'); process.exit(bad ? 1 : 0);
})();
