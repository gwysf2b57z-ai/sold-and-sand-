// Netz zuerst: Updates kommen sofort, offline wird die letzte Version genutzt.
const CACHE='sus-202612091346';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','lib/gsap.min.js','lib/howler.min.js','lib/pixi.min.js','lib/pixi-filters.js','sfx/armbrust.mp3','sfx/block.mp3','sfx/bogen.mp3','sfx/fall.mp3','sfx/hieb.mp3','sfx/horn.mp3','sfx/klick.mp3','sfx/muenzen.mp3','sfx/niederlage.mp3','sfx/ruestung.mp3','sfx/schritt.mp3','sfx/sieg.mp3','sfx/stufe.mp3','sfx/treffer.mp3','sfx/trommel.mp3','sfx/wind.mp3','sfx/wucht.mp3']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
