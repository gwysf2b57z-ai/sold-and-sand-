'use strict';
/* Sold und Stahl – Gemalte Söldner in Bewegung (Teil 323, Reihenfolge zählt: nach js/71 und js/322)
   js/71 bestimmt Haltung und Zeiten (rigPose, rigSchlag …). Hier bekommt das Skelett die gemalten Teile aus js/322
   und einen eigenen Löser für deren Körperbau: breitere Schultern, Beine mit Knien, Waffenarm nach vorn. */
if(typeof rigFor==='function'){
/* Alter Ruhepunkt der Waffenhand und Schulter in js/71; Haltungen sind darauf bezogen */
const GF_ALT={S:[40.6,21.6],H:[44,36.3],arm:15.2};
const rigFor__323_vor=rigFor;
/** Skelett für ein gemaltes Tier. */
function gfTierRig(o,a){const k='gftier|'+a;if(RIGS[k])return RIGS[k];const T={};for(const n of GF_TIER){const t=gfTierTeil(a,n);if(t)T[n]={gf:t.c,im:{complete:true,naturalWidth:1},bb:t.bb,ppu:0,c:null}}gfAura(o,T);
  return RIGS[k]={T,J:{},k:1,beast:true,art:a==='echse'?'echse':'wolf',w:lookW(o.weapon),born:performance.now(),P:(x,y)=>[x,y]}}
/** Boss-Glut (js/70) als hinterstes Teil anhängen. */
function gfAura(o,T){const pn=paintSVG.n;paintSVG.n=0;const au=bossAura(o);paintSVG.n=pn;if(au){const m=au.match(/^<defs>([\s\S]*?)<\/defs>([\s\S]*)$/);if(m)T.aura=rigTeil(m[2],m[1],'e',true)}}
/** Schicht 323: gemalte Teile ins Skelett hängen. Noch nicht geladene Köpfe bleiben beim alten Satz. */
function rigFor__323(o){const tier=gfTierArt(o);if(tier)return gfTierRig(o,tier);const A=gfArt(o);if(!A)return rigFor__323_vor.apply(this,arguments);
  const k='gf|'+Object.keys(GF_KEY).map(n=>GF_KEY[n](A)).join('/')+'|'+(o.race||'')+(A.rk===2&&o.side==='e');let R=RIGS[k];if(R&&R.offen<performance.now())R=null;if(R)return R;
  const[mx,my]=gfMass(o.race),sx=mx*.95,sy=my*.95,Q=(x,y)=>[32+(x-33.5)*sx,62+(y-62)*sy],T={};let offen=0;
  for(const n in GF_MAL){const t=gfTeil(n,A);if(A.offen)offen=1;if(t){const[x,y]=Q(t.bb[0],t.bb[1]);T[n]={gf:t.c,im:{complete:true,naturalWidth:1},bb:[x,y,t.bb[2]*sx,t.bb[3]*sy],ppu:0,c:null}}}
  gfAura(o,T);
  // Die Klingenspur (js/71) fragt mit P nach der Waffenspitze im alten Maß
  const H=GF_J.handF,P=/bogen/.test(A.w)?Q:(x,y)=>Q(H[0]+(x-F3H[0])*1.06,H[1]+(y-F3H[1])*1.06);
  return RIGS[k]={T,J:{},gf:A,Q,P,k:sx,beast:false,art:'',w:A.w,born:performance.now(),offen:offen?performance.now()+400:Infinity}}
rigFor=rigFor__323;
const rigBmp__323_vor=rigBmp;
/** Schicht 323: gemaltes Teil in Zielauflösung. */
function rigBmp__323(P,ppu){if(!P.gf)return rigBmp__323_vor.apply(this,arguments);if(P.c&&P.ppu===ppu)return P.c;
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(P.bb[2]*ppu));c.height=Math.max(1,Math.round(P.bb[3]*ppu));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(P.gf,0,0,c.width,c.height);P.c=c;P.ppu=ppu;return c}
rigBmp=rigBmp__323;
/** Zwei Knochen von A über E nach H so drehen, dass H auf T liegt. Liefert Matrix oben, Matrix unten, erreichter Punkt. s = Seite des Gelenks. */
function gfZwei(body,A,E,H,T,s,streck){const l1=Math.hypot(E[0]-A[0],E[1]-A[1]),l2=Math.hypot(H[0]-E[0],H[1]-E[1]);let dx=T[0]-A[0],dy=T[1]-A[1],d=Math.hypot(dx,dy)||.01;
  const dm=clamp(d,Math.abs(l1-l2)+2,(l1+l2)*.999);dx*=dm/d;dy*=dm/d;d=dm;const a0=Math.atan2(dy,dx),b=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),w=a0+b*s,E2=[A[0]+Math.cos(w)*l1,A[1]+Math.sin(w)*l1],T2=[A[0]+dx,A[1]+dy];
  const g=(q,z)=>Math.atan2(z[1]-q[1],z[0]-q[0])*180/Math.PI;return[mMul(body,mPivot(A,A,g(A,E2)-g(A,E))),mMul(body,mPivot(E,E2,g(E2,T2)-g(E,H))),T2]}
