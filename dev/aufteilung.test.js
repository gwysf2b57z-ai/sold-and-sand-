// Prüft die Aufteilung in js/ und die Fehlerwache:
//  - alle Skripte laden ohne Fehler, Kartensymbole aus sprites/ sind da
//  - Speichern bei vollem Speicher zeigt eine Warnung und schreibt ins Fehlerprotokoll
//  - Fehlerprotokoll erscheint im Spielstand-Dialog
//  - ein alter Spielstand (Code-Datei, optional als Argument) lädt
// Start: node dev/aufteilung.test.js [spielstand.txt] [ausgabeordner]
const { chromium, devices } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const CODE = process.argv[2] && fs.existsSync(process.argv[2]) ? fs.readFileSync(process.argv[2], 'utf8').trim() : null;
const OUT = process.argv[3] || path.join(ROOT, 'production/qa/evidence'); fs.mkdirSync(OUT, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port; const browser = await chromium.launch(); let fail = 0;
  const ok = (c, t) => { console.log((c ? 'OK  ' : '!!  ') + t); if (!c) fail++; };
  for (const [label, opts] of [['desktop', { viewport: { width: 1400, height: 900 } }], ['handy', devices['Pixel 7']]]) {
    const ctx = await browser.newContext(opts); const page = await ctx.newPage(); const errs = [], miss = [];
    page.on('pageerror', e => errs.push(e.message)); page.on('response', r => { if (r.status() >= 400) miss.push(r.url()) });
    await page.goto(`http://localhost:${port}/index.html`); await page.waitForTimeout(1500);
    const r0 = await page.evaluate(() => ({ spr: sprOK(), n: document.querySelectorAll('script[src^="js/"]').length, S: !!S }));
    ok(r0.spr && r0.S && !errs.length && !miss.length, `[${label}] ${r0.n} Skripte geladen, Kartensymbole da, keine Fehler ${errs.concat(miss).join(' | ')}`);
    // Speicher voll simulieren
    const r1 = await page.evaluate(() => { const orig = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('soldundstahl-v') || k === 'soldundstahl-meta') { const e = new Error('The quota has been exceeded.'); e.name = 'QuotaExceededError'; throw e } return orig.call(this, k, v) };
      save(); Storage.prototype.setItem = orig; const el = document.getElementById('savefail-note'); return { shown: !!el && el.offsetHeight > 0, text: el && el.innerText, log: errLogRead().filter(x => x.kind === 'speichern').length } });
    ok(r1.shown && /Speicher des Browsers ist voll/.test(r1.text) && r1.log >= 1, `[${label}] Speicherfehler sichtbar: "${(r1.text || '').split('\n')[0]}", Protokoll ${r1.log}`);
    await page.screenshot({ path: path.join(OUT, `aufteilung-speicherfehler-${label}.png`) });
    await page.evaluate(() => { const n = document.getElementById('savefail-note'); if (n) n.remove(); openSaveDlg() }); await page.waitForTimeout(400);
    const r2 = await page.evaluate(() => { const d = document.querySelector('#overlay-root details'); if (d) d.open = true; return { has: !!d && /Fehlerprotokoll \(\d+\)/.test(d.innerText) } });
    ok(r2.has, `[${label}] Fehlerprotokoll im Spielstand-Dialog`);
    await page.screenshot({ path: path.join(OUT, `aufteilung-fehlerprotokoll-${label}.png`) });
    await page.evaluate(() => { errLogClear(); closeOverlay() });
    if (CODE) {
      const r3 = await page.evaluate(async c => { const o = await readCode(c); localStorage.setItem(slotKey(SLOT), JSON.stringify(o)); return { day: o.day, n: o.roster.length } }, CODE);
      await page.reload(); await page.waitForTimeout(1500);
      const r4 = await page.evaluate(() => ({ day: S.day, n: S.roster.length, view: document.body.innerText.includes('Stadt') || document.body.innerText.includes('Karte') }));
      ok(!errs.length && r4.day === r3.day && r4.n === r3.n, `[${label}] alter Spielstand geladen: Tag ${r4.day}, ${r4.n} Leute ${errs.join(' | ')}`);
      await page.evaluate(() => { try { showView('camp') } catch (e) {} }); await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT, `aufteilung-altstand-${label}.png`) });
    }
    await ctx.close();
  }
  await browser.close(); srv.close(); console.log(fail ? `\nERGEBNIS: ${fail} Probleme` : '\nERGEBNIS: keine Fehler gefunden'); process.exit(fail ? 1 : 0);
})();
