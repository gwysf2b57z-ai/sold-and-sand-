/* ================= v77: Neu sammeln statt Spielende =================
   Befund (Messbot v76/v77): Mehrere Kompanien endeten früh mit „Die Kompanie ist am Ende“,
   sobald nach einem verlorenen Kampf niemand mehr übrig war und weniger als 70 Gold in der
   Kasse lagen. Damit war der ganze Fortschritt (Ruhm, Lager, Geschichte, Sammelbuch) weg.
   Meik will keine Verlust-Mechaniken. js/69 kennt schon einen Neuanfang (fs69Neuanfang:
   Mutter Wendel schickt zwei Tagelöhner und 150 Gold), er griff aber erst beim Sold, nach
   dem Spielende. Jetzt bietet das Ergebnisfenster zuerst „Mit Mutter Wendel neu sammeln“ an;
   „Neue Kompanie gründen“ bleibt als zweite Wahl. Zähler S.ns103n. */
const NS103={an:true};
const showOverlay__103_vor=showOverlay;
function showOverlay__103(html){
  let neu=false;
  try{const h=String(html||'');if(NS103.an&&h.includes('id="ov-new"')&&h.includes('Die Kompanie ist am Ende')&&typeof fs69Neuanfang==='function'){
    html=h.replace(/<p>Die Kompanie ist am Ende\.[^<]*<\/p>\s*<button class="primary" id="ov-new">Neue Kompanie gründen<\/button>/,
      `<div class="ns103"><p>Niemand steht mehr unter dem Banner. Doch Mutter Wendel zählt nicht nur die Toten: Sie kennt zwei Tagelöhner, die mitgehen, und legt ${FS69_NEU.gold} Gold dazu. Ruhm, Lager und Geschichte der Kompanie bleiben.</p>
      
      <button class="primary" id="ov-sammeln">Mit Mutter Wendel neu sammeln</button> <button id="ov-new">Neue Kompanie gründen</button></div>`);
    neu=html!==h}}catch(e){errLog('neusammeln',String(e),'html')}
  const r=showOverlay__103_vor.call(this,html);
  if(neu)try{const d=document.querySelector('#overlay-root .dialog'),box=d&&d.querySelector('.ns103');
    if(d&&box){d.appendChild(box);const ende=d.querySelector('.fz-ende');if(ende)ende.remove()} /* Chronik „Ende des Banners“ passt nicht, wenn es weitergeht */
  }catch(e){errLog('neusammeln',String(e),'platz')}
  if(neu)try{const b=document.getElementById('ov-sammeln');if(b){b.focus();b.onclick=()=>{try{
      const notes=[];if(fs69Neuanfang(notes)){S.ns103n=(S.ns103n||0)+1}save()}catch(e){errLog('neusammeln',String(e),'klick')}
      closeOverlay();B=null;showView('world');try{renderWorld()}catch(e){errLog('neusammeln',String(e),'render')}window.scrollTo({top:0})}}}
    catch(e){errLog('neusammeln',String(e),'wire')}
  return r}
showOverlay=showOverlay__103;