const GF_EINS=[1,0,0,1,0,0];
const rigSolve__323_vor=rigSolve;
/** Schicht 323: Haltung -> Matrizen für den gemalten Körper. */
function rigSolve__323(R,p){if(!R.gf)return rigSolve__323_vor.apply(this,arguments);
  const k=R.k,J={},M={aura:GF_EINS};for(const n in GF_J)J[n]=R.Q(...GF_J[n]);
  const body=mPivot(J.hip,[J.hip[0]+p.bx*k,J.hip[1]+p.by*k],p.lean);M.body=M.apr=M.bdg=body;M.ban=mPivot(J.hip,[J.hip[0]+p.bx*.6*k,J.hip[1]+p.by*.4*k],p.lean*.35);
  M.cape=mMul(body,mPivot(J.umh,J.umh,p.cape*.9-p.lean*.55));M.head=M.hd2=mMul(body,mPivot(J.hals,J.hals,p.head-p.lean*.35));
  // Beine: Knie beugt nach vorn, der Stiefel bleibt am Boden flach, in der Luft hängt die Spitze
  for(const[s,x,y]of[['L',p.flx,p.fly],['R',p.frx,p.fry]]){const h=mPt(body,J['hue'+s]),d=[h[0]-J['hue'+s][0],h[1]-J['hue'+s][1]],f=J['kno'+s],Z=gfZwei([1,0,0,1,...d],J['hue'+s],J['kn'+s],f,[f[0]+x*k-d[0],f[1]+y*k-d[1]],-1);M['leg'+s]=Z[0];M['sch'+s]=Z[1];M['fu'+s]=mPivot(f,[Z[2][0]+d[0],Z[2][1]+d[1]],clamp(-y*7,0,38))}
  M.armB=mMul(body,mPivot(J.schB,[J.schB[0]+p.sx*.7*k,J.schB[1]],p.ba));let zug=null;
  if(/bogen/.test(R.w)){const g0=R.Q(21.3,38.3),g1=R.Q(15.2,30),gr=[g0[0]+(g1[0]-g0[0])*p.pg,g0[1]+(g1[1]-g0[1])*p.pg],gh=mPt(M.armB,J.griff);if(!p.pg)gh[1]-=3*k;M.offh=mPivot(gr,gh,p.oa);
    if(p.pg>0){const w=p.z*Math.PI/180,L=(6.5+13*p.pull)*k;zug=mPt(mInv(body),[gh[0]-Math.cos(w)*L,gh[1]-Math.sin(w)*L])}}
  else M.offh=mPivot(J.off,mPt(M.armB,J.off),p.oa);
  // Waffenhand: Ziele aus js/71 auf die längeren Arme übertragen, in Ruhe hält sie die Waffe vor sich
  const q=16.4/GF_ALT.arm*k,rx=p.hx-GF_ALT.H[0],ry=p.hy-GF_ALT.H[1],r=Math.max(0,1-Math.hypot(rx,ry)/10),v=r*r*(3-2*r);
  let T=[J.schF[0]+(p.hx-GF_ALT.S[0])*q,J.schF[1]+(p.hy-GF_ALT.S[1])*q];const ruh=[J.handF[0]+rx*k,J.handF[1]+ry*k];T=[T[0]+(ruh[0]-T[0])*v,T[1]+(ruh[1]-T[1])*v];if(zug)T=[T[0]+(zug[0]-T[0])*p.pg,T[1]+(zug[1]-T[1])*p.pg];
  const Z=gfZwei(body,J.schF,J.ellF,J.handF,T,1);M.armU=Z[0];M.armF=Z[1];M._hand=mPt(body,Z[2]);M.weap=mPivot(J.handF,M._hand,p.wa);return M}
