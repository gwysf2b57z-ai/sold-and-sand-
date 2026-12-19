// Test v71.3: Schonzeit nach einem Rückschlag (js/69). Start: node dev/schonzeit.test.js
// Prüft: Erzfeind-Bande jagt nicht, solange die Kompanie unter Stufe 3 liegt, und jagt wieder, wenn sie stärker ist.
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
function serve() { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); return new Promise(r => s.listen(0, () => r(s))); }
(async () => { const srv = await serve(), br = await chromium.launch(), pg = await (await br.newContext()).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForTimeout(1500);
  const a = await pg.evaluate(() => { newGame(); try { closeOverlay(); } catch (e) { } S.day = 26;
    const n = { id: 999, name: 'Narbenfang', foe: 'wolf', beast: true, rank: 2, str: [], alive: true, met: 2, mood: 'groll' }; ensureNem().list.push(n);
    const b = { id: S.nextId++, name: 'Narbenfangs Rudel', c: S.party.c + 4, r: S.party.r, foes: ['wolf', 'wolf', 'wolf'], tier: 1, loot: 0, cool: 0, crisis: false, nem: 999, hunt: true }; S.bands.push(b);
    S.roster.forEach(m => { m.lvl = 1; m.deployed = true; }); nemBands(); const schwach = { hunt: b.hunt, fs69: !!b.fs69, chron: (S.log || []).some(l => /verlieren eure Fährte/.test(l.t || l)) };
    S.roster.forEach(m => { m.lvl = 6; }); nemBands(); const stark = { hunt: b.hunt, fs69: !!b.fs69 };
    const sp = (S.roster.forEach(m => m.lvl = 1), nemSpawnBand(n, false)); const spawnHunt = sp ? sp.hunt : null; return { schwach, stark, spawnHunt, met: n.met }; });
  const ok = a.schwach.hunt === false && a.schwach.fs69 && a.schwach.chron && a.stark.hunt === true && !a.stark.fs69 && a.spawnHunt === false && a.met === 2 && !errs.length;
  console.log(ok ? 'OK ' : '!! ', JSON.stringify(a), errs.join(' | ')); await br.close(); srv.close(); console.log(ok ? 'ERGEBNIS: keine Fehler gefunden' : 'ERGEBNIS: 1 Problem'); process.exit(ok ? 0 : 1); })();
