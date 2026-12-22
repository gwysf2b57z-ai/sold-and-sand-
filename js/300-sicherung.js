'use strict';
/* Sold und Stahl – Sicherung außerhalb des Browsers (Teil 300)
   Alle automatischen Sicherungen liegen im selben Browserspeicher wie der Spielstand. Hier kommt dazu:
   - Knopf „In Dateien sichern“ im Spielstand-Fenster: am Handy über das Teilen-Blatt, sonst als Download.
   - Der Ratgeber erinnert alle SICH300.alleTage Spieltage daran (wegklickbar, kein Druck).
   - Das Spiel bittet den Browser um dauerhaften Speicher.
   Merker: localStorage 'soldundstahl-extern' = {Platz:{day,t}}. Er liegt absichtlich nicht in S,
   damit ein geladener alter Stand keine Sicherung vortäuscht. */

/** Stellschrauben (Sicherung). */
const SICH300={
  ersteAb:5,     // erste Erinnerung ab diesem Spieltag
  alleTage:15,   // danach so viele Spieltage nach der letzten Sicherung
};
const SICH300_KEY='soldundstahl-extern';

function sich300Alle(){try{const o=JSON.parse(localStorage.getItem(SICH300_KEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}}
/** Letzte äußere Sicherung des aktiven Platzes oder null. Ein Stand vor dieser Sicherung (neues Spiel) zählt als ungesichert. */
function sich300Letzte(){const l=sich300Alle()[SLOT];return l&&S&&l.seed===S.seed&&l.day<=S.day?l:null}
function sich300Merken(){try{const o=sich300Alle();o[SLOT]={day:S.day,seed:S.seed,t:Date.now()};localStorage.setItem(SICH300_KEY,JSON.stringify(o))}catch(e){errLog('sicherung',String(e),'merken')}}
/** Ist eine Erinnerung fällig? */
function sich300Faellig(){if(!S||!S.day)return false;const l=sich300Letzte();return l?S.day-l.day>=SICH300.alleTage:S.day>=SICH300.ersteAb}
const sich300Name=()=>'sold-und-stahl-platz'+SLOT+'-tag'+S.day+'.txt';

/** Gibt den fertigen Code als Datei heraus. Muss direkt aus einem Tipp heraus laufen (iOS), deshalb ist code schon fertig.
 *  @returns {Promise<'ok'|'abbruch'>} */
async function sich300Ausgeben(code){
  const name=sich300Name();
  try{const f=new File([code],name,{type:'text/plain'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f]});sich300Merken();return'ok'}
      catch(e){if(e&&e.name==='AbortError')return'abbruch'}}
  }catch(e){}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),20000);sich300Merken();return'ok'}

const openSaveDlg__300_vor=openSaveDlg;
function openSaveDlg__300(){const r=openSaveDlg__300_vor.apply(this,arguments);
  try{const d=document.querySelector('#overlay-root .dialog'),h=d&&d.querySelector('h2');if(!h)return r;
    const l=sich300Letzte();const box=document.createElement('div');box.className='sich300';
    box.innerHTML=`<p>${l?`Zuletzt außerhalb des Spiels gesichert: Tag ${l.day}.`:'Dieser Spielstand liegt nur in diesem Browser. Löscht das Gerät die Browserdaten, ist er weg.'}</p>
      <button class="primary wide" id="sich300-los" disabled>Wird vorbereitet …</button><p class="hint" id="sich300-msg">Am iPhone im Menü „In Dateien sichern“ wählen. Zurückholen geht unten mit „Datei wählen“.</p>`;
    h.after(box);const alt=$('sv-file');if(alt)alt.hidden=true;const b=$('sich300-los');
    saveCode().then(code=>{if(!b.isConnected)return;b.disabled=false;b.textContent='In Dateien sichern';
      b.onclick=async()=>{b.disabled=true;let e='abbruch';try{e=await sich300Ausgeben(code)}catch(x){errLog('sicherung',String(x),'ausgeben');e='fehler'}
        b.disabled=false;const m=$('sich300-msg');if(m)m.textContent=e==='ok'?`Tag ${S.day} ist gesichert.`:e==='fehler'?'Das hat nicht geklappt. Nutze unten „Code kopieren“.':'Abgebrochen. Es wurde nichts gesichert.'}})
      .catch(x=>{errLog('sicherung',String(x),'code');b.textContent='Sichern geht hier nicht'})}catch(e){errLog('sicherung',String(e),'fenster')}
  return r}
openSaveDlg=openSaveDlg__300;
$('btn-save').onclick=()=>openSaveDlg();

ratQuelle53(()=>sich300Faellig()?[{k:'sich300-'+Math.floor(S.day/SICH300.alleTage),sym:'🛡',
  txt:sich300Letzte()?`Letzte Sicherung in „Dateien“: Tag ${sich300Letzte().day}.`:'Euer Spielstand liegt nur im Browser. Einmal in „Dateien“ sichern schützt ihn.',knopf:'Sichern',tu:()=>openSaveDlg()}]:[]);

/* Dauerhaften Speicher erbitten: erst nach einer Berührung, manche Browser fragen sonst ungebeten. */
document.addEventListener('pointerup',function f(){document.removeEventListener('pointerup',f,true);
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}},true);
