'use strict';
/* Sold und Stahl – Fehlerwache (lädt als erste Datei, wird von dev/split.py nicht überschrieben)
 *
 * Vorher wurden Fehler beim Speichern still verschluckt (leere catch-Blöcke).
 * Auf dem iPhone (privates Surfen, voller Speicher) ging so ein Spielstand
 * verloren, ohne dass man es merkte. Jetzt:
 *  - saveFailed(e, was): zeigt einen gut sichtbaren Hinweis (höchstens alle 60 s)
 *    und schreibt den Fehler ins Fehlerprotokoll.
 *  - Jeder unbehandelte Fehler landet im Fehlerprotokoll (letzte 30 Einträge,
 *    localStorage 'soldundstahl-errlog'), einsehbar unter Spielstand.
 */
const ERRLOG_KEY = 'soldundstahl-errlog';
const ERRLOG_MAX = 30;
let ERRLOG_MEM = [];
let SAVEFAIL_AT = 0;

/** Liest das Fehlerprotokoll (neueste zuletzt). */
function errLogRead() {
  try { const l = JSON.parse(localStorage.getItem(ERRLOG_KEY) || '[]'); if (Array.isArray(l)) return l; } catch (e) { /* kaputt: neu anfangen */ }
  return ERRLOG_MEM.slice();
}

/** Hängt einen Eintrag an. Klappt das Speichern nicht (Speicher voll), bleibt er im Arbeitsspeicher. */
function errLog(kind, msg, where) {
  const day = (typeof S !== 'undefined' && S && S.day) || 0;
  const e = { t: new Date().toISOString().slice(0, 19).replace('T', ' '), day, kind, msg: String(msg || '').slice(0, 300), where: String(where || '').slice(0, 120) };
  ERRLOG_MEM.push(e); if (ERRLOG_MEM.length > ERRLOG_MAX) ERRLOG_MEM.shift();
  try { const l = errLogRead(); l.push(e); while (l.length > ERRLOG_MAX) l.shift(); localStorage.setItem(ERRLOG_KEY, JSON.stringify(l)); } catch (x) { /* Speicher voll: nur im Arbeitsspeicher */ }
}

function errLogClear() { ERRLOG_MEM = []; try { localStorage.removeItem(ERRLOG_KEY); } catch (e) { /* egal */ } }

/** Warum ist das Speichern gescheitert? Kurz und verständlich. */
function saveFailReason(e) {
  const n = e && (e.name || ''), m = String(e && e.message || '');
  if (n === 'QuotaExceededError' || /quota|exceeded|full/i.test(m)) return 'Der Speicher des Browsers ist voll.';
  if (n === 'SecurityError' || /security|denied|private/i.test(m)) return 'Der Browser erlaubt kein Speichern (privates Surfen?).';
  return 'Unbekannter Fehler: ' + (m || n || 'ohne Meldung');
}

/** Für catch-Blöcke beim Speichern: protokollieren und den Spieler warnen. */
function saveFailed(e, was) {
  errLog('speichern', saveFailReason(e) + ' ' + (e && e.message || ''), was || 'save');
  const now = Date.now(); if (now - SAVEFAIL_AT < 60000) return; SAVEFAIL_AT = now;
  try {
    let el = document.getElementById('savefail-note');
    if (!el) {
      el = document.createElement('div'); el.id = 'savefail-note'; el.setAttribute('role', 'alert');
      el.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99999;max-width:min(92vw,520px);padding:.7rem 1rem;background:#3a0d08;color:#ffe6c7;border:2px solid #e0622f;border-radius:6px;box-shadow:0 6px 24px #000a;font:600 .95rem/1.35 system-ui,sans-serif;cursor:pointer';
      el.onclick = () => el.remove();
      document.body.appendChild(el);
    }
    el.innerHTML = '⚠ <b>Spielstand konnte nicht gespeichert werden.</b><br><span style="font-weight:400">' + saveFailReason(e).replace(/</g, '&lt;') + ' Sichere jetzt unter „Spielstand“ den Code, sonst geht der Fortschritt verloren. (Tippen schließt)</span>';
    clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 15000);
  } catch (x) { /* ohne Oberfläche: nur Protokoll */ }
}

/** Kleiner Block für den Spielstand-Dialog. */
function errLogHTML() {
  const l = errLogRead();
  if (!l.length) return '<p class="hint" style="margin-top:.6rem">Fehlerprotokoll: keine Einträge.</p>';
  const esc2 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = l.slice(-8).reverse().map(x => `<li><small class="muted">${esc2(x.t)} · Tag ${x.day} · ${esc2(x.kind)}</small><br>${esc2(x.msg)}${x.where ? ` <small class="muted">(${esc2(x.where)})</small>` : ''}</li>`).join('');
  return `<details style="margin-top:.6rem"><summary class="hint">Fehlerprotokoll (${l.length})</summary><ul style="margin:.3rem 0 .3rem 1rem;padding:0;font-size:.85rem">${rows}</ul><button class="small" id="errlog-copy">Kopieren</button> <button class="small" id="errlog-clear">Leeren</button></details>`;
}

function errLogWire() {
  const c = document.getElementById('errlog-copy'), d = document.getElementById('errlog-clear');
  if (c) c.onclick = () => { const t = JSON.stringify(errLogRead(), null, 1); try { navigator.clipboard.writeText(t).then(() => { c.textContent = 'Kopiert'; }, () => { c.textContent = 'Nicht möglich'; }); } catch (e) { c.textContent = 'Nicht möglich'; } };
  if (d) d.onclick = () => { errLogClear(); const box = d.closest('details'); if (box) box.outerHTML = errLogHTML(); };
}

window.addEventListener('error', ev => { errLog('fehler', ev.message, (ev.filename || '').split('/').pop() + ':' + (ev.lineno || 0)); });
window.addEventListener('unhandledrejection', ev => { const r = ev.reason; errLog('fehler', r && r.message || String(r), 'Promise'); });
