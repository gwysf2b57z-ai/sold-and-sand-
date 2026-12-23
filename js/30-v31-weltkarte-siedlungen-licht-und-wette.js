'use strict';
/* Sold und Stahl – v31: Weltkarte, Siedlungen, Licht und Wetter (Teil 30, Reihenfolge zählt) */
/* ================= v31: Weltkarte, Siedlungen, Licht und Wetter ================= */
function mapDetail(g,tiles,HS){
  const near=(c,r)=>S.towns.some(t=>hdist(t.c,t.r,c,r)<=2&&!(t.c===c&&t.r===r));
  for(const[c,r,t]of tiles){const[x,y]=wcenter(c,r);const q=k=>trnd(c,r,k);
    if(t.t==='wasser'&&wnb(c,r).every(([a,b])=>S.world[b][a].t==='wasser')){const lg=g.createRadialGradient(x,y,1,x,y,HS*1.3);lg.addColorStop(0,'rgba(50,75,90,.22)');lg.addColorStop(1,'rgba(50,75,90,0)');g.fillStyle=lg;g.beginPath();g.arc(x,y,HS*1.3,0,7);g.fill()}
    if(t.t==='ebene'){
      if(near(c,r)&&!t.road&&q(60)<.8){g.save();g.translate(x+(q(61)-.5)*HS*.5,y+(q(62)-.5)*HS*.4);g.rotate((q(63)-.5)*.8);
        for(let i=0;i<2;i++){const fw=HS*(.55+q(64+i)*.3),fh=HS*(.35+q(66+i)*.2),fx=(i?.15:-.75)*HS,fy=(i?-.2:.05)*HS;g.fillStyle=['#8f8c4a','#a69a55','#6f7d3c','#7d6a3a'][Math.floor(q(68+i)*4)];g.globalAlpha=.6;g.fillRect(fx,fy,fw,fh);g.globalAlpha=.35;g.strokeStyle='#3a3218';g.lineWidth=.6;for(let k=fx+2;k<fx+fw;k+=2.2){g.beginPath();g.moveTo(k,fy);g.lineTo(k,fy+fh);g.stroke()}g.globalAlpha=1}
        g.restore()}
      g.strokeStyle='rgba(70,62,32,.45)';g.lineWidth=.7;for(let i=0;i<5;i++){const px=x+(q(70+i)-.5)*HS*1.5,py=y+(q(75+i)-.5)*HS*1.3;g.beginPath();g.moveTo(px-1.2,py);g.lineTo(px-.4,py-2.4);g.moveTo(px,py);g.lineTo(px+.3,py-2.8);g.moveTo(px+1.2,py);g.lineTo(px+1.6,py-2.2);g.stroke()}
      if(q(80)<.3){g.fillStyle=['#e8d87a','#d99a8a','#e8e8f0'][Math.floor(q(81)*3)];for(let i=0;i<3;i++){g.beginPath();g.arc(x+(q(82+i)-.5)*HS,y+(q(85+i)-.5)*HS*.8,.9,0,7);g.fill()}}}
    if(t.t==='huegel'){g.strokeStyle='rgba(80,62,32,.45)';g.lineWidth=.8;for(let i=0;i<4;i++){const px=x+(q(90+i)-.5)*HS*1.4,py=y+(q(94+i)-.5)*HS*1.2;g.beginPath();g.moveTo(px,py);g.lineTo(px+.5,py-2.2);g.stroke()}}
  }}
