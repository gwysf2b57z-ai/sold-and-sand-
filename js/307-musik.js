'use strict';
/* Sold und Stahl – Musik (Teil 307)
   Drei eigene Stücke: Karte (Laute, Flöte, Fidel), Lager und Stadt (Harfe, Cello, Oboe), Kampf (Trommeln, Streicher, Hörner).
   Erzeugt mit dev/musik-gen.py. Ein Stück klingt aus, dann ist eine Weile Ruhe, damit es nicht nervt.
   Geladen wird jedes Stück erst, wenn es dran ist. Ohne Howler oder ohne Netz bleibt es einfach still. */

/** Stellschrauben (Musik). */
const MU307={
  laut:{karte:.34,lager:.34,kampf:.3},
  pause:{karte:[25,60],lager:[20,45],kampf:[4,8]}, // Sekunden Ruhe zwischen zwei Durchläufen
  blende:1400,        // ms Ein- und Ausblenden
  traegheit:2500,     // ms: Wer nur kurz zwischen Karte und Stadt wechselt, hört kein Umschalten
};
const MU={an:true,ort:null,h:{},uhr:0,wechsel:0,frei:false};
try{MU.an=localStorage.getItem('soldundstahl-musik')!=='aus'}catch(e){/* privates Surfen: Musik bleibt an */}
const musikDarf307=()=>MU.an&&MU.frei&&GL.on&&!document.hidden&&typeof Howl==='function';
/** Welches Stück passt zur Lage? null = Stille (z. B. nach dem letzten Schlag). */
function musikLage307(){const sichtbar=id=>{const e=$(id);return e&&!e.hidden};
  if(sichtbar('view-battle'))return B&&!B.over?'kampf':null;
  if(sichtbar('view-camp'))return'lager';return sichtbar('view-world')?'karte':null}
function musikStueck307(k){if(MU.h[k])return MU.h[k];
  const h=MU.h[k]=new Howl({src:['sfx/musik-'+k+'.mp3'],volume:0,onend:()=>musikPause307(k),onloaderror:()=>{delete MU.h[k]}});return h}
function musikPause307(k){if(MU.ort!==k)return;const[a,b]=MU307.pause[k];clearTimeout(MU.uhr);MU.uhr=setTimeout(()=>{if(MU.ort===k)musikSpiel307(k)},R(a,b)*1000)}
function musikSpiel307(k){if(!musikDarf307())return;const h=musikStueck307(k);clearTimeout(MU.uhr);clearTimeout(h.aus307);if(!h.playing())h.play();h.fade(h.volume(),MU307.laut[k],MU307.blende)}
/** Blendet ein Stück aus. Karte und Lager merken sich die Stelle, der Kampf beginnt beim nächsten Mal von vorn. */
function musikAus307(k,sofort){const h=MU.h[k];if(!h)return;const ende=()=>{if(MU.ort===k&&musikDarf307())return;if(k==='kampf'&&!document.hidden){h.unload();delete MU.h[k]}else h.pause()};
  if(sofort||!h.playing()){ende();return}h.fade(h.volume(),0,MU307.blende);clearTimeout(h.aus307);h.aus307=setTimeout(ende,MU307.blende+60)}
/** Gleicht die Musik mit der Lage ab. */
function musikAbgleich307(sofort){
  const neu=musikDarf307()?musikLage307():null;if(neu===MU.ort&&!sofort)return;const alt=MU.ort;
  if(neu===alt){if(neu)musikSpiel307(neu);return}
  MU.ort=neu;clearTimeout(MU.uhr);if(alt)musikAus307(alt,document.hidden||!GL.on);
  if(neu==='kampf'&&MU.h.lager&&alt!=='lager'){MU.h.lager.unload();delete MU.h.lager} // Speicher am Handy schonen
  if(neu)musikSpiel307(neu)}
function musikBald307(){clearTimeout(MU.wechsel);const n=musikLage307();MU.wechsel=setTimeout(()=>musikAbgleich307(),n==='kampf'||n===null?60:MU.ort?MU307.traegheit:300)}
function setMusik307(an){MU.an=an;try{localStorage.setItem('soldundstahl-musik',an?'an':'aus')}catch(e){/* privates Surfen: gilt nur für diese Sitzung */}const c=$('opt-musik');if(c)c.checked=an;musikAbgleich307()}

const showView__307_vor=showView;
function showView__307(){const r=showView__307_vor.apply(this,arguments);musikBald307();return r}
showView=showView__307;
const startBattle__307_vor=startBattle;
function startBattle__307(){const r=startBattle__307_vor.apply(this,arguments);musikBald307();return r}
startBattle=startBattle__307;
const finishBattle__307_vor=finishBattle;
function finishBattle__307(){const r=finishBattle__307_vor.apply(this,arguments);musikBald307();return r}
finishBattle=finishBattle__307;
const setTon__307_vor=setTon;
function setTon__307(){const r=setTon__307_vor.apply(this,arguments);if(!GL.on)MU.ort=null;musikAbgleich307();return r}
setTon=setTon__307;
document.addEventListener('visibilitychange',()=>musikAbgleich307());
// Browser erlauben Ton erst nach der ersten Berührung
const musikFrei307=()=>{MU.frei=true;['pointerup','keydown'].forEach(e=>document.removeEventListener(e,musikFrei307,true));musikBald307()};
['pointerup','keydown'].forEach(e=>document.addEventListener(e,musikFrei307,true));

const slotsHTML__307_vor=slotsHTML;
function slotsHTML__307(){return slotsHTML__307_vor.apply(this,arguments)+`<label class="card-row" style="gap:.6rem;justify-content:flex-start;cursor:pointer"><input type="checkbox" id="opt-musik" ${MU.an?'checked':''}><span>Musik auf der Karte, im Lager und im Kampf</span></label>`}
slotsHTML=slotsHTML__307;
const slotsWire__307_vor=slotsWire;
function slotsWire__307(){const r=slotsWire__307_vor.apply(this,arguments);const c=$('opt-musik');if(c)c.onchange=()=>setMusik307(c.checked);return r}
slotsWire=slotsWire__307;
