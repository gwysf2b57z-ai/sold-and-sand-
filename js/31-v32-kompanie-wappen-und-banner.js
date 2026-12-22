'use strict';
/* Sold und Stahl – v32: Kompanie-Wappen und Banner (Teil 31, Reihenfolge zählt) */
/* ================= v32: Kompanie-Wappen und Banner ================= */
const TINKT=[['Gold','#d9a83a'],['Silber','#e6e6de'],['Rot','#a3261c'],['Blau','#1f4f8a'],['Grün','#2f6a35'],['Schwarz','#1d1b1a'],['Purpur','#5e2a6a'],['Braun','#7a4a24']];
const TEIL=[['none','Schlicht'],['split','Gespalten'],['fess','Geteilt'],['bend','Schräg'],['chevron','Sparren'],['quarter','Geviert'],['cross','Kreuz'],['bordure','Bord']];
const ZEICHEN=['none','tower','swords','axe','hammer','spear','skull','crown','flame','moon','sun','eye','claw','leaf','arrows','target','drop','flag','shield'];
const CREST0={f1:'#a3261c',f2:'#d9a83a',div:'none',ch:'swords',cc:'#d9a83a'};
function crestHash(){const c=typeof S!=='undefined'&&S&&S.crest;if(!c)return 0;const k=[c.f1,c.f2,c.div,c.ch,c.cc].join();let h=7;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;return(h>>>0)%1e7||1}
const SHIELDP='M4 4 H36 V22 Q36 38 20 45 Q4 38 4 22Z';
function crestBody(c,id){const d=c.div,f2=c.f2;let x='';
  if(d==='split')x=`<rect x="20" y="0" width="20" height="48" fill="${f2}"/>`;
  if(d==='fess')x=`<rect x="0" y="20" width="40" height="28" fill="${f2}"/>`;
  if(d==='bend')x=`<path d="M0 0 L12 0 L40 34 L40 48 Z" fill="${f2}"/>`;
  if(d==='chevron')x=`<path d="M0 40 L20 16 L40 40 L40 30 L20 6 L0 30Z" fill="${f2}"/>`;
  if(d==='quarter')x=`<rect x="20" y="0" width="20" height="22" fill="${f2}"/><rect x="0" y="22" width="20" height="26" fill="${f2}"/>`;
  if(d==='cross')x=`<rect x="16.5" y="0" width="7" height="48" fill="${f2}"/><rect x="0" y="15" width="40" height="7" fill="${f2}"/>`;
  if(d==='bordure')x=`<path d="${SHIELDP}" fill="none" stroke="${f2}" stroke-width="5"/>`;
  const ch=c.ch&&c.ch!=='none'?`<g transform="translate(20 ${d==='cross'?18.5:22}) scale(${d==='cross'?1.15:1.55}) translate(-12 -52)">${glyphSVG(c.ch,c.cc)}</g>`:'';
  return `<defs><clipPath id="${id}"><path d="${SHIELDP}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
    <g clip-path="url(#${id})"><rect width="40" height="48" fill="${c.f1}"/>${x}${ch}<rect width="40" height="48" fill="url(#${id}g)"/></g><path d="${SHIELDP}" fill="none" stroke="${INK}" stroke-width="1.6"/>`}
let CRN=0;
function crestSVG(c){return `<svg viewBox="0 0 40 48" xmlns="http://www.w3.org/2000/svg">${crestBody(c||CREST0,'cr'+(CRN=(CRN+1)%1e6))}</svg>`}
const CRIMG={};
function crestImg(){const c=S.crest||CREST0,k=crestHash()+'';if(!CRIMG[k]){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(crestSVG(c));CRIMG[k]=im}return CRIMG[k]}
function drawCrest(ctx,x,y,size){const im=crestImg();if(!im.complete||!im.naturalWidth)return;ctx.drawImage(im,x-size/2,y-size*.6,size,size*1.2)}
function shieldCrest(o){if(o.side!=='p'||!S||!S.crest)return'';const k=lookW(o.weapon),c=S.crest,id='sc'+(CRN=(CRN+1)%1e6);
  if(k==='schild')return `<defs><clipPath id="${id}"><circle cx="16.5" cy="42" r="9.6"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(4.5 29) scale(.6)">${crestBody({...c},id+'b').replace(/<path d="M4 4 H36[^>]*stroke-width="1.6"\/>/,'')}</g></g><circle cx="16.5" cy="42" r="2.8" fill="#cfd6da" stroke="${INK}" stroke-width=".8"/>`;
  if(k==='turmschild')return `<g transform="translate(6.3 27.6) scale(.51 .62)">${crestBody({...c},id).replace(/<path d="M4 4 H36[^>]*stroke-width="1.6"\/>/,'')}</g>`;
  return''}
