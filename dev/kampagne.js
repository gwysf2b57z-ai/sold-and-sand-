// Kampagnen-Bot für "Sold und Stahl": spielt ein ganzes Spiel über die echte Oberfläche und Spiel-Funktionen.
// Start: node dev/kampagne.js [bisTag=200] [seed-Ausgabe=/tmp/kampagne.json]
// Strategie: Aufträge passend zur Stärke, Ausrüstung kaufen, Punkte und Talente verteilen, Laufbahnen wählen,
// verwundet rasten, Krisen und Hauptgeschichte angehen, Aschenwende erst mit starker Kompanie.
// Kämpfe: die Spiel-KI steuert auch die eigenen Söldner. Rückzug, wenn ein Kampf verloren ist.
const { chromium } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const UNTIL = +process.argv[2] || 200, OUT = process.argv[3] || '/tmp/kampagne.json';
function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
  const srv = http.createServer((q, s) => { let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch (e) { s.writeHead(400); return s.end(); } if (p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  return new Promise(r => srv.listen(0, () => r(srv)));
}
const BOT = () => {
  window.BOT = {
    log: [], fights: [], snaps: [], deaths: [], lastDay: 0, stuck: 0, retreatArmed: false,
    note(t) { this.log.push('Tag ' + S.day + ': ' + t); },
    dep() { return S.roster.filter(m => m.deployed); },
    power() { const d = this.dep().slice().sort((a, b) => b.lvl - a.lvl).slice(0, 6); if (!d.length) return 0; return d.reduce((s, m) => s + m.lvl, 0) / Math.max(4, d.length); },
    hpRatio() { const d = this.dep(); if (!d.length) return 1; return d.reduce((s, m) => s + m.hp / eff(m).hpMax, 0) / d.length; },
    ranged(m) { return !!(WEAPONS[m.weapon] && WEAPONS[m.weapon].ranged); },
    wScore(k, ranged) { const w = WEAPONS[k]; if (!w || w.natural) return -1; if (!!w.ranged !== ranged) return -1; return (w.min + w.max) / 2 * (0.6 + w.pen) * (w.range > 1 && !w.ranged ? 1.05 : 1) / Math.sqrt(w.ap / 4) + (w.hit || 0) * .4 + (w.mdef || 0) * .5 + (w.rdef || 0) * .2; },
    aScore(k) { const a = ARMORS[k]; return a ? a.val + (a.init || 0) * .5 : 0; },
    points(m) {
      while (m.points > 0) { const r = this.ranged(m); const k = r ? (m.points % 3 === 0 ? 'rd' : 'rs') : ['ms', 'md', 'hp'][m.points % 3]; PERKS[k].f(m); m.points--; }
      if (m.job === 'rekrut' && m.lvl >= 2) { const o = Object.keys(UNLOCK).filter(j => baseOpen(m, j)); if (o.length) { o.sort((a, b) => baseFit(m, b) - baseFit(m, a)); const j = this.ranged(m) && o.includes('schuetze') ? 'schuetze' : o[0]; m.job = j; this.note(m.name + ' wird ' + JOBS[j].name + '.'); } }
      if (canAdvance(m)) { const o = nextJobs(m); if (o.length) { const k = o[0]; m.path = [...(m.path || []), m.job]; m.job = k; bioAdd(m, `Schlug die Laufbahn als ${JOBS[k].name} ein.`); this.note(m.name + ' steigt auf: ' + JOBS[k].name + '.'); } }
      let g = 0; while (m.tp > 0 && g++ < 30) { let best = null, bv = -1;
        TREE.forEach((br, bi) => br.nodes.forEach((n, ti) => { if (nodeState(m, bi, ti) === 'open') { const v = brVal(m, br) - ti; if (v > bv) { bv = v; best = n; } } }));
        if (!best) break; const h0 = talBonus(m).hp; m.talents.push(best.id); m.tp--; m.hp += talBonus(m).hp - h0; }
    },
    gearFromStash() {
      for (const m of S.roster) { const r = this.ranged(m);
        let bw = null, bs = this.wScore(m.weapon, r) + (m.wq || 0) * 4; S.stash.forEach(it => { if (it.t !== 'w') return; const s = this.wScore(it.k, r) + (it.q || 0) * 4; if (s > bs + 1) { bs = s; bw = it.k; } }); if (bw) equipItem(m, 'w', bw);
        let ba = null, as = this.aScore(m.armor) + (m.aq || 0) * 8; S.stash.forEach(it => { if (it.t !== 'a') return; const s = this.aScore(it.k) + (it.q || 0) * 8; if (s > as + 3) { as = s; ba = it.k; } }); if (ba) equipItem(m, 'a', ba); }
      for (const it of S.stash) { const d = itemDef(it); if (d && d.legendary) it.keep = true; }
    },
    town(T) {
      this.gearFromStash(); const n = sellAll(T); if (n.c) this.note(`Verkauft ${n.c} Stücke für ${n.g} Gold.`);
      const tier = Math.min(4, dangerAt(T.c, T.r) + Math.floor((tsz(T) - 1) / 2)); const stock = shopStock(T, tier);
      const reserve = () => 400 + wagesPerDay() * 12;
      // Leute: bis 8, Abgang ersetzen
      while (S.roster.length < MAX_ROSTER && (T.recruits || []).length) { const opts = T.recruits.map((m, i) => ({ m, i, p: px(m.price, T), v: (m.hpMax + m.ms + m.rs * .6 + m.md * 2 + m.rd + m.init * .3) + m.lvl * 25 })).filter(o => S.gold - o.p > (S.roster.length < 3 ? 0 : S.roster.length < 6 ? 60 : reserve())).sort((a, b) => b.v / Math.sqrt(b.p) - a.v / Math.sqrt(a.p));
        if (!opts.length) break; const o = opts[0]; S.gold -= o.p; o.m.deployed = S.roster.filter(x => x.deployed).length < MAX_DEP; S.roster.push(o.m); o.m.bio = [{ d: S.day, t: 'Ließ sich in ' + T.name + ' anwerben.' }]; T.recruits.splice(o.i, 1); chron(o.m.name + ' schließt sich an.'); this.note('Angeworben: ' + o.m.name + ' (' + BGS[o.m.bg].name + ', ' + o.p + ' Gold).'); }
      // Ausrüstung kaufen: erst Rüstung, dann Waffe, Wichtigste zuerst
      const byLvl = S.roster.slice().sort((a, b) => b.lvl - a.lvl);
      for (const m of byLvl) { const r = this.ranged(m);
        const arm = stock.filter(it => it.t === 'a').map(it => ({ it, s: this.aScore(it.k), p: buyPrice(it, T) })).filter(o => o.s > this.aScore(m.armor) + 25 && S.gold - o.p > reserve()).sort((a, b) => b.s - a.s)[0];
        if (arm) { S.gold -= arm.p; S.stash.push({ ...arm.it }); equipItem(m, 'a', arm.it.k); this.note(`Kauft ${ARMORS[arm.it.k].name} für ${m.name} (${arm.p}).`); }
        const wp = stock.filter(it => it.t === 'w').map(it => ({ it, s: this.wScore(it.k, r), p: buyPrice(it, T) })).filter(o => o.s > this.wScore(m.weapon, r) * 1.12 && S.gold - o.p > reserve()).sort((a, b) => b.s - a.s)[0];
        if (wp) { S.gold -= wp.p; S.stash.push({ ...wp.it }); equipItem(m, 'w', wp.it.k); this.note(`Kauft ${WEAPONS[wp.it.k].name} für ${m.name} (${wp.p}).`); } }
      const sold = sellAll(T);
      // Aufstellung: die besten 6
      S.roster.forEach(m => m.deployed = false); S.roster.slice().sort((a, b) => (b.lvl * 10 + eff(b).hpMax / 10 - (b.inj || []).length * 8) - (a.lvl * 10 + eff(a).hpMax / 10 - (a.inj || []).length * 8)).slice(0, MAX_DEP).forEach(m => m.deployed = true);
      S.roster.forEach(m => this.points(m));
      try { const k = buyFood(T, foodCap() - S.food); } catch (e) { }
      if (typeof hasG === 'function' && hasG(T, 'wagner')) { try { ensureCamp(); for (const k of ['lazarett', 'kundschafter', 'waffenkammer', 'quartier']) { const l = lvlU(k); if (UPG[k] && l < 3 && S.gold - UPG_COST[l] > reserve() * 2) { S.gold -= UPG_COST[l]; S.camp[k] = l + 1; this.note(UPG[k].name + ' ausgebaut.'); } } } catch (e) { } }
      // Rasten bis gesund
      let rd = 0; while (this.hpRatio() < .92 && rd < 5 && S.gold > wagesPerDay() * 2) { restDay(); rd++; }
      if (rd) this.note(`Rastet ${rd} Tag(e) in ${T.name}.`);
    },
    pickContract(T) { if (S.active || (S.rep[T.faction] || 0) <= -40) return; if (this.dep().length < 3) return; /* Bot-Fix v71.3: erst wieder auffüllen */ const pw = this.power(), n = this.dep().length;
      const ok = (T.contracts || []).map((c, i) => ({ c, i })).filter(o => o.c.diff <= (n < 5 || pw < 2.5 ? 1 : Math.min(5, 1 + Math.floor(pw / 2.2) + (n >= 6 ? 1 : 0))) && (o.c.tier || 0) <= (S.gold < wagesPerDay() * 8 ? 6 : 2 + Math.floor(pw / 1.5))).sort((a, b) => b.c.reward / (1 + Math.max(0, b.c.diff - pw / 2)) - a.c.reward / (1 + Math.max(0, a.c.diff - pw / 2)));
      if (!ok.length && S.gold < wagesPerDay() * 6) { const all = (T.contracts || []).map((c, i) => ({ c, i })).sort((a, b) => a.c.diff - b.c.diff || (a.c.tier || 0) - (b.c.tier || 0)); if (all.length) ok.push(all[0]); /* Bot-Fix v71.2: knappe Kasse → leichtesten Auftrag nehmen */ }
      if (!ok.length) return; const o = ok[0]; S.active = T.contracts.splice(o.i, 1)[0]; S.active.faction = T.faction; S.active.reward = Math.round(S.active.reward * rewMult(T.faction)); chron(`Auftrag „${S.active.title}“ in ${T.name} angenommen.`); this.note(`Auftrag: ${S.active.title} (${S.active.reward} Gold, Schwierigkeit ${S.active.diff}).`); },
    target() { const pw = this.power(), n = this.dep().length, hp = this.hpRatio();
      if (S.ash && n >= 6 && hp > .9) { const a = S.ash; const seals = a.sites.filter(s => s.k !== 'schlund' && !s.done);
        const ready = pw >= (a.king ? 10 : 7) || a.stage >= 3;
        if (ready) { if (seals.length) { seals.sort((x, y) => hdist(x.c, x.r, S.party.c, S.party.r) - hdist(y.c, y.r, S.party.c, S.party.r)); return { c: seals[0].c, r: seals[0].r, why: 'Glutmal' }; }
          const sc = a.sites.find(s => s.k === 'schlund'); if (sc && (!a.king || (a.lastRun || 0) + 15 < S.day)) return { c: sc.c, r: sc.r, why: 'Glutschlund' }; } }
      if (S.crisis && pw >= 5 && n >= 5 && hp > .85) return { c: S.crisis.lair.c, r: S.crisis.lair.r, why: 'Krise' };
      if (S.story && S.story.target && pw >= 2.5 + (S.story.act || 0) * 1.5 && hp > .8) return { c: S.story.target.c, r: S.story.target.r, why: 'Hauptgeschichte' };
      if (S.pq && S.pq.target && hp > .8) return { c: S.pq.target.c, r: S.pq.target.r, why: 'Persönliche Geschichte' };
      if (S.active && n < 3) { const t = S.towns.filter(x => wtile(x.c, x.r).v).sort((a, b) => hdist(a.c, a.r, S.party.c, S.party.r) - hdist(b.c, b.r, S.party.c, S.party.r))[0]; if (t && !townHere()) return { c: t.c, r: t.r, why: 'Stadt (Leute anwerben)' }; }
      if (S.active && hp < .85) return null; // geschwächt: erst rasten, nicht denselben Auftrag erneut angehen
      if (S.active) return { c: S.active.target.c, r: S.active.target.r, why: 'Auftrag' };
      const here = townHere(); let towns = S.towns.filter(t => t !== here && wtile(t.c, t.r).v); if (!towns.length) { towns = S.towns.filter(t => t !== here); /* Bot-Fix v71.2: ohne sichtbare Nachbarstadt nicht ewig rasten, sondern losziehen */ }
      towns = towns.sort((a, b) => hdist(a.c, a.r, S.party.c, S.party.r) - hdist(b.c, b.r, S.party.c, S.party.r));
      const t = towns[Math.min(towns.length - 1, Math.floor(Math.random() * 3))]; return t ? { c: t.c, r: t.r, why: 'Stadt ' + t.name } : null; },
    goTownIfNeeded() { const hp = this.hpRatio(); if (townHere()) return null; if (hp < .55 || S.food < 6 || S.stash.length > 14 || (S.active == null && !S.crisis)) { const t = S.towns.filter(x => wtile(x.c, x.r).v).sort((a, b) => hdist(a.c, a.r, S.party.c, S.party.r) - hdist(b.c, b.r, S.party.c, S.party.r))[0]; if (t) return { c: t.c, r: t.r, why: 'zur Stadt ' + t.name }; } return null; },
    overlayText() { const o = document.querySelector('#overlay-root .dialog'); return o ? o.textContent.replace(/\s+/g, ' ').trim() : ''; },
    handleOverlay() {
      const root = $('overlay-root'); if (!root.innerHTML) return false;
      const txt = this.overlayText();
      if ($('ov-sammeln')) { this.note('Neu gesammelt mit Mutter Wendel.'); this.neu = (this.neu || 0) + 1; $('ov-sammeln').click(); return true; }
      if ($('ov-new')) { this.note('SPIELENDE: Die Kompanie ist am Ende.'); this.over = true; return true; }
      if ($('ov-back')) { S.roster.forEach(m => this.points(m)); save(); $('ov-back').click(); return true; }
      if ($('ash-go')) { const go = this.hpRatio() > .45 && this.dep().length >= 5; this.note(`Schlund: ${go ? 'weiter hinab' : 'umkehren'} (Leben ${Math.round(this.hpRatio() * 100)} %).`); (go ? $('ash-go') : $('ash-back')).click(); return true; }
      if ($('tree-close')) { $('tree-close').click(); return true; }
      if ($('adv-x')) { $('adv-x').click(); return true; }
      const btns = [...root.querySelectorAll('button:not([disabled])')];
      if (!btns.length) { closeOverlay(); return true; }
      // Kluge Wahl: Kampf annehmen, wenn wir stark genug sind, sonst ausweichen; Geschenke nehmen
      const t = b => b.textContent.trim();
      const avoid = /weiterziehen|ablehnen|fliehen|umgehen|ausweichen|ignorieren/i, fight = /angreifen|kampf|stellen|hinabsteigen|durchsuchen|ausräuchern|abstieg|stürmen/i;
      let pickB = null; const evil = /überfallen|ausrauben|plündern|erpressen|hinrichten/i;
      const okB = btns.filter(b => !evil.test(t(b)));
      if (/Händler|Wagen|Händlerzug/.test(txt) && btns.some(b => /\d+\s*Gold$/.test(t(b)))) pickB = okB.find(b => avoid.test(t(b)) || /weiter|ziehen lassen|verabschied|nichts/i.test(t(b))) || okB[okB.length - 1] || btns[btns.length - 1];
      else if (/Glutmal|Glutschlund/.test(txt)) pickB = btns.find(b => fight.test(t(b))) || btns[0];
      else if (btns.some(b => /Chance\s*\d+\s*%/.test(t(b)))) { const ch = b => { const m = t(b).match(/Chance\s*(\d+)\s*%/); let v = m ? +m[1] : 0; if (/führt zum Kampf|Gewalt/.test(t(b))) v -= (this.power() < 4 || this.dep().length < 5 ? 25 : 5); return v; }; pickB = okB.slice().sort((a, b) => ch(b) - ch(a))[0] || btns[0]; }
      else if (btns.some(b => /schwerer Kampf|\(Kampf/i.test(t(b))) && (this.power() < 4.5 || this.hpRatio() < .85 || this.dep().length < 6)) pickB = btns.find(b => avoid.test(t(b))) || btns[btns.length - 1];
      else if (this.hpRatio() < .6 || this.dep().length < 4) pickB = btns.find(b => avoid.test(t(b))) || btns[btns.length - 1];
      else pickB = okB.find(b => b.classList.contains('primary')) || okB[0] || btns[0];
      this.note('Dialog: „' + txt.slice(0, 70) + '…“ → ' + t(pickB).slice(0, 50)); pickB.click(); return true;
    },
    async battle() {
      const w = ms => new Promise(r => setTimeout(r, ms)); if (B.setup) beginFight(); const t0 = Date.now(); const c = B.contract, w0 = S.wins, n0 = S.roster.length, names = S.roster.map(m => m.name);
      const foes = B.units.filter(u => u.side === 'e').map(u => u.name);
      while (B && !B.over && Date.now() - t0 < 120000) {
        const u = B.order[B.idx];
        if (u && !u.dead && u.side === 'p' && !B.busy) {
          const P = alive('p'), E = B.units.filter(x => !x.dead && (x.side === 'e' || x.side === 'f'));
          const pHp = P.reduce((s, x) => s + x.hp, 0), eHp = E.reduce((s, x) => s + x.hp, 0);
          if (B.round >= 3 && ((P.length <= 2 && E.length >= 3 && eHp > pHp * 1.5) || (P.length <= E.length - 2 && eHp > pHp * 2.2)) && !c.noRetreat) { this.note('Rückzug aus ' + c.title + '.'); finishBattle('retreat'); break; }
          await runAI(u);
        }
        await w(10); if (B && B.round > 45) { finishBattle('retreat'); break; }
      }
      const won = S.wins > w0, lost = names.filter(n => !S.roster.some(m => m.name === n));
      const rec = { d: S.day, t: c.title, ash: c.ash ? (c.ash.k || 'welle' + c.ash.wave) : null, crisis: !!c.crisisBoss, story: !!c.story, res: won ? 'Sieg' : (B && B.log.some(l => /Rückzug/.test(l.t))) ? 'Rückzug' : 'Niederlage', rounds: B ? B.round : 0, foes: foes.length, foesN: foes.slice(0, 6).join(', '), lost, pw: +this.power().toFixed(1), tier: FOE_TIER };
      rec.res = won ? 'Sieg' : this.overlayText().startsWith('Rückzug') ? 'Rückzug' : 'Niederlage';
      this.fights.push(rec); lost.forEach(n => this.deaths.push(S.day + ': ' + n + ' (' + c.title + ')'));
      this.note(`Kampf ${rec.res}: ${c.title} (${rec.foes} Gegner, ${rec.rounds} Runden${lost.length ? ', gefallen: ' + lost.join(', ') : ''}).`);
    },
    async run(maxTicks) {
      const w = ms => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < maxTicks && !this.over; i++) {
        { const tagJetzt = S.day; if (this.wdTag !== tagJetzt) { this.wdTag = tagJetzt; this.wdT = Date.now(); }
          else if (Date.now() - this.wdT > 90000) { this.wdT = Date.now(); const ov = $('overlay-root').innerText.replace(/\s+/g, ' ').slice(0, 160);
            this.note('Wachhund: 90 s ohne neuen Tag. Overlay: ' + (ov || '–') + ' | Kampf: ' + (B ? (B.over ? 'vorbei' : 'läuft, Runde ' + B.round) : 'keiner') + '. Setze zurück.');
            (this.wd = this.wd || []).push({ d: S.day, ov, kampf: B ? (B.over ? 'vorbei' : 'Runde ' + B.round) : '' });
            try { if (B && !B.over) finishBattle('retreat'); } catch (e) { this.note('Wachhund-Rückzug: ' + e.message); }
            try { closeOverlay(); } catch (e) { this.note('Wachhund-Schließen: ' + e.message); } B = null; showView('world'); W.moving = false; restDay(); } }
        if (B && !B.over) { await this.battle(); await w(30); continue; }
        if (this.handleOverlay()) { await w(40); continue; }
        if (B && B.over) { B = null; showView('world'); continue; }
        if (W.moving) { this.mv = this.mv || Date.now(); if (Date.now() - this.mv > 60000) { W.moving = false; W.anim = null; W.path = null; this.mv = 0; this.note('Reise hing über 60 s fest, zurückgesetzt.'); } await w(40); continue; } this.mv = 0;
        if (S.day >= this.until) return 'fertig';
        if (S.day !== this.lastDay) { this.lastDay = S.day; this.stuck = 0; if (S.day % 10 === 0) this.snaps.push({ d: S.day, gold: S.gold, roster: S.roster.length, lvls: S.roster.map(m => m.lvl).join('/'), wins: S.wins, renown: S.renown, pw: +this.power().toFixed(1), leg: (S.legOwned || []).length, ash: S.ash ? { st: S.ash.stage, seals: S.ash.sites.filter(s => s.k !== 'schlund' && s.done).length, king: S.ash.king, depth: S.ash.depth, falls: S.ash.falls } : null, crisis: S.crisisDone || 0, story: S.story ? S.story.act : null, nem: S.nem ? S.nem.list.filter(n => n.alive).length : 0 }); }
        if (!S.roster.length) { const T0 = townHere(); const T = (T0 && (T0.recruits || []).length) ? T0 : S.towns.filter(x => wtile(x.c, x.r).v && (x.recruits || []).length).sort((a, b) => hdist(a.c, a.r, S.party.c, S.party.r) - hdist(b.c, b.r, S.party.c, S.party.r))[0]; if (T && T !== T0) { S.party = { c: T.c, r: T.r }; this.note('Ohne Leute nach ' + T.name + ' gezogen.'); } if (townHere()) this.town(townHere()); if (!S.roster.length) { restDay(); this.stuck++; if (this.stuck > 20) { this.note('Keine Leute mehr und kein Geld.'); return 'ende'; } } continue; }
        if (S.roster.filter(m => m.deployed).length < Math.min(MAX_DEP, S.roster.length)) { S.roster.forEach(m => m.deployed = false); S.roster.slice().sort((a, b) => b.lvl - a.lvl).slice(0, MAX_DEP).forEach(m => m.deployed = true); this.note('Reserve rückt in die Aufstellung.'); }
        const T = townHere(); if (T) { this.town(T); this.pickContract(T); }
        const tg = this.goTownIfNeeded() || this.target();
        if (!tg) { restDay(); continue; }
        if (tg.c === S.party.c && tg.r === S.party.r) { const P = poiHere(); if (P) { const bt = await Promise.race([openPoi(P), w(3000).then(() => null)]); if (bt) { save(); startBattle(bt); continue; } } this.note('Am Ziel ' + tg.why + ' ohne Ereignis, tritt zur Seite.'); { const nb = landNear(S.party.c, S.party.r, 1, 2, () => true); if (nb) S.party = { c: nb.c, r: nb.r }; } continue; }
        if (!wtile(tg.c, tg.r).v) reveal(tg.c, tg.r, 1);
        if (this.lastWhy !== tg.why) { this.note('Ziel: ' + tg.why + '.'); this.lastWhy = tg.why; }
        const d0 = S.day; travel(key(tg.c, tg.r)); await w(60);
        let g = 0; while (W.moving && g++ < 400 && !(B && !B.over) && !$('overlay-root').innerHTML) await w(25);
        if (!W.moving && S.day === d0 && !(B && !B.over) && !$('overlay-root').innerHTML && !townHere()) { this.stuck++; if (this.stuck > 6) { this.note('Hängt fest (Ziel ' + tg.why + ' ' + tg.c + ',' + tg.r + ' von ' + S.party.c + ',' + S.party.r + ', Pfad ' + (travelPath(S.party, tg) || []).length + ', sichtbar ' + wtile(tg.c, tg.r).v + '). Rastet.'); restDay(); this.stuck = 0; } }
      }
      return 'weiter';
    },
  };
};
(async () => {
  const srv = await serve(), port = srv.address().port, browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } }), page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
  await page.goto(`http://localhost:${port}/index.html`); await page.waitForTimeout(1500);
  await page.evaluate(BOT); await page.evaluate(u => { SPEED = 400; BOT.until = u; newGame(); showView('world'); }, UNTIL);
  const t0 = Date.now(); let st = 'weiter', lastLog = 0;
  while (st === 'weiter' && Date.now() - t0 < 1000 * 60 * 150) {
    try { st = await page.evaluate(() => BOT.run(60)); } catch (e) { errors.push('evaluate: ' + e.message.slice(0, 200)); await page.waitForTimeout(500); try { await page.evaluate(() => { try { closeOverlay(); } catch (e) { } B = null; showView('world'); }); } catch (e2) { } }
    const info = await page.evaluate(() => ({ d: S.day, n: BOT.log.length, g: S.gold, r: S.roster.length, pw: BOT.power().toFixed(1), last: BOT.log.slice(-1)[0], over: !!BOT.over }));
    if (info.n !== lastLog) { console.log(`[${Math.round((Date.now() - t0) / 1000)}s] Tag ${info.d} · ${info.r} Leute · Stärke ${info.pw} · ${info.g} Gold · ${info.last}`); lastLog = info.n; }
    if (info.over) break;
  }
  const res = await page.evaluate(() => ({ log: BOT.log, fights: BOT.fights, snaps: BOT.snaps, deaths: BOT.deaths, chron: S.log, final: { day: S.day, gold: S.gold, wins: S.wins, renown: S.renown, roster: S.roster.map(m => ({ n: m.name, lvl: m.lvl, job: JOBS[m.job].name, kills: m.kills, w: WEAPONS[m.weapon].name, a: ARMORS[m.armor].name, title: m.ptitle || null, tal: m.talents.length })), legends: S.goals, legOwned: (S.legOwned || []).length, ash: S.ash, crisisDone: S.crisisDone, story: S.story && S.story.act, nem: S.nem ? S.nem.list.map(n => ({ n: n.name, rank: n.rank, alive: n.alive, fate: n.fate || null })) : [] } }));
  res.errors = [...new Set(errors)];
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  console.log(`\nFertig: Tag ${res.final.day}, ${res.fights.length} Kämpfe, ${res.final.wins} Siege, ${res.deaths.length} Tote, Fehler: ${res.errors.length}. Bericht: ${OUT}`);
  res.errors.slice(0, 10).forEach(e => console.log('!! ' + e));
  await browser.close(); srv.close();
})();