function coastLines(g,tiles,HS){
  const segs=[];for(const[c,r,t]of tiles){if(t.t!=='wasser')continue;const[x,y]=wcenter(c,r);for(const[nc,nr]of wnb(c,r)){if(S.world[nr][nc].t==='wasser')continue;const[nx,ny]=wcenter(nc,nr);segs.push([x,y,nx,ny])}}
  const seg=(f,lw,col,dash)=>{g.strokeStyle=col;g.lineWidth=lw;g.setLineDash(dash||[]);for(const[x,y,nx,ny]of segs){const mx=x+(nx-x)*f,my=y+(ny-y)*f,dx=-(ny-y)*.34,dy=(nx-x)*.34;g.beginPath();g.moveTo(mx-dx,my-dy);g.lineTo(mx+dx,my+dy);g.stroke()}g.setLineDash([])};
  g.lineCap='round';seg(.5,1.5,'rgba(45,32,18,.85)');seg(.4,.8,'rgba(40,62,70,.45)');seg(.3,.7,'rgba(40,62,70,.28)',[3,3]);g.lineCap='butt'}
function mapTree(g,x,y,s){const h=((x*73856093)^(y*19349663))>>>0,con=h%3===0;
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+s*.35,y+s*.18,s*.85,s*.3,0,0,7);g.fill();
  if(con){g.fillStyle='#3b2a1a';g.fillRect(x-s*.07,y-s*.25,s*.14,s*.3);for(let i=0;i<3;i++){const yy=y-s*(.15+i*.35),w=s*(.62-i*.15);g.beginPath();g.moveTo(x,yy-s*.55);g.lineTo(x+w,yy);g.lineTo(x-w,yy);g.closePath();g.fillStyle=i%2?'#7d8a56':'#6f7c4a';g.fill();g.strokeStyle='rgba(35,24,14,.9)';g.lineWidth=.8;g.stroke()}return}
  for(const[dx,dy,r]of[[-.3,-.3,.45],[.3,-.32,.45],[0,-.62,.5]]){rr(g,x+dx*s,y+dy*s,r*s,r*s*.92,h%2?'#a2a66c':'#959d62','#5f6a3c');g.strokeStyle='rgba(35,24,14,.85)';g.lineWidth=.8;g.beginPath();g.ellipse(x+dx*s,y+dy*s,r*s,r*s*.92,0,Math.PI*.9,Math.PI*2.1);g.stroke()}
  g.fillStyle='rgba(255,250,200,.13)';g.beginPath();g.ellipse(x-s*.15,y-s*.82,s*.22,s*.11,-.4,0,7);g.fill()}
function mountDetail(g,x,y,s){g.strokeStyle='rgba(30,30,28,.35)';g.lineWidth=.7;for(let i=1;i<=3;i++){const k=i/4;g.beginPath();g.moveTo(x+s*.05,y-s*1.5*(1-k));g.lineTo(x+s*(.25+k*.6),y-s*1.5*(1-k)+s*.2);g.stroke()}
  g.strokeStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(x-s*.1,y-s*1.35);g.lineTo(x-s*.55,y-s*.55);g.stroke();
  for(const dx of[-.7,.55]){rr(g,x+dx*s,y-s*.05,s*.14,s*.09,'#9a9c94','#3e403a')}}