let crestDraft=null;
function openCrest(){crestDraft={...(S.crest||CREST0)};renderCrest()}
function renderCrest(){const c=crestDraft;
  const sw=(key,lbl)=>`<span class="label">${lbl}</span><div class="crest-row">${TINKT.map(([n,h])=>`<button type="button" class="${c[key]===h?'on':''}" data-crk="${key}" data-crv="${h}" title="${n}"><span class="sw" style="background:${h}"></span></button>`).join('')}</div>`;
  const opts=(key,list,lbl,mk)=>`<span class="label">${lbl}</span><div class="crest-row">${list.map(v=>`<button type="button" class="opt ${c[key]===v?'on':''}" data-crk="${key}" data-crv="${v}">${mk(v)}</button>`).join('')}</div>`;
  showOverlay(`<h2>Wappen der Kompanie</h2><p class="muted">Erscheint auf den Schilden eurer Leute, am Banner auf der Weltkarte, an der Festung und im Kampf.</p>
    <div class="crest-ed"><div class="prev">${crestSVG(c)}</div><div>
    ${sw('f1','Grundfarbe')}${opts('div',TEIL.map(t=>t[0]),'Teilung',v=>crestSVG({...c,div:v,ch:'none'}))}${c.div!=='none'?sw('f2','Zweite Farbe'):''}
    ${opts('ch',ZEICHEN,'Wappenzeichen',v=>crestSVG({...c,ch:v}))}${c.ch!=='none'?sw('cc','Farbe des Zeichens'):''}
    </div></div><div class="list" style="display:flex;gap:.5rem;margin-top:.6rem"><button type="button" class="primary" id="cr-ok">Übernehmen</button><button type="button" id="cr-no">Abbrechen</button></div>`,true);
  const root=$('overlay-root');root.querySelectorAll('[data-crk]').forEach(b=>b.onclick=()=>{crestDraft[b.dataset.crk]=b.dataset.crv;renderCrest()});
  $('cr-ok').onclick=()=>{S.crest={...crestDraft};crestDraft=null;save();closeOverlay();if(W&&W.cc)W.cc.clear();renderCamp()};
  $('cr-no').onclick=()=>{crestDraft=null;closeOverlay()}}
