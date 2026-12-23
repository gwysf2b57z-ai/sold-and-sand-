// Tempo-Messung für "Sold und Stahl": wie viel passiert rund um einen Kampf? Spielt mit dem Kampagnen-Bot
// (dev/kampagne.js) und zählt je Kampf: Aufstiege, sonstige Verbesserungen, Kästen und Einblendungen im
// Siegfenster, Wechsel zwischen Tag und Nacht, Dialoge unterwegs und Überfälle.
// Start: node dev/tempo-messung.js [bisTag=40] [ausgabe=/tmp/tempo.json]
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..');
let src = fs.readFileSync(path.join(__dirname, 'kampagne.js'), 'utf8');
/** Läuft im Browser: hängt Zähler an Kampfende, Fenster, Reisezeit und Einblendungen. */
const MESSUNG = () => {
  const N = window.TEMPO = { kampf: [], dialoge: 0, wechsel: 0, toasts: 0, nacht: null };
  const stunde = () => typeof lichtStunde === 'function' ? lichtStunde() : S.hours;
  const licht = () => { const n = todOf(stunde()).night >= .5; if (N.nacht != null && n !== N.nacht) N.wechsel++; N.nacht = n; };
  const adv = advanceHours; advanceHours = function () { const r = adv.apply(this, arguments); licht(); return r; };
  const so = showOverlay; showOverlay = function (h) { const r = so.apply(this, arguments); if (!(B && B.over) && /class="label"/.test(String(h))) N.dialoge++; return r; };
  new MutationObserver(l => l.forEach(x => x.addedNodes.forEach(n => { if (n.nodeType === 1 && /toast/.test(n.className + n.id)) N.toasts++; }))).observe(document.body, { childList: true, subtree: true });
  const RANG = m => Object.values(m.jrank || {}).reduce((a, b) => a + b, 0) + (m.praeg || []).length + (m.deeds ? Object.keys(m.deeds).length : 0) + (m.traits || []).length;
  let vor = null; const merk = () => Object.fromEntries(S.roster.map(m => [m.id, [m.lvl, RANG(m)]]));
  const sb = startBattle; startBattle = function () { vor = merk(); return sb.apply(this, arguments); };
  const fb = finishBattle; finishBattle = function (o) {
    if (!B || B.over) return fb.apply(this, arguments); const c = B.contract, r = fb.apply(this, arguments); let auf = 0, sonst = 0;
    for (const m of S.roster) { const v = vor && vor[m.id]; if (v) { auf += m.lvl - v[0]; sonst += Math.max(0, RANG(m) - v[1]); } }
    const d = document.querySelector('#overlay-root .dialog');
    N.kampf.push({ tag: S.day, std: S.day * 24 + S.hours, sieg: o === 'win', auf, sonst, ueberfall: c.bandId != null, faden: !!(d && d.querySelector('.bg-faden')),
      kaesten: d ? [...d.children].filter(e => !/^(H2|BUTTON)$/.test(e.tagName) && !e.matches('p.muted') && getComputedStyle(e).display !== 'none').length : 0,
      dialoge: N.dialoge, wechsel: N.wechsel, toasts: N.toasts });
    return r; };
};
const BERICHT = String.raw`
function tempoBericht(T, st) { const K = T.kampf, n = Math.max(1, K.length), W = K.filter(k => k.sieg), w = Math.max(1, W.length), z = (a, f) => a.reduce((s, x) => s + f(x), 0), r = x => +x.toFixed(2);
  return { ende: st, tage: K.length ? K[K.length - 1].tag : 0, kaempfe: K.length, siege: W.length, siegeMitAufstieg: r(z(W, k => k.auf > 0 ? 1 : 0) / w), aufstiegeJeSieg: r(z(W, k => k.auf) / w), siegeMitIrgendwas: r(z(W, k => k.auf + k.sonst > 0 ? 1 : 0) / w),
    kaestenJeSieg: r(z(W, k => k.kaesten) / w), einblendungenJeKampf: r(T.toasts / n), lichtwechselJeKampf: r(T.wechsel / n), dialogeJeKampf: r(T.dialoge / n), ueberfaelleAnteil: r(z(K, k => k.ueberfall ? 1 : 0) / n), kaempfeJe10Tage: r(K.length / Math.max(1, K.length ? K[K.length - 1].tag : 1) * 10) }; }
`;
const ersetze = (a, b) => { if (!src.includes(a)) throw new Error('Einhängen fehlgeschlagen: ' + a + ' (dev/kampagne.js geändert?)'); src = src.replace(a, () => b); };
ersetze("const ROOT = path.resolve(__dirname, '..');", 'const ROOT = ' + JSON.stringify(ROOT) + ';' + BERICHT);
ersetze('+process.argv[2] || 200', '+process.argv[2] || 40');
ersetze("process.argv[3] || '/tmp/kampagne.json'", "process.argv[3] || '/tmp/tempo.json'");
ersetze('await page.evaluate(BOT);', 'await page.evaluate(BOT); await page.evaluate(' + MESSUNG.toString() + ');');
ersetze('const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } }), page = await ctx.newPage();', "const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, serviceWorkers: 'block' }); await ctx.route('**/pixi*', r => r.abort()); const page = await ctx.newPage();");
ersetze('await browser.close(); srv.close();', "res.tempo = await page.evaluate(() => TEMPO); res.tempoBericht = tempoBericht(res.tempo, st); fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log('TEMPO-BERICHT ' + JSON.stringify(res.tempoBericht)); await browser.close(); srv.close();");
const tmp = path.join(os.tmpdir(), 'tempo-run-' + process.pid + '.js');
fs.writeFileSync(tmp, src); require(tmp);
