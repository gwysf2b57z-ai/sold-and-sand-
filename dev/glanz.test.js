// Prüft v58 „Glanz“: Bibliotheken geladen, Glut-Ebene (PixiJS) über dem Schlachtfeld, Klänge, Banner.
// Start: node dev/glanz.test.js [ausgabeordner]
const { chromium, devices } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'production/qa/evidence');
fs.mkdirSync(OUT, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let fail = 0;
  for (const [label, opts] of [['desktop', { viewport: { width: 1400, height: 900 } }], ['handy', devices['Pixel 7']]]) {
    const ctx = await browser.newContext(opts); const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error' || /Glut-Ebene aus/.test(m.text())) errs.push(m.type() + ': ' + m.text()) });
    await page.goto(`http://localhost:${port}/index.html`); await page.waitForTimeout(1200);
    const r0 = await page.evaluate(() => ({ gsap: typeof gsap, howl: typeof Howl, gs: document.body.classList.contains('gs') }));
    await page.mouse.click(5, 5); // erste Berührung: Klänge laden
    await page.evaluate(() => { newGame(); closeOverlay(); showView('world'); startBattle({ tpl: 0, tier: 1, biome: 'sumpf', reward: 100, title: 'Probe' }); });
    await page.waitForFunction(() => window.PIXI && document.getElementById('fx-layer'), null, { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => beginFight()); await page.waitForTimeout(400);
    // ein paar Treffer und ein Fall erzeugen
    await page.evaluate(async () => { const p = B.units.find(u => u.side === 'p'), e = B.units.filter(u => u.side === 'e');
      fxHit(e[0], 20, 12, .95); fxHit(e[1] || e[0], 8, 0, .3); B.proj = { from: center(p.c, p.r), to: center(e[0].c, e[0].r), t0: performance.now(), dur: 900, kind: 'arrow' }; });
    await page.waitForTimeout(250);
    const r1 = await page.evaluate(() => { const c = document.getElementById('fx-layer'); return { layer: !!c, shown: c && c.style.display !== 'none', w: c && c.clientWidth, cvw: cv.clientWidth, parts: PX.parts.length, embers: PX.embers.length, bloom: !!(PX.glowL && PX.glowL.filters), sounds: Object.keys(GL.snd).length, banner: !!document.getElementById('fx-banner') } });
    await page.screenshot({ path: path.join(OUT, `v58-glanz-${label}.png`) });
    // Dialog-Animation und Goldzähler
    await page.evaluate(() => { S.gold += 250; renderPurse(); showOverlay('<h2>Probe</h2><p>Zeile 1</p><p>Zeile 2</p><button>OK</button>'); }); await page.waitForTimeout(600);
    const r2 = await page.evaluate(() => { const d = document.querySelector('#overlay-root .dialog'); return { op: d && getComputedStyle(d).opacity } }); await page.evaluate(() => closeOverlay());
    // FX ½ schaltet die Ebene ab
    await page.evaluate(() => document.getElementById('b-fx').click()); await page.waitForTimeout(200);
    const r3 = await page.evaluate(() => { const c = document.getElementById('fx-layer'); const v = c && c.style.display; document.getElementById('b-fx').click(); return v });
    console.log(label, JSON.stringify({ r0, r1, r2, fxLowHidden: r3 === 'none' }), errs.length ? '\n  FEHLER: ' + errs.join('\n  ') : '');
    if (errs.length || r0.gsap !== 'object' || r0.howl !== 'function' || !r1.layer || !r1.shown || r1.w !== r1.cvw || r3 !== 'none') fail = 1;
    await ctx.close();
  }
  await browser.close(); srv.close(); console.log(fail ? 'ERGEBNIS: Fehler' : 'ERGEBNIS: ok'); process.exit(fail);
})();
