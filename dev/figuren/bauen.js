// Baut figuren/ (Atlas koerper.webp, Köpfe) und js/321-figuren-teile.js aus den gemalten Porträts.
// Aufruf: python3 dev/figuren/teile.py /tmp/figuren-teile && node dev/figuren/bauen.js /tmp/figuren-teile
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const IN=process.argv[2]||'/tmp/figuren-teile',ROOT=path.join(__dirname,'../..'),OUT=path.join(ROOT,'figuren');
(async()=>{const b=await chromium.launch(),pg=await b.newPage();pg.on('pageerror',e=>{console.log('FEHLER',e.message);process.exitCode=1});pg.on('console',m=>console.log(m.text()));
  const M=JSON.parse(fs.readFileSync(path.join(IN,'masse.json'))),im={};for(const f of fs.readdirSync(IN))if(f.startsWith('rumpf-'))im[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(path.join(IN,f)).toString('base64');
  await pg.setContent('<body>');for(const f of['maler.js','waffen.js','tiere.js','backen.js'])await pg.addScriptTag({path:path.join(__dirname,f)});
  const r=await pg.evaluate(async([im,M])=>{await Promise.all(Object.entries(im).map(([n,u])=>lade(n,u)));const{c,J}=packen(alleTeile(M));return{u:c.toDataURL('image/webp',.86),J,g:[c.width,c.height]}},[im,M]);
  fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'koerper.webp'),Buffer.from(r.u.split(',')[1],'base64'));
  fs.writeFileSync(path.join(ROOT,'js/321-figuren-teile.js'),`'use strict';
/* Sold und Stahl – Maße der gemalten Figurenteile (Teil 321). Erzeugt von dev/figuren/bauen.js, nicht von Hand ändern.
   teile: Name -> [x,y,Breite,Höhe im Atlas figuren/koerper.webp, Lage x,y auf der Figur], 10 Pixel je Figur-Einheit.
   kopf: Porträt -> [Kinn x, Kinn y, Höhe Scheitel bis Kinn, Breite, Höhe] in Pixeln von figuren/kopf-*.webp. */
const GF_MASS=${JSON.stringify({teile:r.J,kopf:M.kopf}).replace(/\],"/g,'],\n"')};
`);console.log('Atlas',r.g,fs.statSync(path.join(OUT,'koerper.webp')).size,Object.keys(r.J).length,'Teile');await b.close()})();