function roofCol(t){const v=volkAt(t.c,t.r);return({nord:['#4a3a2a','#2e241a'],elf:['#4f6e3a','#2f4a24'],zwerg:['#6a6560','#44403c'],ork:['#6a4a30','#45301e'],echse:['#5a6a4a','#3a4630'],pardel:['#a0703a','#6e4a22'],drache:['#4a2a22','#2c1812']})[v]||['#9a432c','#6f2e1e']}
function palisade(g,x,y,s){g.strokeStyle='#4a3420';g.lineWidth=Math.max(1,s*.14);g.lineCap='round';for(let a=Math.PI*.05;a<Math.PI*.95;a+=Math.PI/14){const px=x+Math.cos(a)*s*2.5,py=y+s*.55+Math.sin(a)*s*1.05;g.beginPath();g.moveTo(px,py);g.lineTo(px,py-s*.45);g.stroke()}g.strokeStyle='#6b4a2c';g.lineWidth=Math.max(.8,s*.08);g.beginPath();g.ellipse(x,y+s*.35,s*2.5,s*1.05,0,Math.PI*.05,Math.PI*.95);g.stroke();g.lineCap='butt'}
function mapGrain(g,x0,y0,cw,chh,cx,cy){const r=mulberry((S.seed|0)+cx*7919+cy*104729);const n=Math.round(cw*chh/45);for(let i=0;i<n;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.07)':'rgba(255,245,220,.05)';g.fillRect(x0+r()*cw,y0+r()*chh,1,1)}}
function smoke(ctx,x,y,now,s,dark,seed){for(let i=0;i<4;i++){const k=((now/2600+i/4+seed*.13)%1);ctx.fillStyle=dark?`rgba(40,36,32,${.35*(1-k)})`:`rgba(215,210,200,${.32*(1-k)})`;ctx.beginPath();ctx.arc(x+Math.sin(k*3+seed)*s*.5+k*s*.8,y-k*s*3,s*(.25+k*.55),0,7);ctx.fill()}}
function townLife(ctx,now,HS,seen,cam,Wd,Hd){
  for(const t of S.towns){if(!seen(t.c,t.r))continue;const[x,y]=wcenter(t.c,t.r);if(x<cam.x-60||x>cam.x+Wd+60||y<cam.y-80||y>cam.y+Hd+60)continue;const sz=tsz(t),s=HS*.42*(.78+sz*.09);
    smoke(ctx,x-s*1.0,y-s*.35,now,s,false,t.id%7);if(sz>=3)smoke(ctx,x+s*1.05,y-s*.25,now,s*.9,false,t.id%5+2);
    if(S.fest===t.id){const wv=Math.sin(now/240)*s*.12;ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-s*.9,y-s*1.6);ctx.lineTo(x-s*.9,y-s*4.2);ctx.stroke();
      ctx.fillStyle=(S.crest||CREST0).f1;ctx.beginPath();ctx.moveTo(x-s*.9,y-s*4.2);ctx.quadraticCurveTo(x-s*.1,y-s*4.2+wv,x+s*.6,y-s*3.95+wv);ctx.lineTo(x+s*.2,y-s*3.6+wv);ctx.lineTo(x+s*.6,y-s*3.25+wv);ctx.quadraticCurveTo(x-s*.1,y-s*3.4,x-s*.9,y-s*3.3);ctx.closePath();ctx.fill();ctx.lineWidth=1;ctx.stroke();
      if(typeof drawCrest==='function')drawCrest(ctx,x-s*.25,y-s*3.75,s*.55);
      ctx.fillStyle='rgba(255,215,120,.9)';ctx.font=`700 ${Math.max(9,Math.round(HS*.5))}px 'Alegreya Sans', sans-serif`;ctx.textAlign='center';ctx.fillText('Festung',x,y-s*4.6)}}}
