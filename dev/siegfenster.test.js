// Prüft das Ergebnisfenster nach echten Kämpfen bei normalem Tempo und vollen Effekten (Siegesmoment, js/70).
// Fehler vom 22.12.2026: Das Fenster kam verzögert, seine Knöpfe waren aber schon vorher verdrahtet worden und blieben tot.
// Start: node dev/siegfenster.test.js   (Desktop und Handy)
const { chromium, devices } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
let bad = 0; const ok = (b, t) => { if (!b) bad++; console.log((b ? 'OK  ' : '!!  ') + t); };

/** Spielt einen Kampf bis kurz vor Schluss und beendet ihn mit einem echten letzten Treffer. */
const kampf = (page, art, nurBaum = false) => page.evaluate(async ([art, nurBaum]) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  B = null; closeOverlay(); S.lehr306 = { ok: {}, aus: 1 }; S.news = null; S.active = null; SPEED = 1; FXLOW = false;
  while (S.roster.length < 4) S.roster.push(makeMerc('waechter', { lvl: 3, job: 'schildtraeger' }));
  S.roster.forEach(m => { m.hp = m.hpMax; m.points = nurBaum ? 0 : 1; m.tp = 2; m.lvl = 3; m.job = 'rekrut'; m.path = []; m.style.front = 40; m.deployed = true; });
  startBattle({ tpl: 0, tier: 0, biome: 'ebene', reward: 100, title: 'Test', place: 'Hier' }); await w(100); if (B.setup) beginFight(); await w(300);
  const seite = art === 'sieg' ? 'p' : 'e', opfer = B.units.filter(u => (u.side === 'p') !== (seite === 'p')), b = B;
  // alle bis auf einen kampflos entfernen, der letzte fällt durch applyDamage wie im Spiel
  opfer.slice(1).forEach(u => { u.dead = true; }); const t = opfer[0], a = B.units.find(u => u.side === seite && !u.dead);
  t.hp = 0; t.downed = false; killUnit(t, a); if (B === b && !B.over) checkEnd();
  return { over: B && B.over, sofort: !!document.querySelector('#ov-back')?.offsetParent };
}, [art, nurBaum]);
const sichtbar = page => page.waitForFunction(() => { const b = document.querySelector('#ov-back'); return b && b.offsetParent; }, null, { timeout: 8000 }).then(() => true, () => false);

(async () => {
  await new Promise(r => srv.listen(0, r)); const br = await chromium.launch();
  for (const [name, o] of [['Desktop', { viewport: { width: 1400, height: 900 } }], ['Handy', { ...devices['iPhone 13'], defaultBrowserType: undefined }]]) {
    const ctx = await br.newContext(o), page = await ctx.newPage(), fehler = []; page.on('pageerror', e => fehler.push(e.message));
    await page.goto(`http://localhost:${srv.address().port}/`); await page.waitForTimeout(1500);
    const tipp = s => page.locator(s).first()[o.hasTouch ? 'tap' : 'click']({ timeout: 4000 }).then(() => true, e => (console.log('    ' + e.message.split('\n')[0]), false));
    const punkte = () => page.evaluate(() => { const d = document.querySelector('details.abk-pts'); if (d) d.open = true; });

    // Meiks Fall: nur Talentpunkte offen. Mit offenen Aufstiegs-Karten heilte sich der Fehler, weil das Fenster danach neu gebaut wurde.
    let k = await kampf(page, 'sieg', true); ok(await page.locator('[data-akarte]').count() === 0, `${name}: nur der Talentbaum steht zur Wahl`); ok(k.over, `${name}: Kampf ist gewonnen`); ok(!k.sofort, `${name}: Siegesmoment bleibt vor dem Fenster sichtbar`);
    ok(await sichtbar(page), `${name}: Ergebnisfenster erscheint`); await page.waitForTimeout(900); await punkte();
    await tipp('[data-ptree]'); ok(await page.locator('.tree-head').count() > 0, `${name}: Talentbaum öffnet sich aus dem Siegbericht`);
    const tp = () => page.evaluate(() => S.roster.reduce((a, m) => a + m.tp, 0)); const vor = await tp();
    if (await page.locator('[data-tal]').count()) await tipp('[data-tal]'); ok(await tp() === vor - 1, `${name}: Talent lässt sich lernen`);
    if (await page.locator('#tree-close-top').count()) await tipp('#tree-close-top'); await page.waitForTimeout(600); await punkte();
    ok(await page.locator('#ov-back').count() > 0, `${name}: Baum schließt zurück in den Siegbericht`);
    await tipp('#ov-back'); await page.waitForTimeout(300);
    ok(await page.evaluate(() => !B && !$('view-world').hidden && !document.querySelector('#ov-back')), `${name}: „Zur Weltkarte“ führt zurück`);

    await kampf(page, 'sieg'); await sichtbar(page); await page.waitForTimeout(900); await punkte(); await tipp('[data-pjob]');
    ok(await page.evaluate(() => !B && !$('view-camp').hidden), `${name}: „Laufbahn wählen“ führt in die Kompanie`);

    await kampf(page, 'sieg'); await sichtbar(page); await page.waitForTimeout(900);
    if (await page.locator('#ov-weiter').count()) { await tipp('#ov-weiter'); await page.waitForTimeout(400); ok(await page.evaluate(() => !B && !document.querySelector('#ov-back')), `${name}: „Weiter“ reist los`); await page.evaluate(() => { W.moving = false; }); }

    // Ungeduldiges Antippen des Schlachtfelds zeigt das Fenster früher, drückt aber keinen Knopf
    await kampf(page, 'sieg'); await page.waitForTimeout(400); const g = page.viewportSize();
    await (o.hasTouch ? page.touchscreen.tap(g.width / 2, g.height / 2) : page.mouse.click(g.width / 2, g.height / 2)); await page.waitForTimeout(150);
    ok(await page.evaluate(() => !!(B && B.over && document.querySelector('#ov-back')?.offsetParent)), `${name}: Antippen holt das Fenster früher, ohne Knopf auszulösen`);
    await page.waitForTimeout(700); await tipp('#ov-back');

    await kampf(page, 'niederlage'); ok(await sichtbar(page), `${name}: Fenster nach der Niederlage erscheint`); await page.waitForTimeout(900);
    await tipp('#ov-back'); await page.waitForTimeout(300); ok(await page.evaluate(() => !B && !$('view-world').hidden), `${name}: nach der Niederlage geht es weiter`);
    ok(!fehler.length, `${name}: keine JS-Fehler ${[...new Set(fehler)].join(' | ')}`); await ctx.close();
  }
  await br.close(); srv.close(); console.log(bad ? `ERGEBNIS: ${bad} Probleme` : 'ERGEBNIS: keine Fehler gefunden'); process.exit(bad ? 1 : 0);
})();
