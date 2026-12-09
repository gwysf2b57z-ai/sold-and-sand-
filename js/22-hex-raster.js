'use strict';
/* Sold und Stahl – Hex-Raster (Teil 22, Reihenfolge zählt) */
/* ================= Hex-Raster ================= */
let COLS=10,ROWS=7;const PAD=6,SQ3=Math.sqrt(3);
let HS=32;
const MOVE={gras:2,wald:3,huegel:3,sumpf:4};
const key=(c,r)=>c+','+r;
const unkey=k=>k.split(',').map(Number);
function nbs(c,r,W,H){const d=(r&1)?[[1,0],[1,-1],[0,-1],[-1,0],[0,1],[1,1]]:[[1,0],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]];return d.map(([dc,dr])=>[c+dc,r+dr]).filter(([x,y])=>x>=0&&y>=0&&x<W&&y<H)}
const neighbors=(c,r)=>nbs(c,r,COLS,ROWS);
function cube(c,r){const x=c-(r-(r&1))/2,z=r;return[x,-x-z,z]}
function hdist(a,b,c2,d2){const A=cube(a,b),B=cube(c2,d2);return Math.max(Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]),Math.abs(A[2]-B[2]))}
const udist=(a,b)=>hdist(a.c,a.r,b.c,b.r);
const LIFT=()=>HS*.3;
function centerBase(c,r){const w=SQ3*HS;return[PAD+w*(c+.5)+((r&1)?w/2:0),PAD+HS+HS*.95+r*HS*1.5]}
function center(c,r){const p=centerBase(c,r);const t=B&&B.tiles&&B.tiles[r]&&B.tiles[r][c];if(t&&t.h)p[1]-=t.h*LIFT();return p}
const hgt=(c,r)=>{const t=tileAt(c,r);return t&&t.h||0};
