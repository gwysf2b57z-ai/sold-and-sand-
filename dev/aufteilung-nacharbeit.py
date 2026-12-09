#!/usr/bin/env python3
"""Handänderungen nach dev/split.py erneut anwenden (Fehlerwache, toter Code, sw.js-Vorladen).
Bricht ab, wenn eine Stelle nicht genau einmal gefunden wird; schon angewendete Änderungen werden übersprungen."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
def rep(p, old, new):
    s = open(p, encoding='utf-8').read()
    if new and new in s and old not in s: return
    if not new and old not in s: return
    assert s.count(old) == 1, (p, old[:60], s.count(old))
    open(p, 'w', encoding='utf-8').write(s.replace(old, new))
p = 'js/05-v37-gemalte-kartensymbole.js'
rep(p, "localStorage.setItem('soldundstahl-meta',JSON.stringify(m))}catch(e){}}", "localStorage.setItem('soldundstahl-meta',JSON.stringify(m))}catch(e){saveFailed(e,'save')}}")
rep(p, "localStorage.setItem('soldundstahl-bak',JSON.stringify({slot:SLOT,day:S.day,s:S}))}catch(e){}}", "localStorage.setItem('soldundstahl-bak',JSON.stringify({slot:SLOT,day:S.day,s:S}))}catch(e){saveFailed(e,'Tagessicherung')}}")
rep(p, "if(s&&s.roster&&s.world)return s}}catch(e){}return null}", "if(s&&s.roster&&s.world)return s}}catch(e){errLog('laden','Spielstand unlesbar: '+e.message,'load')}return null}")
p = 'js/40-fahrende-haendler-und-patrouillen.js'
rep(p, "<button class=\"small\" data-bak=\"${bk.k}\">Sicherung laden</button></div>`).join('')}`}", "<button class=\"small\" data-bak=\"${bk.k}\">Sicherung laden</button></div>`).join('')}${errLogHTML()}`}")
rep(p, "localStorage.setItem('soldundstahl-slot',b.slot);location.reload()}catch(e){}})}", "localStorage.setItem('soldundstahl-slot',b.slot);location.reload()}catch(e){saveFailed(e,'Sicherung laden')}});errLogWire()}")
for p, old in [('js/23-gefecht.js', "function playerAbility(u){return JOBS[u.job]&&JOBS[u.job].ability}\n"),
               ('js/23-gefecht.js', "function useSelfAbility(){useSelf(active(),'wall')}\n"),
               ('js/41-v46-handy-hochkant-grosses-schlachtfeld.js', "const ABG={self:'⛨',ally:'✚'};"),
               ('js/10-talent-baukasten-bedingungen-wirkungen.js', "const TFX_SELF=['hill','forest','swamp','flanked','surrounded','duel','alone','pack','r1','late','still','moved','low','crit','bare','losing'];"),
               ('js/09-talentbaum-waechst-mit-der-spielweise.js', "const TP_CAP=16;"),
               ('js/28-v40-figuren-im-holzschnitt-stil-kantig-l.js', "const hcol=A.c?A.c[0]:'#7f878b';")]:
    rep(p, old, '')
s = open('sw.js', encoding='utf-8').read()
if 'js/manifest.json' not in s:
    m = re.search(r"\]\)\.catch\(\(\)=>\{\}\)\)\)\}\);", s); assert m, 'sw.js: Vorlade-Liste nicht gefunden'
    spr = ','.join(f"'sprites/{f}'" for f in sorted(os.listdir('sprites')))
    s = s[:m.start()] + ',' + spr + "]).catch(()=>{}).then(()=>fetch('js/manifest.json')).then(r=>r.json()).then(l=>c.addAll(l)).catch(()=>{})))});" + s[m.end():]
    s = s.replace("// Netz zuerst:", "// Spielcode liegt seit der Aufteilung in js/ (Liste: js/manifest.json), Kartensymbole in sprites/.\n// Netz zuerst:", 1)
    open('sw.js', 'w', encoding='utf-8').write(s)
print('Nacharbeit angewendet.')