rigSolve=rigSolve__323;
const GF_RUH=['aura','ban','cape','armU','legL','schL','fuL','legR','schR','fuR','armB','body','offh','head','bdg','armF','weap'],
  GF_VORN=['aura','ban','cape','armU','legL','schL','fuL','legR','schR','fuR','body','head','armB','offh','bdg','armF','weap'],   // Schildarm oder Bogen vor dem Körper
  GF_HOCH=['aura','ban','cape','legL','schL','fuL','legR','schR','fuR','armB','weap','armU','body','armF','offh','head','bdg'];      // Waffe über dem Kopf oder geschultert: hinter der Figur
const rigTeileZeichnen__323_vor=rigTeileZeichnen;
/** Schicht 323: eigene Reihenfolge, weil der Waffenarm auf der abgewandten Seite sitzt. */
function rigTeileZeichnen__323(ctx,R,p,M,ppu,ohneWaffe,tot){if(!R.gf)return rigTeileZeichnen__323_vor.apply(this,arguments);
  const ord=p.hy<32&&p.wa<-17&&p.wa>-150?GF_HOCH:p.ba<-30?GF_VORN:GF_RUH;
  for(const n of ord){const T=R.T[n];if(!T||(ohneWaffe&&n==='weap')||(tot&&n==='aura'))continue;const c=rigBmp(T,ppu);if(!c)continue;const m=M[n];ctx.save();ctx.transform(m[0],m[1],m[2],m[3],m[4],m[5]);ctx.drawImage(c,T.bb[0],T.bb[1],T.bb[2],T.bb[3]);ctx.restore();
    if(n==='offh'&&/bogen/.test(R.w))rigSehne(ctx,R,p,M)}}
rigTeileZeichnen=rigTeileZeichnen__323;
/** Jeder Feind behält im Kampf sein eigenes Gesicht: das bisher am wenigsten gezeigte seines Volkes, nie das eines eigenen Söldners. */
function gfFeind(v,o){if(!o||o.pt||o.side!=='e'||!B)return;if(!v.gfPt||v.gfB!==B){const r=gfRasse(o),L0=Object.keys(GF_MASS.kopf).filter(k=>PORTRAITS[k]&&PORTRAITS[k].race===r),Ls=v.sex305?L0.filter(k=>PORTRAITS[k].sex===v.sex305):L0,L=gfFremd(Ls.some(k=>!S.roster.some(m=>m.portrait===k))?Ls:L0,o);if(!L.length)return; // sex305: Gesicht passt zum Rufnamen (js/305)
    const n={};for(const u of B.units)if(u.gfPt&&u.gfB===B)n[u.gfPt]=(n[u.gfPt]||0)+1;const h=gfZahl(v.name+'|'+v.c+'|'+v.r);v.gfPt=L.map((k,i)=>[k,(n[k]||0)*100+(i+h)%L.length]).sort((a,b)=>a[1]-b[1])[0][0];v.gfB=B}
  o.pt=v.gfPt}
const rigDraw__323_vor=rigDraw;rigDraw=function(ctx,v,o){gfFeind(v,o);return rigDraw__323_vor.apply(this,arguments)};
const rigCorpse__323_vor=rigCorpse;rigCorpse=function(ctx,d,o){gfFeind(d,o);return rigCorpse__323_vor.apply(this,arguments)};
}
