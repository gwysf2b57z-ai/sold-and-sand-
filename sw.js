// Spielcode liegt seit der Aufteilung in js/ (Liste: js/manifest.json), Kartensymbole in sprites/.
// Netz zuerst: Updates kommen sofort, offline wird die letzte Version genutzt.
const CACHE='sus-202612191700'
;
const CACHE='sus-202612191700'
;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','lib/gsap.min.js','lib/howler.min.js','lib/lz-string.min.js','lib/pixi.min.js','lib/pixi-filters.js','sfx/armbrust.mp3','sfx/block.mp3','sfx/bogen.mp3','sfx/fall.mp3','sfx/hieb.mp3','sfx/horn.mp3','sfx/klick.mp3','sfx/muenzen.mp3','sfx/niederlage.mp3','sfx/ruestung.mp3','sfx/schritt.mp3','sfx/sieg.mp3','sfx/stufe.mp3','sfx/treffer.mp3','sfx/trommel.mp3','sfx/wind.mp3','sfx/wucht.mp3','fonts/alegreya-400.woff2','fonts/alegreya-400i.woff2','fonts/alegreya-sans-400.woff2','fonts/alegreya-sans-400i.woff2','fonts/alegreya-sans-500.woff2','fonts/alegreya-sans-700.woff2','fonts/alegreya-sans-sc-500.woff2','fonts/alegreya-sans-sc-700.woff2','fonts/grenze-gotisch-500.woff2','fonts/unifrakturmaguntia-400.woff2','sprites/berg.webp','sprites/burg.webp','sprites/eiche.webp','sprites/eiche2.webp','sprites/haus.webp','sprites/haus2.webp','sprites/hoehle.webp','sprites/hof.webp','sprites/schrein.webp','sprites/stadt.webp','sprites/tanne1.webp','sprites/tanne2.webp']).catch(()=>{}).then(()=>fetch('js/manifest.json')).then(r=>r.json()).then(l=>c.addAll(l)).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  // v68: Spielcode immer beim Server nachfragen (kein veralteter Browser-Zwischenspeicher), nur gültige Antworten ablegen,
  // und offline nie die Startseite anstelle eines Skripts ausliefern (das ließ Spielteile still wegfallen).
  const nav=e.request.mode==='navigate';
  e.respondWith((nav?fetch(e.request):fetch(e.request,{cache:'no-cache'})).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c)).catch(()=>{})}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(nav?caches.match('index.html'):Response.error()))))});
