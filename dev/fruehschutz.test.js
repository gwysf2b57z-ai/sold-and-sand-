// Test js/86: Frühschutz gegen Wolfs-Auslöschung. Start: node dev/fruehschutz.test.js
// Prüft: Wolfsdeckel (Truppgröße − 1), schwächerer Biss, Ausweg beim Hirten, Wolfsbanden jagen nicht,
// und dass ohne Frühspiel (Stufe 6) alles beim Alten bleibt.
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
function serve() { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); return new Promise(r => s.listen(0, () => r(s))); }
(async () => { const srv = await serve(), br = await chromium.launch(), pg = await (await br.newContext()).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForTimeout(1500);
  const a = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms));
    newGame(); try { ensureStory(); S.story.pro = true; S.story.dlg = null; } catch (e) { } try { closeOverlay(); } catch (e) { }
    S.day = 4; const bgs = Object.keys(BGS); while (S.roster.length < 3) S.roster.push(makeMerc(bgs[S.roster.length % bgs.length])); S.roster = S.roster.slice(0, 3);
    S.roster.forEach(m => { m.lvl = 1; m.deployed = true; m.hp = eff(m).hpMax; });
    const T = S.towns[0]; S.party = { c: T.c, r: T.r }; const snap = JSON.stringify(S); const r = {};
    r.deckelRein = fs86Deckel(['wolf', 'wolf', 'wolf', 'wolf'], 3).length; r.deckelMix = fs86Deckel(['rudelfuehrer', 'wolf', 'wolf', 'wolf'], 3).join(',');
    const bandFoes = ['wolf', 'wolf', 'wolf'];
    startBattle({ title: 'Wolfsrudel', place: '', reward: 0, foes: bandFoes, biome: 'ebene' }); await w(100);
    const E = B.units.filter(u => u.side === 'e'); r.feldFrueh = E.length; r.bandUnveraendert = bandFoes.length; r.biss = E.every(u => u.fs86);
    try { closeOverlay(); } catch (e) { } B = null;
    const h = WEGE.find(x => x.id === 'hirte'); const aw = h.o.find(o => o.fs86); r.auswegDa = !!aw; r.auswegOk = aw && aw.ok(); r.auswegText = aw && typeof aw.run([]) === 'string' && !('battle' in Object(aw.run([])));
    // Wolfsbande neben der Kompanie darf nicht näherkommen
    S = JSON.parse(snap); S.bands = [{ id: 9001, name: 'Wolfsrudel', c: S.party.c + 3, r: S.party.r, foes: ['wolf', 'wolf'], tier: 0, loot: 0, cool: 0 }];
    const d0 = hdist(S.bands[0].c, S.bands[0].r, S.party.c, S.party.r); let naeher = 0; for (let i = 0; i < 40; i++) { moveBands(); const b = S.bands.find(x => x.id === 9001); if (b && hdist(b.c, b.r, S.party.c, S.party.r) < d0) naeher++; } r.jagtNicht = naeher === 0;
    // Spätspiel / starke Kompanie: unverändert
    S = JSON.parse(snap); S.roster.forEach(m => m.lvl = 6); r.auswegSpaet = aw.ok();
    startBattle({ title: 'Wolfsrudel', place: '', reward: 0, foes: ['wolf', 'wolf', 'wolf'], biome: 'ebene' }); await w(100);
    r.feldStark = B.units.filter(u => u.side === 'e').length; r.bissStark = B.units.some(u => u.side === 'e' && u.fs86); try { closeOverlay(); } catch (e) { } B = null;
    return r; });
  const ok = a.deckelRein === 2 && a.deckelMix === 'rudelfuehrer,wolf,wolf' && a.feldFrueh === 2 && a.bandUnveraendert === 3 && a.biss && a.auswegDa && a.auswegOk && a.auswegText && a.jagtNicht && a.auswegSpaet === false && a.feldStark === 3 && !a.bissStark && !errs.length;
  console.log(ok ? 'OK ' : '!! ', JSON.stringify(a), errs.join(' | ')); await br.close(); srv.close(); console.log(ok ? 'ERGEBNIS: keine Fehler gefunden' : 'ERGEBNIS: 1 Problem'); process.exit(ok ? 0 : 1); })();
