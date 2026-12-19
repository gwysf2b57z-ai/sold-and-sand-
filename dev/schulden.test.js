// Test v71.2: Ausweg aus der Schuldenfalle (js/69). Start: node dev/schulden.test.js
// Prüft: Ratgeber-Hinweis bei Schulden, Neuanfang wenn der Trupp leer und die Kasse im Minus ist, keine pageerror.
const { chromium, devices } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'production/qa/evidence/v71');
function serve() { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); return new Promise(r => s.listen(0, () => r(s))); }
(async () => { fs.mkdirSync(OUT, { recursive: true }); const srv = await serve(), br = await chromium.launch(); let bad = 0;
  for (const [label, opts] of [['desktop', { viewport: { width: 1400, height: 900 } }], ['handy', { ...devices['Pixel 7'], deviceScaleFactor: 1 }]]) {
    const ctx = await br.newContext(opts), pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForTimeout(1500);
    const a = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); newGame(); try { ensureStory(); S.story.pro = true; S.story.dlg = null; } catch (e) { } try { closeOverlay(); } catch (e) { }
      S.gold = -240; S.debt = 2; S.stash.push({ t: 'w', k: 'speer' }); const hinweis = RAT_QUELLEN.flatMap(f => { try { return f() || []; } catch (e) { return []; } }).find(h => /^schulden69/.test(h.k));
      ratZuTab('kompanie'); await w(400);
      const n1 = []; const vorher = S.roster.length; payWages(1, n1); const blieb = S.roster.length;
      S.roster = []; S.gold = -402; const n2 = []; payWages(1, n2); const g1 = S.gold; S.roster = []; S.gold = 98; payWages(1, []); const g2 = S.gold, r2 = S.roster.length; S.roster = []; S.gold = 500; payWages(1, []); const r3 = S.roster.length; S.roster.push(makeMerc("tageloehner"));
      return { g1, g2, r2, r3, hinweis: hinweis ? hinweis.txt.replace(/<[^>]+>/g, '') : null, vorher, blieb, debt: S.debt, note: n2.find(t => /Neuanfang/.test(t)) || null, chron: (S.log || []).some(l => /Neuanfang/.test(l.t || l)) }; });
    await pg.screenshot({ path: path.join(OUT, `schulden-${label}.png`) });
    const ok = a.hinweis && /Schulden: 240 Gold/.test(a.hinweis) && a.blieb === a.vorher && a.g1 === 150 && a.g2 === 248 && a.r2 === 2 && a.r3 === 0 && a.debt === 0 && a.note && !errs.length;
    if (!ok) bad++; console.log(ok ? 'OK ' : '!! ', label, JSON.stringify(a), errs.join(' | ')); await ctx.close(); }
  await br.close(); srv.close(); console.log(bad ? `ERGEBNIS: ${bad} Probleme` : 'ERGEBNIS: keine Fehler gefunden'); process.exit(bad ? 1 : 0); })();
