'use strict';
/* Sold und Stahl – Legendenstufen über 380 Ruhm (Teil 56, v69)
   Vorschlag 8 der Tiefenanalyse: Nach dem letzten Ruhmesrang „Legende“ (380) bleibt Ruhm spürbar.
   Alle 150 Ruhm eine Legendenstufe mit eigenem Titel, einem goldenen Stern über dem Wappen
   (überall, wo das Wappen steht), +1 Moral zu Kampfbeginn und einer Ehrengabe
   (abwechselnd ein Meisterstück und ein legendäres Stück). Alte Spielstände holen die Stufen
   beim nächsten Tageswechsel oder Sieg nach. */

/** Stellschrauben (Legendenstufen). */
const LEG56={ab:380,je:150,moral:1,sterneMax:5};
const LEG_TITEL=['Sagenschar','Liedbanner','Ruhmeswacht','Name in Stein','Ewige Kompanie','Sternenbanner','Ahnenheer','Weltenruf'];
const LEG_TEXT=['In jedem Dorf kennt ein Kind eure Taten auswendig.','Spielleute streiten, wer das Lied von euch zuerst sang.','Fürsten bitten um euren Rat, nicht nur um eure Klingen.','Steinmetze meißeln euer Wappen in Brückenpfeiler.','Man schwört bei eurem Banner wie bei alten Heiligen.','Nachts zeigen Hirten auf Sterne und nennen eure Namen.','Väter benennen Söhne nach euren Gefallenen und Lebenden.','Wo ihr hinzieht, ist das Ende der Geschichte schon erzählt.'];

/** Legendenstufe zu einem Ruhmwert (0 = noch keine). */
const legStufeVon=r=>r<LEG56.ab+LEG56.je?0:Math.floor((r-LEG56.ab)/LEG56.je);
const legStufe=()=>legStufeVon(S&&S.renown||0);
const legTitel=n=>n<=0?'':n<=LEG_TITEL.length?LEG_TITEL[n-1]:LEG_TITEL[LEG_TITEL.length-1]+' '+['II','III','IV','V','VI','VII','VIII','IX','X'][Math.min(8,n-LEG_TITEL.length-1)];

/** Prüft neue Legendenstufen und vergibt Gaben. notes gesetzt = nach dem Kampf. */
function legCheck(notes){if(!S)return;const f=ensureFz();if(fzRang()<RUHMRANG.length-1)return;
  const n=legStufe();f.leg=f.leg||0;if(n<=f.leg)return;const out=[];
  for(let i=f.leg+1;i<=n;i++){const t=legTitel(i);
    if(i%2===0)giveLegendary(out);else{const it=lootItem(4);if(it){it.q=3;S.stash.push(it);out.push('Ehrengabe: '+itemName(it))}}
    chron(`Legendenstufe ${i}: „${t}“. ${LEG_TEXT[(i-1)%LEG_TEXT.length]}`)}
  f.leg=n;const t=legTitel(n),x=LEG_TEXT[(n-1)%LEG_TEXT.length];
  if(notes&&notes.push){notes.push(`Legendenstufe ${n}: ${t}. ${x}`);out.forEach(o=>notes.push(o))}
  else S.news={title:'Legendenstufe: '+t,text:x+' '+out.join(' ')}}

const fzRangCheck__56_vor=fzRangCheck;
function fzRangCheck__56(notes){const r=fzRangCheck__56_vor.apply(this,arguments);try{legCheck(notes)}catch(e){errLog&&errLog('legendenstufen',String(e&&e.message||e),'fzRangCheck')}return r}
fzRangCheck=fzRangCheck__56;

/* ---------- Sichtbar: Sterne über dem Wappen, Zeile in der Feldzugstafel ---------- */
const crestSVG__56_vor=crestSVG;
function crestSVG__56(c){const s=crestSVG__56_vor.apply(this,arguments);
  try{if(!S||!S.fz||!S.fz.leg||(c&&S.crest&&c!==S.crest))return s;const n=Math.min(LEG56.sterneMax,S.fz.leg);
    const st=(x)=>`<path d="M${x} 0.6l1.05 2.15 2.35.3-1.72 1.62.43 2.33L${x} 5.9l-2.11 1.1.43-2.33-1.72-1.62 2.35-.3z" fill="#f0c85a" stroke="#5a3a10" stroke-width=".4"/>`;
    let g='';for(let i=0;i<n;i++)g+=st(20+(i-(n-1)/2)*7.2);return s.replace('</svg>',`<g class="leg56">${g}</g></svg>`)}catch(e){return s}}
crestSVG=crestSVG__56;

const fzTafel__56_vor=fzTafel;
function fzTafel__56(){let h=fzTafel__56_vor.apply(this,arguments);
  try{if(fzRang()>=RUHMRANG.length-1){const n=legStufe(),rn=S.renown||0,nx=LEG56.ab+(n+1)*LEG56.je,vo=LEG56.ab+n*LEG56.je,p=Math.min(1,(rn-(n?vo:LEG56.ab))/(nx-(n?vo:LEG56.ab)));
    const zeile=`Legendenstufe ${n?n+': <b>'+esc(legTitel(n))+'</b>':'0'} · nächste <b>${esc(legTitel(n+1))}</b> bei ${nx} Ruhm (${(n+1)%2===0?'legendäre Gabe':'Meisterstück'})</p><span class="track" style="display:block;height:4px;margin-bottom:.2rem"><span style="width:${Math.max(0,p)*100}%;background:linear-gradient(90deg,#8a6a2a,#fff0b0)"></span></span><p style="display:none">`;
    h=h.replace('Höchster Rang erreicht.',zeile)}}catch(e){}
  return h}
fzTafel=fzTafel__56;

/** +1 Moral je Legendenstufe zu Kampfbeginn. */
const startBattle__56_vor=startBattle;
function startBattle__56(){const r=startBattle__56_vor.apply(this,arguments);
  try{const n=S.fz&&S.fz.leg||0;if(n&&B)B.units.filter(u=>u.side==='p').forEach(u=>u.morale=Math.min(100,u.morale+n*LEG56.moral))}catch(e){}return r}
startBattle=startBattle__56;
