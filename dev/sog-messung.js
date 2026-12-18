// Sog-Messung für "Sold und Stahl": spielt mit dem Kampagnen-Bot (dev/kampagne.js) und zählt dabei
// Belohnungsmomente, Durststrecken, knappe Kämpfe und die Goldkurve. Misst, ob das Spiel "zieht".
// Start: node dev/sog-messung.js [bisTag=60] [ausgabe=/tmp/sog.json]
// Kennzahlen:
//  - Belohnungen je 10 Tage (Stufe, Laufbahn, Rangstufe, Ruhmesrang, seltener Fund, Legendär, Gold-Meilenstein,
//    extra = Zähler, den spätere Teile über window.SOG_EXTRA() melden können)
//  - längste Durststrecke: Spieltage am Stück ohne jede dieser Belohnungen
//  - knappe Siege: Sieg mit < 50 % Leben übrig oder mit Niedergestreckten (Spannung)
//  - Siegquote, Runden je Kampf, Gold alle 10 Tage, Tote
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
let src = fs.readFileSync(path.join(__dirname, 'kampagne.js'), 'utf8');
const ADD_PAGE = String.raw`
// Messpunkt im Browser: Node vergleicht den Zustand zwischen den Bot-Schritten (übersteht jedes Neuzeichnen).
window.SNAP = () => { const legN = () => { let n = 0; const all = [...(S.stash || [])]; (S.roster || []).forEach(m => { all.push({ t: 'w', k: m.weapon }, { t: 'a', k: m.armor }); }); all.forEach(it => { try { const d = itemDef(it); if (d && d.legendary) n++; } catch (e) { } }); return n; };
  const seltN = () => (S.stash || []).filter(it => { try { return seltenheit(it) >= 2; } catch (e) { return false; } }).length;
  const by = f => Object.fromEntries((S.roster || []).map(m => [m.id || m.name, f(m)]));
  return { d: S.day, lv: by(m => m.lvl), job: by(m => m.job), rk: by(m => typeof rangStufe === 'function' ? rangStufe(m.lvl) : 0), fz: typeof fzRang === 'function' ? fzRang() : 0, leg: legN(), sel: seltN(), gold: S.gold, extra: (typeof window.SOG_EXTRA === 'function' ? window.SOG_EXTRA() : 0) }; };
window.MS = [1000, 2500, 5000, 10000, 20000, 40000, 80000];
window.SOGN = { ev: [], last: null, goldMs: 0, diff(s) { const l = this.last; this.last = s; if (!l) return; const d = s.d, P = (k, t) => this.ev.push({ d, k, t });
  for (const n in s.lv) { if (l.lv[n] != null && s.lv[n] > l.lv[n]) for (let i = l.lv[n]; i < s.lv[n]; i++) P('stufe', n); if (l.job[n] && s.job[n] !== l.job[n]) P('laufbahn', s.job[n]); if (l.rk[n] != null && s.rk[n] > l.rk[n]) P('rang', n); }
  if (s.fz > l.fz) P('ruhmrang', s.fz); if (s.leg > l.leg) P('legendaer', s.leg - l.leg); if (s.sel > l.sel) P('fund', s.sel - l.sel); if (s.extra > l.extra) P('extra', s.extra - l.extra);
  while (this.goldMs < MS.length && s.gold >= MS[this.goldMs]) { P('gold', MS[this.goldMs]); this.goldMs++; } } };
`;
const ADD = String.raw`
function report(res) { const days = Math.max(1, res.final.day); const ev = res.sog.ev; const byK = {}; ev.forEach(e => byK[e.k] = (byK[e.k] || 0) + 1);
  const dset = new Set(ev.map(e => e.d)); let dry = 0, cur = 0, dryAt = 0; for (let d = 1; d <= days; d++) { if (dset.has(d)) cur = 0; else { cur++; if (cur > dry) { dry = cur; dryAt = d - cur + 1; } } }
  const F = res.sog.fights, won = F.filter(f => f.res === 'Sieg'), close = won.filter(f => (f.hpRest != null && f.hpRest < .5) || f.down > 0);
  const out = { tage: days, belohnungenJe10Tage: +(ev.length / days * 10).toFixed(1), nachArt: byK, laengsteDurststrecke: dry, durstAbTag: dryAt, kaempfe: F.length, kaempfeJe10Tage: +(F.length / days * 10).toFixed(1), siegquote: F.length ? +(won.length / F.length).toFixed(2) : 0, knappeSiege: won.length ? +(close.length / won.length).toFixed(2) : 0, rundenMittel: F.length ? +(F.reduce((a, f) => a + (f.rounds || 0), 0) / F.length).toFixed(1) : 0, gold: (res.snaps || []).map(s => s.d + ':' + s.gold).join(' '), tote: res.deaths.length, ausgeloescht: !!res.over, fehler: res.errors.length };
  res.sogBericht = out; fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log('\nSOG-BERICHT ' + JSON.stringify(out, null, 1)); }
`;
src = src.replace("const ROOT = path.resolve(__dirname, '..');", 'const ROOT = ' + JSON.stringify(ROOT) + ';' + ADD)
  .replace("+process.argv[2] || 200", "+process.argv[2] || 60").replace("process.argv[3] || '/tmp/kampagne.json'", "process.argv[3] || '/tmp/sog.json'")
  .replace("note(t) {", "sogTick() { try { SOGN.diff(SNAP()); } catch (e) { if (!SOGN.err) { SOGN.err = String(e && e.message || e); } } },\n    note(t) {")
  .replace("for (let i = 0; i < maxTicks && !this.over; i++) {", "for (let i = 0; i < maxTicks && !this.over; i++) { this.sogTick();")
  .replace("const BOT = () => {", "const BOT = () => {\n" + ADD_PAGE + "\n")
  .replace("this.fights.push(rec);", "try { const P = B.units.filter(u => u.side === 'p'); const hp = P.reduce((a, u) => a + (u.dead ? 0 : Math.max(0, u.hp)), 0), mx = P.reduce((a, u) => a + (u.hpMax || 1), 0); rec.hpRest = mx ? hp / mx : 1; rec.down = P.filter(u => u.dead || u.downed).length; } catch (e) { } this.fights.push(rec);")
  .replace("await browser.close(); srv.close();", "res.sog = await page.evaluate(() => ({ ev: SOGN.ev, err: SOGN.err || null })); res.sog.fights = res.fights; res.over = await page.evaluate(() => !!BOT.over).catch(() => false); report(res); await browser.close(); srv.close();");
for (const k of ['SOGN.diff', 'rec.hpRest', 'report(res)']) if (!src.includes(k)) throw new Error('Einhängen fehlgeschlagen: ' + k + ' (dev/kampagne.js geändert?)');
const tmp = path.join(require('os').tmpdir(), 'sog-run-' + process.pid + '.js');
fs.writeFileSync(tmp, src); require(tmp);