function warCamp(ctx,x,y,HS,now){const pr=.5+.5*Math.sin(now/330);ctx.strokeStyle=`rgba(210,50,30,${.35+pr*.4})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+HS*.35,HS*(1+pr*.25),HS*(.42+pr*.1),0,0,7);ctx.stroke();
  smoke(ctx,x-HS*.6,y-HS*.1,now,HS*.4,true,3);ctx.fillStyle=`rgba(255,${140+Math.round(pr*60)},40,.9)`;ctx.beginPath();ctx.arc(x-HS*.6,y+HS*.1,HS*.09,0,7);ctx.fill();
  ctx.strokeStyle='#d8d8d8';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x+HS*.55,y-HS*.95);ctx.lineTo(x+HS*1.05,y-HS*.45);ctx.moveTo(x+HS*1.05,y-HS*.95);ctx.lineTo(x+HS*.55,y-HS*.45);ctx.stroke()}
/* Tageszeit und Wetter (rein optisch) */
function todOf(h){h=((h%24)+24)%24;const night=h<5||h>=21?1:h<7?(7-h)/2:h>=19?(h-19)/2:0;const warm=Math.max(0,1-Math.abs(h-6.2)/1.4,1-Math.abs(h-19.3)/1.4);return{night:clamp(night,0,1),warm:clamp(warm,0,1),h}}
const TOD_N=h=>h<5||h>=21?'Nacht':h<8?'Morgen':h<12?'Vormittag':h<14?'Mittag':h<18?'Nachmittag':'Abend';
const WX_N={klar:'Klar',regen:'Regen',schnee:'Schnee',nebel:'Nebel',asche:'Ascheregen'};
/** Licht und Wetter laufen langsamer als der Kalender (rein optisch): Zwischen zwei Kämpfen vergehen oft mehrere
    Spieltage, im Takt der echten Uhr wechselten Tag und Nacht dabei drei- bis sechsmal. */
const LICHT={tempo:5,start:8,wetterTage:3};
/** Stunde (0 bis 24) für die Darstellung von Tag und Nacht. */
function lichtStunde(){const h=((S.day||1)-1)*24+(S.hours==null?12:S.hours);return(LICHT.start+h/LICHT.tempo)%24}
function wxAt(c,r){const v=volkAt(c,r),t=wtile(c,r)||{};const h=hash2(Math.floor((S.day||0)/LICHT.wetterTage),VKEYS.indexOf(v)+5,(S.seed|0)%997);
  const tab=v==='nord'?[['schnee',.5],['nebel',.15]]:v==='drache'?[['asche',.55]]:v==='echse'||t.t==='sumpf'?[['nebel',.35],['regen',.3]]:v==='untot'?[['nebel',.5]]:v==='elf'?[['regen',.25],['nebel',.15]]:t.t==='berg'?[['schnee',.35]]:[['regen',.22],['nebel',.08]];
  let a=0;for(const[k,p]of tab){a+=p;if(h<a)return k}return'klar'}
function wxParts(ctx,now,W,H,wx,str){if(FXLOW&&wx!=='nebel')str*=.5;
  if(wx==='regen'){ctx.strokeStyle='rgba(190,205,225,.32)';ctx.lineWidth=1;ctx.beginPath();const n=Math.round(90*str);for(let i=0;i<n;i++){const sx=(i*137.5)%W,sp=.55+((i*37)%10)/20,y=((i*211+now*sp)%(H+40))-20,x=(sx-now*sp*.18)%W;const xx=x<0?x+W:x;ctx.moveTo(xx,y);ctx.lineTo(xx-3,y+11)}ctx.stroke();
    ctx.fillStyle='rgba(20,30,45,.12)';ctx.fillRect(0,0,W,H)}
  if(wx==='schnee'){ctx.fillStyle='rgba(245,248,255,.8)';const n=Math.round(70*str);for(let i=0;i<n;i++){const sp=.03+((i*13)%10)/250,y=((i*197+now*sp)%(H+20))-10,x=((i*131.7+Math.sin(now/1300+i)*18)%W+W)%W;ctx.beginPath();ctx.arc(x,y,1+(i%3)*.5,0,7);ctx.fill()}
    ctx.fillStyle='rgba(220,230,245,.08)';ctx.fillRect(0,0,W,H)}
  if(wx==='asche'){const n=Math.round(50*str);for(let i=0;i<n;i++){const sp=.02+((i*13)%10)/300,y=((i*197+now*sp)%(H+20))-10,x=((i*131.7+Math.sin(now/1100+i)*22)%W+W)%W;ctx.fillStyle=i%5===0?`rgba(255,${120+(i%3)*30},40,.8)`:'rgba(60,55,50,.6)';ctx.fillRect(x,y,1.6,1.6)}
    ctx.fillStyle='rgba(120,40,10,.08)';ctx.fillRect(0,0,W,H)}
  if(wx==='nebel'){for(let i=0;i<6;i++){const x=((i*W/5+now*.01*(i%2?1:-1))%(W+500)+W+500)%(W+500)-250,y=H*(.1+i*.16);rr(ctx,x,y,Math.max(W,H)*.35,H*.12,'rgba(210,220,215,.16)','rgba(210,220,215,0)',0,0)}}}
function todShade(ctx,W,H,T,lights,str){if(T.warm>0){ctx.fillStyle=`rgba(255,140,60,${.13*T.warm})`;ctx.fillRect(0,0,W,H)}
  if(T.night>0){ctx.fillStyle=`rgba(10,18,48,${str*T.night})`;ctx.fillRect(0,0,W,H);ctx.save();ctx.globalCompositeOperation='lighter';for(const[x,y,r]of lights){const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(255,190,100,${.32*T.night})`);g.addColorStop(1,'rgba(255,190,100,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}ctx.restore()}}
/** v58.1: Tageszeit auf der Karte gleitet weich nach. Beim Reisen springt S.hours je Feld um 3-8 Stunden;
    früher flackerte die Karte dadurch bei jedem Schritt zwischen Tag und Nacht. Während der Bewegung bleibt das Licht stehen. */
function worldHour(){const tgt=lichtStunde(),now=performance.now(),dt=Math.min(100,now-(W.hT||now));W.hT=now;
  if(W.hShow==null){W.hShow=tgt;return tgt}if(W.moving)return W.hShow;
  const d=((tgt-W.hShow)%24+36)%24-12;if(Math.abs(d)<.01){W.hShow=tgt;return tgt}
  W.hShow=((W.hShow+Math.sign(d)*Math.min(Math.abs(d),dt*Math.max(.003,Math.abs(d)/800)))%24+24)%24;return W.hShow}
function worldLight(ctx,now,HS,seen,cam,Wd,Hd){
  const T=todOf(worldHour()),wx=wxAt(S.party.c,S.party.r);W.wx=wx;
  ctx.save();
  if(T.night>0||T.warm>0){const L=[];for(const t of S.towns){if(!seen(t.c,t.r))continue;const[x,y]=wcenter(t.c,t.r);if(x<cam.x-80||x>cam.x+Wd+80||y<cam.y-80||y>cam.y+Hd+80)continue;L.push([x-cam.x,y-cam.y,HS*(2+tsz(t)*.4)])}const[px,py]=wcenter(S.party.c,S.party.r);L.push([px-cam.x,py-cam.y,HS*1.6]);todShade(ctx,Wd,Hd,T,L,.5)}
  ctx.restore();
  if(wx!=='klar')wxParts(ctx,now,Wd,Hd,wx,1);
  const lbl=WX_N[wx];ctx.font=`600 11px 'Alegreya Sans', sans-serif`;const tw=ctx.measureText(lbl).width+14;ctx.fillStyle='rgba(243,232,204,.94)';ctx.fillRect(8,8,tw,20);ctx.strokeStyle='#23180e';ctx.lineWidth=1;ctx.strokeRect(8.5,8.5,tw-1,19);ctx.fillStyle='#23180e';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(lbl,15,18.5)}
function battleLight(ctx,now,W,H){if(!B)return;if(B.wx===undefined){try{B.wx=S.party?wxAt(S.party.c,S.party.r):'klar';}catch(e){B.wx='klar'}}if(B.hour===undefined)B.hour=S?lichtStunde():12;
  const T=todOf(B.hour);if(T.night>0||T.warm>0){const L=B.units.filter(u=>!u.dead&&u.side!=='e').slice(0,4).map(u=>{const[x,y]=center(u.c,u.r);return[x,y-HS*.3,HS*1.6]});todShade(ctx,W,H,T,L,B.wx==='schnee'?.5:.32)}
  if(B.wx&&B.wx!=='klar'&&!(B.wx==='nebel'&&biomeOf().amb==='fog'))wxParts(ctx,now,W,H,B.wx,.8)}