function buildChunk(cx,cy){
  const HS=W.HS,dpr=window.devicePixelRatio||1,cw=CH*SQ3*HS,chh=CH*1.5*HS,x0=PAD+cx*cw,y0=PAD+cy*chh;
  const M=HS*3,mk=m=>{const c=document.createElement('canvas');c.width=Math.ceil((cw+2*m)*dpr);c.height=Math.ceil((chh+2*m)*dpr);const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.translate(-x0+m,-y0+m);return[c,g]};
  const[base,b]=mk(M),[off,g]=mk(0);
  const blit=(src,blur)=>{g.save();g.setTransform(1,0,0,1,0,0);g.filter=`blur(${blur*dpr}px)`;g.drawImage(src,M*dpr,M*dpr,cw*dpr,chh*dpr,0,0,cw*dpr,chh*dpr);g.filter='none';g.restore()};
  const c0=Math.max(0,cx*CH-4),c1=Math.min(WC-1,cx*CH+CH+3),r0=Math.max(0,cy*CH-4),r1=Math.min(WR-1,cy*CH+CH+3);
  const tiles=[];for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)tiles.push([c,r,S.world[r][c]]);
  b.fillStyle='#93a7a2';b.fillRect(x0-M,y0-M,cw+2*M,chh+2*M);
  for(const[c,r,t]of tiles){const[x,y]=wcenter(c,r);hexPath(b,x,y,HS*1.2);b.fillStyle=WPAL[t.t];b.fill()}
  g.fillStyle='#93a7a2';g.fillRect(x0,y0,cw,chh);
  blit(base,Math.max(2,HS*.55));g.save();g.globalAlpha=.35;blit(base,0);g.restore();
  for(const[c,r,t]of tiles){const[x,y]=wcenter(c,r);const q=k=>trnd(c,r,k);
    for(let i=0;i<3;i++){const rad=HS*(.3+q(i)*.9);rr(g,x+(q(i+3)-.5)*HS*1.6,y+(q(i+6)-.5)*HS*1.4,rad,rad*.7,q(i+9)<.5?'rgba(255,240,200,.07)':'rgba(0,0,0,.09)','rgba(0,0,0,0)')}
    if(t.t==='wasser'){g.strokeStyle='rgba(40,62,70,.32)';g.lineWidth=.8;for(let i=0;i<4;i++){const yy=y+(i-1.5)*HS*.42,xx=x+(q(50+i)-.5)*HS*.6;g.beginPath();g.moveTo(xx-HS*.35,yy);g.lineTo(xx+HS*.35,yy);g.stroke()}const lg=g.createRadialGradient(x,y,1,x,y,HS*1.2);lg.addColorStop(0,'rgba(60,85,95,.12)');lg.addColorStop(1,'rgba(60,85,95,0)');g.fillStyle=lg;g.beginPath();g.arc(x,y,HS*1.2,0,7);g.fill();
      if(q(12)<.5){g.strokeStyle='rgba(40,62,70,.45)';g.lineWidth=1;g.beginPath();const ox=x+(q(13)-.5)*HS;g.moveTo(ox-HS*.3,y);g.quadraticCurveTo(ox,y-HS*.15,ox+HS*.3,y);g.stroke()}}
    if(t.t==='sumpf'){for(let i=0;i<2;i++){g.fillStyle='rgba(80,105,105,.55)';g.beginPath();g.ellipse(x+(q(14+i)-.5)*HS,y+(q(16+i)-.5)*HS*.8,HS*.28,HS*.12,0,0,7);g.fill()}
      g.strokeStyle='#4f5a34';g.lineWidth=1;for(let i=0;i<4;i++){const px=x+(q(18+i)-.5)*HS*1.3,py=y+(q(22+i)-.5)*HS;g.beginPath();g.moveTo(px,py);g.lineTo(px+(q(26+i)-.5)*2,py-HS*.35);g.stroke()}}
  }
  mapDetail(g,tiles,HS);
  coastLines(g,tiles,HS);
  // Straßen
  g.lineCap='round';g.lineJoin='round';
  const vis=S.roads.filter(rd=>rd.some(k=>{const[c,r]=unkey(k);return c>=c0-2&&c<=c1+2&&r>=r0-2&&r<=r1+2}));
  const road=(lw,col,dash)=>{g.strokeStyle=col;g.lineWidth=lw;g.setLineDash(dash||[]);for(const rd of vis){const pts=rd.map(k=>wcenter(...unkey(k)));g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;g.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)}g.lineTo(...pts[pts.length-1]);g.stroke()}g.setLineDash([])};
  road(Math.max(3,HS*.3),'rgba(45,30,15,.75)');road(Math.max(1.6,HS*.19),'#e2d2a6');road(Math.max(.8,HS*.07),'rgba(140,31,20,.7)',[HS*.25,HS*.35]);
  // Objekte nach Tiefe
  const objs=[];
  for(const[c,r,t]of tiles){const[x,y]=wcenter(c,r);const q=k=>trnd(c,r,k);
    if(t.t==='wald'&&!t.road)for(let i=0;i<(sprOK()?3:4);i++)objs.push(['t',x+(q(30+i)-.5)*HS*1.3,y+(q(34+i)-.5)*HS*1.1,HS*(.28+q(38+i)*.1),q(60+i)]);
    if(t.t==='wald'&&t.road)for(let i=0;i<2;i++)objs.push(['t',x+(q(42+i)<.5?-1:1)*HS*.6,y+(q(44+i)-.5)*HS,HS*.28,q(64+i)]);
    if(t.t==='huegel')objs.push(['h',x+(q(46)-.5)*HS*.4,y+HS*.15,HS*(.65+q(47)*.2)]);
    if(t.t==='berg'){if(sprOK())objs.push(['M',x+(q(48)-.5)*HS*.3,y+HS*.62,HS*(2.15+q(49)*.35),q(47)]);else{objs.push(['m',x-HS*.3,y+HS*.3,HS*(.8+q(48)*.3)]);objs.push(['m',x+HS*.35,y+HS*.45,HS*(.6+q(49)*.25)])}}}
  objs.sort((a,z)=>a[2]-z[2]);
  for(const[k,x,y,s,v]of objs){
    if(k==='t'){if(sprOK()){const kk=v<.42?'tanne1':v<.62?'tanne2':v<.86?'eiche':'eiche2';spr(g,kk,x,y+s*.25,s*(kk==='tanne1'?2.0:kk==='tanne2'?1.5:kk==='eiche2'?3.2:2.6),v*7%1<.5)}else mapTree(g,x,y,s)}
    if(k==='M'){g.fillStyle='rgba(60,40,20,.22)';g.beginPath();g.ellipse(x+s*.05,y-s*.03,s*.5,s*.1,0,0,7);g.fill();spr(g,'berg',x,y,s,v<.5)}
    if(k==='h'){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x+s*.2,y+s*.05,s*1.05,s*.3,0,0,7);g.fill();g.beginPath();g.moveTo(x-s,y);g.quadraticCurveTo(x-s*.2,y-s*1.05,x+s,y);g.closePath();const gr=g.createLinearGradient(x-s,y-s,x+s,y);gr.addColorStop(0,'#e0cfa2');gr.addColorStop(1,'#a88f62');g.fillStyle=gr;g.fill();g.strokeStyle='rgba(40,28,14,.85)';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(40,28,14,.35)';g.lineWidth=.6;for(let i=1;i<4;i++){g.beginPath();g.moveTo(x+s*(.1+i*.2),y-s*.05);g.lineTo(x+s*(.02+i*.18),y-s*(.62-i*.13));g.stroke()}}
    if(k==='m'){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+s*.3,y,s*1.1,s*.3,0,0,7);g.fill();
      g.beginPath();g.moveTo(x-s,y);g.lineTo(x-s*.05,y-s*1.5);g.lineTo(x,y);g.closePath();g.fillStyle='#e3d6b4';g.fill();
      g.beginPath();g.moveTo(x-s*.05,y-s*1.5);g.lineTo(x+s,y);g.lineTo(x,y);g.closePath();g.fillStyle='#b29f78';g.fill();g.save();g.clip();g.strokeStyle='rgba(40,28,14,.5)';g.lineWidth=.7;for(let k=-s;k<s*1.2;k+=Math.max(1.8,s*.16)){g.beginPath();g.moveTo(x+k,y);g.lineTo(x+k+s*.5,y-s*1.4);g.stroke()}g.restore();
      g.beginPath();g.moveTo(x-s*.38,y-s*.92);g.lineTo(x-s*.05,y-s*1.5);g.lineTo(x+s*.33,y-s*.95);g.lineTo(x+s*.08,y-s*1.05);g.lineTo(x-s*.12,y-s*.88);g.closePath();g.fillStyle='#eef1f2';g.fill();
      g.beginPath();g.moveTo(x-s,y);g.lineTo(x-s*.05,y-s*1.5);g.lineTo(x+s,y);g.strokeStyle='rgba(35,24,14,.95)';g.lineWidth=1.1;g.stroke();mountDetail(g,x,y,s)}
  }
  // Städte
  for(const t of S.towns){if(t.c<c0-2||t.c>c1+2||t.r<r0-2||t.r>r1+2)continue;const[x,y]=wcenter(t.c,t.r),sz=tsz(t),s=HS*.42*(.78+sz*.09);
    g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+s*.4,y+s*.9,s*2.4,s*.7,0,0,7);g.fill();
    rr(g,x,y+s*.4,s*2.2,s*1.1,'rgba(160,140,100,.5)','rgba(160,140,100,0)');
    const RF=roofCol(t);if(sprOK()){const kk=sz>=4?'stadt':sz===3?'burg':sz===2?'hof':'haus';const w=HS*(kk==='stadt'?3.1+(sz-4)*.4:kk==='burg'?2.4:2.1);spr(g,kk,x,y+s*1.05,w,false)}else{if(sz>=2&&sz<4)palisade(g,x,y,s);
    const hut=(hx,hy,hw,hh)=>{g.fillStyle='#d7c7a0';g.fillRect(hx-hw/2,hy-hh,hw,hh);g.fillStyle='#a8976f';g.fillRect(hx+hw*.1,hy-hh,hw*.4,hh);g.strokeStyle=INK;g.lineWidth=.8;g.strokeRect(hx-hw/2,hy-hh,hw,hh);
      g.beginPath();g.moveTo(hx-hw*.62,hy-hh);g.lineTo(hx,hy-hh-hw*.62);g.lineTo(hx+hw*.62,hy-hh);g.closePath();g.fillStyle=RF[0];g.fill();g.stroke();g.beginPath();g.moveTo(hx,hy-hh-hw*.62);g.lineTo(hx+hw*.62,hy-hh);g.lineTo(hx,hy-hh);g.closePath();g.fillStyle=RF[1];g.fill();
      g.fillStyle='#2a2016';g.fillRect(hx-hw*.12,hy-hh*.45,hw*.22,hh*.45)};
    g.fillStyle='#b9b2a0';g.fillRect(x-s*.25,y-s*2.1,s*.7,s*2.3);g.strokeStyle=INK;g.lineWidth=.8;g.strokeRect(x-s*.25,y-s*2.1,s*.7,s*2.3);g.beginPath();g.moveTo(x-s*.35,y-s*2.1);g.lineTo(x+s*.1,y-s*2.8);g.lineTo(x+s*.55,y-s*2.1);g.closePath();g.fillStyle='#3e5266';g.fill();g.stroke();
    if(sz>=3)hut(x-s*1.85,y+s*.7,s*.8,s*.6);if(sz>=2)hut(x+s*1.9,y+s*.75,s*.8,s*.6);hut(x-s*1.05,y+s*.35,s*.95,s*.75);hut(x+s*1.05,y+s*.45,s*.9,s*.7);hut(x+s*.1,y+s*.85,s*1.05,s*.75);
    if(sz>=4){g.strokeStyle=INK;g.lineWidth=s*.3;g.beginPath();g.ellipse(x,y+s*.55,s*2.55,s*1.05,0,Math.PI*.04,Math.PI*.96);g.stroke();g.strokeStyle='#9a917f';g.lineWidth=s*.2;g.stroke();for(const dx of[-2.3,2.3]){g.fillStyle='#a39a88';g.fillRect(x+dx*s-s*.25,y+s*.2,s*.5,s*.9);g.strokeStyle=INK;g.lineWidth=.8;g.strokeRect(x+dx*s-s*.25,y+s*.2,s*.5,s*.9)}}
    }if(!sprOK()&&sz>=5){g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.moveTo(x+s*.1,y-s*2.8);g.lineTo(x+s*.1,y-s*3.6);g.stroke();g.fillStyle=(house(t.faction)||{col:'#a5813e'}).col;g.beginPath();g.moveTo(x+s*.1,y-s*3.6);g.lineTo(x+s*.9,y-s*3.35);g.lineTo(x+s*.1,y-s*3.1);g.closePath();g.fill();g.stroke()}
    const fs=Math.max(11,Math.round(HS*.7));g.font=`700 ${fs}px 'Grenze Gotisch', Georgia, serif`;g.textAlign='center';g.textBaseline='middle';const tw=g.measureText(t.name).width+12,ty=y+s*1.9;
    g.fillStyle='rgba(243,232,204,.94)';g.fillRect(x-tw/2,ty-fs*.62,tw,fs*1.24);g.strokeStyle='#23180e';g.lineWidth=1.2;g.strokeRect(x-tw/2+.5,ty-fs*.62+.5,tw-1,fs*1.24-1);g.fillStyle=(house(t.faction)||{col:'#a5813e'}).col;g.fillRect(x-tw/2+1,ty-fs*.62+1,3,fs*1.24-2);g.fillStyle='#23180e';g.fillText(t.name,x+1,ty+1)}
  // Gefahr (leichte Rottönung), Raster, Nebel des Unerforschten
  for(const[c,r,t]of tiles){const v=volkAt(c,r);if(v==='kern')continue;const[x,y]=wcenter(c,r);hexPath(g,x,y,HS+.5);g.fillStyle=VOELKER[v].tint;g.fill();
    for(const[nc,nr]of wnb(c,r)){if(volkAt(nc,nr)===v)continue;const[nx,ny]=wcenter(nc,nr);const mx=(x+nx)/2,my=(y+ny)/2,dx=-(ny-y)*.32,dy=(nx-x)*.32;g.strokeStyle=VOELKER[v].col;g.globalAlpha=.85;g.lineWidth=2.2;g.setLineDash([4,3]);g.beginPath();g.moveTo(mx-dx,my-dy);g.lineTo(mx+dx,my+dy);g.stroke();g.setLineDash([]);g.globalAlpha=1}}
  for(const[c,r,t]of tiles){const[x,y]=wcenter(c,r);const tr=dangerAt(c,r)-Math.floor((S.day-1)/20);if(tr>0){hexPath(g,x,y,HS);g.fillStyle=`rgba(90,10,0,${Math.min(.22,tr*.04)})`;g.fill()}
    hexPath(g,x,y,HS);g.strokeStyle='rgba(0,0,0,.06)';g.lineWidth=.6;g.stroke()}
  mapGrain(g,x0,y0,cw,chh,cx,cy);
  return off;
}
function buildFog(){
  const f=W.fog&&W.fog.width===WC*2+1&&W.fog.height===WR*2?W.fog:document.createElement('canvas');f.width=WC*2+1;f.height=WR*2;const g=f.getContext('2d');const img=g.createImageData(f.width,f.height),d=img.data;
  for(let r=0;r<WR;r++)for(let c=0;c<WC;c++){if(S.world[r][c].v)continue;const x0=c*2+(r&1);for(let yy=r*2;yy<r*2+2;yy++)for(let xx=x0;xx<x0+2;xx++){const i=(yy*f.width+xx)*4;d[i]=196;d[i+1]=178;d[i+2]=140;d[i+3]=255}}
  g.putImageData(img,0,0);W.fog=f;W.fogDirty=false;
}
function buildMinimap(){
  const m=document.createElement('canvas');m.width=WC;m.height=WR;const g=m.getContext('2d');const img=g.createImageData(WC,WR);
  const col={ebene:[207,193,150],wald:[150,155,100],huegel:[201,179,134],sumpf:[168,170,136],wasser:[120,145,145],berg:[170,155,125]};
  for(let r=0;r<WR;r++)for(let c=0;c<WC;c++){const t=S.world[r][c],i=(r*WC+c)*4;let k=t.v?(t.road?[140,60,40]:col[t.t]):[196,178,140];if(t.v){const v=volkAt(c,r);if(v!=='kern'){const h=parseInt(VOELKER[v].col.slice(1),16);k=[k[0]*.7+(h>>16)*.3,k[1]*.7+(h>>8&255)*.3,k[2]*.7+(h&255)*.3]}}img.data[i]=k[0];img.data[i+1]=k[1];img.data[i+2]=k[2];img.data[i+3]=255}
  g.putImageData(img,0,0);W.mm=m;W.mmDirty=false;
}
function drawWorld(now){
  const ctx=wcv.getContext('2d'),HS=W.HS;const Wd=wcv.clientWidth,Hd=wcv.clientHeight;if(!WC)syncDims();
  // Kamera folgt der Kompanie weich, außer der Spieler hat die Karte verschoben
  const tgt=camTarget();if(!W.cam)W.cam=tgt;else if(!W.free){W.cam={x:W.cam.x+(tgt.x-W.cam.x)*.12,y:W.cam.y+(tgt.y-W.cam.y)*.12}}
  const cam=W.cam;
  ctx.fillStyle='#c4b28c';ctx.fillRect(0,0,Wd,Hd);
  ctx.save();ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  const cw=CH*SQ3*HS,chh=CH*1.5*HS;const cx0=Math.floor((cam.x-PAD)/cw),cx1=Math.floor((cam.x+Wd-PAD)/cw),cy0=Math.floor((cam.y-PAD)/chh),cy1=Math.floor((cam.y+Hd-PAD)/chh);
  let built=0;
  for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){if(cx<0||cy<0||cx*CH>=WC||cy*CH>=WR)continue;const k=cx+','+cy;
    let cv=W.cc.get(k);
    if(!cv||(W.dirty.has(k)&&built<1)){cv=buildChunk(cx,cy);W.cc.set(k,cv);W.dirty.delete(k);built++}
    if(cv)ctx.drawImage(cv,Math.floor(PAD+cx*cw),Math.floor(PAD+cy*chh),Math.ceil(cw)+1,Math.ceil(chh)+1)}
  if(W.cc.size>40){for(const k of W.cc.keys()){W.cc.delete(k);if(W.cc.size<=30)break}}
  if(W.fogDirty||!W.fog||W.fog.width!==WC*2+1||W.fog.height!==WR*2)buildFog();
  {const w=SQ3*HS;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(W.fog,PAD,PAD+HS*.25,w/2*W.fog.width,HS*.75*W.fog.height);ctx.restore()}
  const seen=(c,r)=>{const t=wtile(c,r);return t&&t.v};
  // Orte
  for(const p of S.pois||[]){if(!seen(p.c,p.r))continue;const[x,y]=wcenter(p.c,p.r);drawPoi(ctx,p,x,y,HS,now);if(p.volk&&S.krieg&&S.krieg[p.volk])warCamp(ctx,x,y,HS,now)}
  townLife(ctx,now,HS,seen,cam,Wd,Hd);
  // Route
  if(W.path&&W.path.length){const pts=[wcenter(S.party.c,S.party.r),...W.path.map(k=>wcenter(...unkey(k)))];ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=4;ctx.beginPath();pts.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](...q));ctx.stroke();
    ctx.strokeStyle='#f3e6c6';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.lineDashOffset=-now/40;ctx.beginPath();pts.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](...q));ctx.stroke();ctx.setLineDash([])}
  if(S.active){const[x,y]=wcenter(S.active.target.c,S.active.target.r);const wave=Math.sin(now/260)*HS*.08;
    const pr=.5+.5*Math.sin(now/400);ctx.strokeStyle=`rgba(220,70,40,${.3+pr*.4})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+HS*.45,HS*(.5+pr*.3),HS*(.2+pr*.12),0,0,7);ctx.stroke();
    ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-HS*.2,y+HS*.45);ctx.lineTo(x-HS*.2,y-HS*.95);ctx.stroke();
    ctx.fillStyle='#c13f28';ctx.beginPath();ctx.moveTo(x-HS*.2,y-HS*.95);ctx.quadraticCurveTo(x+HS*.3,y-HS*.95+wave,x+HS*.7,y-HS*.7+wave);ctx.lineTo(x-HS*.2,y-HS*.35);ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.stroke()}
  drawVQuests(ctx,now,HS);drawPQ(ctx,now,HS);drawStory(ctx,now,HS);drawClash(ctx,now,HS);drawTrav(ctx,now,HS,seen);
  if(S.crisis){const[x,y]=wcenter(S.crisis.lair.c,S.crisis.lair.r),s=HS*.5;const pr=.5+.5*Math.sin(now/350);
    rr(ctx,x,y,HS*1.6,HS*1.1,`rgba(160,20,10,${.25+pr*.2})`,'rgba(160,20,10,0)',0,0);
    ctx.fillStyle='#24201e';ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-s*.8,y+s*.8);ctx.lineTo(x-s*.55,y-s*1.6);ctx.lineTo(x+s*.55,y-s*1.6);ctx.lineTo(x+s*.8,y+s*.8);ctx.closePath();ctx.fill();ctx.stroke();
    for(let i=-1;i<=1;i++){ctx.fillRect(x+i*s*.38-s*.13,y-s*1.95,s*.26,s*.4)}
    ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(x,y-s*1.9);ctx.lineTo(x,y-s*3.1);ctx.stroke();ctx.fillStyle='#b3301e';ctx.beginPath();ctx.moveTo(x,y-s*3.1);ctx.lineTo(x+s*1.2,y-s*2.8+Math.sin(now/250)*2);ctx.lineTo(x,y-s*2.4);ctx.fill();
    ctx.fillStyle='#e8b85a';ctx.beginPath();ctx.arc(x,y-s*.5,s*.18,0,7);ctx.fill()}
  for(const bd of S.bands){if(!seen(bd.c,bd.r)&&!bd.crisis)continue;const[x,y]=wcenter(bd.c,bd.r);const f=FOES[bd.foes[0]];if(!f)continue;const fw0=HS*(lookW(f.weapons[0])==='biss'?1.7:2.05),img=figBmp({side:'e',foe:bd.foes[0],race:f.race,weapon:f.weapons[0],armor:f.armors[0]},true,fw0);if(bd.crisis||bd.war){ctx.fillStyle='rgba(180,30,15,.35)';ctx.beginPath();ctx.arc(x,y,HS*.95,0,7);ctx.fill()}const fw=HS*1.7;
    ctx.globalAlpha=bd.cool?.5:1;ctx.fillStyle='rgba(150,30,20,.35)';ctx.strokeStyle='#c44b31';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y+HS*.45,HS*.55,HS*.22,0,0,7);ctx.fill();ctx.stroke();
    if(img){ctx.save();ctx.translate(x,y+HS*.47);ctx.scale(-1,1);ctx.drawImage(img,-fw/2,-fw*.955,fw,fw);ctx.restore()}
    ctx.fillStyle=bd.tier>=3?'#3a0d08':'#5c1f15';ctx.beginPath();ctx.arc(x+HS*.6,y-HS*.7,HS*.36,0,7);ctx.fill();ctx.strokeStyle=bd.tier>=2?'#f3d68a':'#f0c3b5';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle='#f7dcd2';ctx.font=`700 ${Math.max(9,Math.round(HS*.45))}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bd.foes.length,x+HS*.6,y-HS*.68);if(bd.nem!=null&&typeof nemBandMark==='function')nemBandMark(ctx,bd,x,y,HS,now);ctx.globalAlpha=1}
  let px,py;if(W.anim){const k=clamp((now-W.anim.t0)/W.anim.dur,0,1);px=W.anim.from[0]+(W.anim.to[0]-W.anim.from[0])*k;py=W.anim.from[1]+(W.anim.to[1]-W.anim.from[1])*k}else[px,py]=wcenter(S.party.c,S.party.r);
  const lead=S.roster[0];const gy=py+HS*.47;
  ctx.save();ctx.strokeStyle='rgba(240,192,96,.3)';ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(px,gy,HS*.6,HS*.24,0,0,7);ctx.stroke();ctx.strokeStyle='#e8b85a';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px+HS*.45,gy);ctx.lineTo(px+HS*.45,py-HS*1.5);ctx.stroke();
  const wv=Math.sin(now/240)*HS*.08;ctx.fillStyle=(S.crest||CREST0).f1;ctx.beginPath();ctx.moveTo(px+HS*.45,py-HS*1.5);ctx.quadraticCurveTo(px+HS*.9,py-HS*1.5+wv,px+HS*1.4,py-HS*1.35+wv);ctx.lineTo(px+HS*1.1,py-HS*1.15+wv);ctx.lineTo(px+HS*1.4,py-HS*.95+wv);ctx.quadraticCurveTo(px+HS*.9,py-HS*1.05,px+HS*.45,py-HS*.95);ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.stroke();drawCrest(ctx,px+HS*.82,py-HS*1.23+wv*.6,HS*.42);
  if(lead){const fw=HS*2.15,img=figBmp(figOf(lead),true,fw);if(img)ctx.drawImage(img,px-fw/2,gy-fw*.955,fw,fw)}
  if(W.hover){const[c,r]=unkey(W.hover),[x,y]=wcenter(c,r);hexPath(ctx,x,y,HS-1);ctx.strokeStyle='rgba(243,230,198,.8)';ctx.lineWidth=1.5;ctx.stroke()}
  ctx.restore();
  worldLight(ctx,now,HS,seen,cam,Wd,Hd);
  // Wolkenschatten, Vignette
  for(let i=0;i<4;i++){const sp=(i+1)*.006,x=((i*397+now*sp)%(Wd+500))-250,y=Hd*(.15+.22*i);rr(ctx,x,y,HS*7,HS*3,'rgba(70,50,25,.08)','rgba(70,50,25,0)',0,0)}
  const vg=ctx.createRadialGradient(Wd/2,Hd/2,Math.min(Wd,Hd)*.35,Wd/2,Hd/2,Math.max(Wd,Hd)*.72);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(90,60,25,.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,Wd,Hd);
  // Übersichtskarte
  if(W.mmDirty||!W.mm||W.mm.width!==WC||W.mm.height!==WR)buildMinimap();
  const mw=Math.min(Wd<600?110:170,WC*2.2),mh=mw*WR/WC*(1.5/SQ3),mx=Wd-mw-10,my=W.mmY!=null?W.mmY:Hd-mh-10;
  ctx.fillStyle='rgba(236,224,194,.95)';ctx.fillRect(mx-4,my-4,mw+8,mh+8);ctx.strokeStyle='#23180e';ctx.lineWidth=1.5;ctx.strokeRect(mx-4.5,my-4.5,mw+9,mh+9);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(W.mm,mx,my,mw,mh);ctx.imageSmoothingEnabled=true;
  const[ww,wh]=worldPx();ctx.strokeStyle='rgba(140,31,20,.9)';ctx.lineWidth=1.2;ctx.strokeRect(mx+clamp(cam.x/ww,0,1)*mw,my+clamp(cam.y/wh,0,1)*mh,Math.min(1,Wd/ww)*mw,Math.min(1,Hd/wh)*mh);
  ctx.fillStyle='#f3d68a';ctx.beginPath();ctx.arc(mx+(S.party.c+.5)/WC*mw,my+(S.party.r+.5)/WR*mh,2.5,0,7);ctx.fill();
  for(const t of S.towns){if(!seen(t.c,t.r))continue;ctx.fillStyle='#e9dfc8';ctx.fillRect(mx+(t.c+.5)/WC*mw-1,my+(t.r+.5)/WR*mh-1,2,2)}
  W.mmRect=[mx,my,mw,mh];
}
function drawPoi(ctx,p,x,y,HS,now){
  const s=HS*.5,used=p.used&&p.type!=='dorf'&&p.type!=='schrein';ctx.save();if(used)ctx.globalAlpha=.55;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x+s*.3,y+s*.7,s*1.6,s*.5,0,0,7);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.8;
  if(p.volk&&VOELKER[p.volk]){drawSettlement(ctx,p,x,y,HS,now);ctx.restore();return}
  {const kk={dorf:'haus2',hoehle:'hoehle',schrein:'schrein'}[p.type];if(kk&&SPR[kk]){
    if(p.type==='schrein'&&!(p.cool>S.day)){const pr=.5+.5*Math.sin(now/500);rr(ctx,x,y-s*.6,s*1.6,s*1.6,`rgba(240,210,120,${.25+pr*.2})`,'rgba(240,210,120,0)',0,0)}
    spr(ctx,kk,x,y+s*.85,HS*(kk==='schrein'?.85:1.45),false);
    if(p.type==='dorf'&&!used){ctx.fillStyle='rgba(220,220,210,.35)';const k=(now/900)%1;ctx.beginPath();ctx.arc(x+s*.4,y-s*1.1-k*s,s*.25*(1+k),0,7);ctx.fill()}
    if(p.type==='hoehle'&&!used){ctx.fillStyle='#e0402a';ctx.fillRect(x-s*.2,y+s*.25,s*.1,s*.07);ctx.fillRect(x+s*.1,y+s*.25,s*.1,s*.07)}
    ctx.restore();return}}
  if(p.type==='dorf'){for(const[hx,hy,hw]of[[-s*.7,s*.4,s*.9],[s*.6,s*.55,s*.8]]){ctx.fillStyle='#cdbb92';ctx.fillRect(x+hx-hw/2,y+hy-hw*.7,hw,hw*.7);ctx.strokeRect(x+hx-hw/2,y+hy-hw*.7,hw,hw*.7);ctx.beginPath();ctx.moveTo(x+hx-hw*.6,y+hy-hw*.7);ctx.lineTo(x+hx,y+hy-hw*1.25);ctx.lineTo(x+hx+hw*.6,y+hy-hw*.7);ctx.closePath();ctx.fillStyle='#8a6a3a';ctx.fill();ctx.stroke()}
    if(!used){ctx.fillStyle='rgba(220,220,210,.35)';const k=(now/900)%1;ctx.beginPath();ctx.arc(x-s*.6,y-s*.9-k*s,s*.25*(1+k),0,7);ctx.fill()}}
  if(p.type==='ruine'){ctx.fillStyle='#8f8a7e';ctx.beginPath();ctx.moveTo(x-s,y+s*.6);ctx.lineTo(x-s,y-s*.9);ctx.lineTo(x-s*.6,y-s*.6);ctx.lineTo(x-s*.55,y-s*1.2);ctx.lineTo(x-s*.2,y-s*.4);ctx.lineTo(x-s*.2,y+s*.6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#77726a';ctx.beginPath();ctx.moveTo(x+s*.2,y+s*.6);ctx.lineTo(x+s*.2,y-s*.3);ctx.lineTo(x+s*.55,y-s*.75);ctx.lineTo(x+s*1,y-s*.2);ctx.lineTo(x+s*1,y+s*.6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#2a2620';ctx.fillRect(x-s*.75,y-s*.2,s*.3,s*.5)}
  if(p.type==='lager'){for(const[tx,ty,tw,col]of[[-s*.5,s*.5,s*1.1,'#7a3b2a'],[s*.55,s*.6,s*.9,'#8c6a44']]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x+tx-tw/2,y+ty);ctx.lineTo(x+tx,y+ty-tw*.85);ctx.lineTo(x+tx+tw/2,y+ty);ctx.closePath();ctx.fill();ctx.stroke()}
    if(!used){const f=.7+.3*Math.sin(now/120);ctx.fillStyle=`rgba(255,150,50,${.8*f})`;ctx.beginPath();ctx.arc(x+s*.05,y+s*.85,s*.18*f,0,7);ctx.fill();ctx.fillStyle='rgba(60,50,40,.35)';const k=(now/1100)%1;ctx.beginPath();ctx.arc(x+s*.05,y+s*.4-k*s*1.4,s*.22*(1+k),0,7);ctx.fill()}}
  if(p.type==='schrein'){if(!(p.cool>S.day)){const pr=.5+.5*Math.sin(now/500);rr(ctx,x,y-s*.3,s*1.4,s*1.4,`rgba(240,210,120,${.25+pr*.2})`,'rgba(240,210,120,0)',0,0)}
    ctx.fillStyle='#9c9a8e';ctx.beginPath();ctx.moveTo(x-s*.45,y+s*.6);ctx.lineTo(x-s*.38,y-s*.9);ctx.quadraticCurveTo(x,y-s*1.3,x+s*.38,y-s*.9);ctx.lineTo(x+s*.45,y+s*.6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='#e8c070';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y-s*.7);ctx.lineTo(x,y);ctx.moveTo(x-s*.22,y-s*.45);ctx.lineTo(x+s*.22,y-s*.45);ctx.stroke()}
  if(p.type==='hoehle'){ctx.fillStyle='#6a665c';ctx.beginPath();ctx.moveTo(x-s*1.2,y+s*.6);ctx.quadraticCurveTo(x-s*.9,y-s*1.1,x,y-s*1.1);ctx.quadraticCurveTo(x+s*.9,y-s*1.1,x+s*1.2,y+s*.6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#0f0d0b';ctx.beginPath();ctx.moveTo(x-s*.5,y+s*.6);ctx.quadraticCurveTo(x-s*.45,y-s*.45,x,y-s*.45);ctx.quadraticCurveTo(x+s*.45,y-s*.45,x+s*.5,y+s*.6);ctx.closePath();ctx.fill();
    if(!used){ctx.fillStyle='#e0402a';ctx.fillRect(x-s*.2,y-s*.05,s*.1,s*.07);ctx.fillRect(x+s*.1,y-s*.05,s*.1,s*.07)}}
  ctx.restore();
}
