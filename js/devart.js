/* 좀비바이러스 연구실 — 20차 극중 장치 그림 (board.js 다음, media.js 앞에 불러온다)
   19차는 네모(SVG rect) 몇 개 + 흩뿌린 점이라 '평평한 도형 위에 잡티'처럼 보였다.
   20차는 작은 '픽셀 화가'가 캔버스에 직접 칠한다 (그림 파일 없음 · 인터넷 필요 없음):
   · 해상도 3배 (장치 1칸 = 3픽셀). 단추·화면 자리는 19차와 같은 칸 좌표를 그대로 쓴다
   · 몸체: 왼쪽 위에서 비추는 빛 + 둥근 모서리 음영 + 얼룩덜룩한 색 띠(바랜 자국) — 색을 5~7단계로 끊어 칠해 픽셀 그림 느낌을 낸다
   · 이끼: 점이 아니라 '덩어리'. 덩어리마다 위는 밝고 아래는 어둡고, 덩어리 사이 골은 짙고, 아래에 그림자가 떨어진다. 몸체 밖으로 비어져 나온다
   · 녹: 가장자리에서 번지는 얼룩 + 아래로 흐른 자국.  덩굴: 잎이 달린 줄기가 화면 위로 늘어진다
   ZV.DEVART.phone()/tape()/mp3() → {w,h,m,base,top,reels,mid}
     w,h: 장치 크기(칸)  m: 바깥 여백(칸, 이끼가 비어져 나오는 자리)  base: 몸체 그림  top: 화면 위를 덮는 이끼·피  reels: 돌아가는 릴  mid: 글자(SVG) */
(function(){
'use strict';
const ZV=window.ZV;
let seed=1;const R=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const sm=t=>t*t*(3-2*t);
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=sm(x-xi),yf=sm(y-yi);const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*xf+(c-a)*yf+(a-b-c+d)*xf*yf;}
const fbm=(x,y,s)=>vn(x,y,s)*.58+vn(x*2.1,y*2.1,s+7)*.28+vn(x*4.3,y*4.3,s+13)*.14;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const ramp=(...a)=>a.map(hex);
const cl=(v,a,b)=>v<a?a:v>b?b:v;

/* 색 띠 (어두움 → 밝음) */
const K=hex('#0b0906');
const BEIGE=ramp('#3b2c1b','#5e4a30','#86704c','#a99468','#c6b488','#dccfa8','#efe6c8');
const TAN=ramp('#3a2a18','#624a2c','#8c7048','#b09668','#cdb88c','#e2d4ae','#f2e9cc');
const BROWN=ramp('#1e150c','#35271a','#4f3c26','#6c5334','#8a6c45','#a8895c','#c2a676');
const DARK=ramp('#070604','#0f0d09','#1a160f','#262017','#342c1f');
const SPK=ramp('#120e08','#1e1810','#2c2418','#3b3122','#4a3f2c');
const METAL=ramp('#2a2620','#4a443a','#6e665a','#948c7c','#b8b0a0','#d8d2c4');
const IVORY=ramp('#6b5a3f','#9a8762','#c2b08a','#ddd0ac','#efe7cc');
const GREEN=ramp('#123a16','#1f5a22','#2f7a32','#4fa84a','#7ccf6a');
const RED=ramp('#4a0f0a','#7a1a10','#a3301f','#c8402c','#e0705a');
const AMBER=ramp('#4a2a0c','#7a4a16','#a86e22','#cc9236','#e6b658','#f2d58c');
const PAPER=ramp('#8a7850','#b8a878','#d8caa0','#efe4c0');
const COPPER=ramp('#3a1a0a','#6a3418','#96522a','#c27a4a','#e8a070');
const MOSS=ramp('#18230b','#26330f','#3c4b17','#55641f','#76822c','#a3a63e','#cdbf55');
const RUST=ramp('#3e1f0e','#5a2e14','#7a4020','#9c5a28','#b8742e');
const BLOOD=ramp('#3a0705','#560d08','#74150c','#8f1d12','#8f1d12');

/* 픽셀 판 */
function Pix(W,H){this.W=W;this.H=H;this.d=new Uint8ClampedArray(W*H*4);}
Pix.prototype={
 set(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.W||y>=this.H)return;const i=(y*this.W+x)*4,d=this.d;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255;},
 solid(x,y){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.W||y>=this.H)return false;return this.d[(y*this.W+x)*4+3]===255;},
 /* 어둡게(k<1)·밝게(k>1). 빈 자리에는 반투명 검정(그림자)을 깐다 */
 shade(x,y,k){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.W||y>=this.H)return;const i=(y*this.W+x)*4,d=this.d;
  if(d[i+3]===255){d[i]*=k;d[i+1]*=k;d[i+2]*=k;}else if(k<1){d[i]=0;d[i+1]=0;d[i+2]=0;d[i+3]=Math.max(d[i+3],Math.round((1-k)*255));}},
 rect(x,y,w,h,c){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);},
 url(){const c=document.createElement('canvas');c.width=this.W;c.height=this.H;c.getContext('2d').putImageData(new ImageData(this.d,this.W,this.H),0,0);return c.toDataURL('image/png');}};

/* 도형(거리 함수: 안쪽이 음수) */
const sdRR=(x0,y0,w,h,r)=>(x,y)=>{const qx=Math.abs(x-x0-w/2)-w/2+r,qy=Math.abs(y-y0-h/2)-h/2+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r;};
const sdC=(cx,cy,r)=>(x,y)=>Math.hypot(x-cx,y-cy)-r;
/* 도형 하나를 칠한다. o: ramp 색 띠 · base 기본 밝기(0~1) · amp/sc 얼룩 세기/크기 · bevel/bev 모서리 음영 폭/세기(음수면 움푹) · edge 테두리 색(null이면 없음) · gy 위아래 밝기 차 */
function solid(P,box,sd,o){const rp=o.ramp,n=rp.length,x0=Math.floor(box[0]),y0=Math.floor(box[1]),x1=Math.ceil(box[2]),y1=Math.ceil(box[3]);
 const base=o.base==null?.5:o.base,amp=o.amp==null?.25:o.amp,sc=o.sc||12,sdn=o.seed||1,bw=o.bevel||0,bev=o.bev==null?.4:o.bev,edge=o.edge===undefined?K:o.edge,dith=o.dith==null?.5:o.dith;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const d=sd(x+.5,y+.5);if(d>0)continue;
  if(edge&&d>-1.05){P.set(x,y,edge);continue;}
  let t=base+(fbm(x/sc,y/sc,sdn)-.5)*amp*2;
  if(bw){const k=1+(d+1)/bw;if(k>0){const nx=sd(x+1.5,y+.5)-sd(x-.5,y+.5),ny=sd(x+.5,y+1.5)-sd(x+.5,y-.5),l=Math.hypot(nx,ny)||1;t+=k*bev*(-(nx*.55+ny*.83)/l);}}
  if(o.gy)t+=((y-y0)/(y1-y0)-.5)*o.gy;
  P.set(x,y,rp[cl(Math.floor(t*n+(BAY[(x&3)+(y&3)*4]/16-.5)*dith),0,n-1)]);}}

/* 이끼 덩어리: 둥근 혹 여러 개가 뭉친 모양 */
function moss(P,cx,cy,rad,o){o=o||{};const sx=o.sx||1,sy=o.sy||1,n=o.n||Math.max(4,Math.round(rad/2.1)),L=[];
 for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*rad*.72;L.push([cx+Math.cos(a)*d*sx,cy+Math.sin(a)*d*sy,rad*(.3+R()*.28)]);}
 const x0=Math.floor(cx-rad*1.7*sx),y0=Math.floor(cy-rad*1.7*sy),W=Math.ceil(rad*3.4*sx)+2,H=Math.ceil(rad*3.4*sy)+2,M=new Float32Array(W*H),I=new Uint8Array(W*H),G=new Uint8Array(W*H),sd0=(seed&1023)+3;
 const at=(x,y)=>(x<0||y<0||x>=W||y>=H)?0:M[y*W+x];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let b1=-9,b2=-9,bi=0;for(let j=0;j<n;j++){const l=L[j],f=1-Math.hypot(x+x0-l[0],y+y0-l[1])/l[2];if(f>b1){b2=b1;b1=f;bi=j;}else if(f>b2)b2=f;}
  const v=b1+(hash(x+x0,y+y0,sd0)-.5)*.34;if(v>0){M[y*W+x]=v;I[y*W+x]=bi;G[y*W+x]=(b1-b2<.1&&b2>.05)?1:0;}}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(M[y*W+x]>0)continue;if(at(x-2,y-3)>0)P.shade(x+x0,y+y0,.5);else if(at(x-1,y-1)>0)P.shade(x+x0,y+y0,.62);}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!(M[y*W+x]>0))continue;const l=L[I[y*W+x]],lx=(x+x0-l[0])/l[2],ly=(y+y0-l[1])/l[2];
  let t=.5-(lx*.42+ly*.62)*.6+(hash(x+x0,y+y0,sd0+9)-.5)*.3;
  if(!at(x+1,y)||!at(x,y+1))t-=.32;else if(!at(x-1,y)||!at(x,y-1))t+=.1;
  if(G[y*W+x])t-=.24;
  P.set(x+x0,y+y0,MOSS[cl(Math.floor(t*7),0,6)]);}
 const ns=o.sat==null?Math.round(n*1.6):o.sat;
 for(let i=0;i<ns;i++){const a=R()*6.283,d=rad*(1.02+R()*.55),x=Math.round(cx+Math.cos(a)*d*sx),y=Math.round(cy+Math.sin(a)*d*sy);
  P.shade(x+1,y+2,.6);P.set(x,y,MOSS[4+Math.floor(R()*2)]);if(R()<.6)P.set(x+1,y,MOSS[3]);if(R()<.5)P.set(x,y+1,MOSS[2]);}}
/* 덩굴: 잎이 달린 줄기가 아래로 늘어진다 */
function vine(P,x,y,len,o){o=o||{};let px=Math.round(x);y=Math.round(y);
 for(let i=0;i<len;i++){const yy=y+i;P.shade(px+2,yy+2,.58);P.set(px,yy,MOSS[i%4===1?3:2]);if(o.w2){P.set(px+1,yy,MOSS[1]);}
  if(R()<(o.leaf||.2)){const s=R()<.5?-1:1,bx=px+(s>0&&o.w2?1:0);P.shade(bx+s*2+1,yy+2,.6);P.set(bx+s,yy,MOSS[4]);P.set(bx+s*2,yy,MOSS[5]);P.set(bx+s*2,yy-1,MOSS[6]);P.set(bx+s,yy+1,MOSS[2]);P.set(bx+s*2,yy+1,MOSS[3]);}
  if(R()<.3)px+=R()<.5?-1:1;}
 P.set(px,y+len,MOSS[4]);P.set(px-1,y+len+1,MOSS[5]);P.set(px+1,y+len+1,MOSS[3]);}
/* 녹·피 얼룩: 가운데가 짙고 가장자리는 번진 자국. any 가 없으면 이미 칠해진 몸체 위에만 */
function stain(P,cx,cy,rad,o){o=o||{};const C=o.c||RUST,sy=o.sy||1,sd0=o.seed||((seed&1023)+17);R();
 for(let y=Math.floor(cy-rad*sy*1.6);y<cy+rad*sy*1.6;y++)for(let x=Math.floor(cx-rad*1.6);x<cx+rad*1.6;x++){if(!o.any&&!P.solid(x,y))continue;
  const d=Math.hypot((x-cx)/rad,(y-cy)/(rad*sy)),f=1-d+(fbm(x/6,y/6,sd0)-.5)*1.5+(hash(x,y,sd0)-.5)*.14;
  if(f<.16)continue;if(f<.36){if(!o.any)P.shade(x,y,.82);continue;}if(f<.5&&!o.any){P.shade(x,y,.64);continue;}
  P.set(x,y,C[f<.62?0:f<.76?1:f<.9?2:f<1.04?3:4]);}
 for(let i=0;i<(o.drip||0);i++){let x=Math.round(cx+(R()-.5)*rad*1.2),y=Math.round(cy+rad*sy*.3);const len=4+Math.floor(R()*rad*(o.dl||1));
  for(let j=0;j<len;j++){if(!o.any&&!P.solid(x,y+j))break;P.set(x,y+j,C[j<len*.6?1:0]);if(j>len-3&&o.any)P.set(x+1,y+j,C[2]);}}}
function scratch(P,x,y,len,dx,k){for(let i=0;i<len;i++){const xx=Math.round(x+i*dx),yy=Math.round(y+i);if(P.solid(xx,yy)){P.shade(xx,yy,k);if(P.solid(xx+1,yy))P.shade(xx+1,yy,k>1?.9:1.12);}}}

/* 3×5 글자 */
const F3={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111','*':'000101010101000','#':'101111101111101',
 R:'110101110101101',E:'111100110100111',C:'011100100100011',P:'110101110100100',L:'100100100100111',A:'010101111101101',Y:'101101010010010',W:'101101101111101',F:'111100110100100',S:'011100010001110',T:'111010010010010',O:'010101101101010','.':'000000000000010'};
function text(P,cx,y,str,c,sc){sc=sc||1;const w=str.length*4*sc-sc;let x=Math.round(cx-w/2);for(const ch of str){const g=F3[ch];if(g)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(g[j*3+i]==='1')P.rect(x+i*sc,y+j*sc,sc,sc,c);x+=4*sc;}}
function tri(P,cx,cy,hh,dir,c){const bx=cx-dir*Math.floor(hh/2);for(let dy=-hh;dy<=hh;dy++){const len=hh+1-Math.abs(dy);for(let i=0;i<len;i++)P.set(bx+dir*i,cy+dy,c);}}

/* 장치 한 대를 그릴 판: 단위는 '칸'(19차 좌표) */
function Dev(w,h,m,k){const W=(w+2*m)*k,H=(h+2*m)*k,B=new Pix(W,H),T=new Pix(W,H),u=v=>(v+m)*k;
 return{w,h,m,k,B,T,u,
  rr(P,x,y,ww,hh,r,o){solid(P,[u(x),u(y),u(x+ww),u(y+hh)],sdRR(u(x),u(y),ww*k,hh*k,r*k),o);},
  circ(P,cx,cy,r,o){solid(P,[u(cx-r),u(cy-r),u(cx+r),u(cy+r)],sdC(u(cx),u(cy),r*k),o);},
  fr(P,x,y,ww,hh,c){P.rect(u(x),u(y),ww*k,hh*k,c);},
  moss(P,x,y,r,o){moss(P,u(x),u(y),r*k,o);},vine(P,x,y,len,o){vine(P,u(x),u(y),Math.round(len*k),o);},
  stain(P,x,y,r,o){stain(P,u(x),u(y),r*k,o);},
  out(extra){return Object.assign({w,h,m,base:B.url(),top:T.url()},extra||{});}};}

/* ───────── 휴대폰 (44×92): 밀어 올리는 옛 휴대폰. 위판(화면·통화 키)이 아래판(숫자판) 위에 얹혀 있다 ───────── */
function phone(){seed=12;const D=Dev(44,92,9,3),{B,T,u}=D;
 D.rr(B,1,54,42,37,5,{ramp:BEIGE,base:.5,amp:.3,sc:20,seed:3,bevel:5,bev:.45});
 D.stain(B,38,73,6,{seed:31,drip:2});D.stain(B,9,87,5,{seed:32});D.stain(B,4,63,3.5,{seed:33});
 for(let y=u(58)-2;y<u(59)+6;y++)for(let x=u(1);x<u(43);x++)B.shade(x,y,y<u(59)+3?.5:.74);   /* 위판이 드리우는 그림자 */
 D.rr(B,2,1,40,58,5,{ramp:BEIGE,base:.62,amp:.3,sc:22,seed:8,bevel:5,bev:.45,gy:-.1});
 D.stain(B,8,31,5,{seed:34,sy:1.6,drip:2});D.stain(B,35,53,4,{seed:35});D.stain(B,12,3,3,{seed:36});
 scratch(B,u(8),u(47),10,1.4,1.25);scratch(B,u(30),u(46.5),7,-1.2,.75);scratch(B,u(12),u(5),6,2,.78);
 D.rr(B,16,4,12,2.4,1.1,{ramp:DARK,base:.35,amp:.2,sc:5,bevel:2,bev:-.6});
 for(let i=0;i<7;i++)B.set(u(18)+i*4,u(5.2),DARK[4]);
 D.circ(B,34.5,5.2,1.5,{ramp:ramp('#0c1a26','#1c3a52','#3a6a8a','#7ab0cc'),base:.5,amp:.1,bevel:2,bev:.7});
 D.rr(B,4,8,36,37,2.5,{ramp:DARK,base:.55,amp:.3,sc:9,seed:5,bevel:3,bev:.5});
 D.rr(B,6,10,32,33,.8,{ramp:ramp('#060b07','#0a120c','#0e1a11','#13241a'),base:.45,amp:.4,sc:16,seed:2,edge:null});
 for(let y=u(10);y<u(43);y++)for(let x=u(6);x<u(38);x++){const s=(x-u(6))+(y-u(10))*.55;if((s>30&&s<38)||(s>44&&s<47))B.shade(x,y,1.45);}   /* 유리에 비친 빛 */
 D.rr(B,6,50,9,6,2,{ramp:GREEN,base:.55,amp:.2,sc:6,bevel:2.5,bev:.6});D.rr(B,29,50,9,6,2,{ramp:RED,base:.55,amp:.2,sc:6,bevel:2.5,bev:.6});
 const hs=(cx,cy,c,flip)=>{for(let i=-5;i<=5;i++){const a=Math.abs(i),yy=flip?(a>3?1:a>1?0:-1):(a>3?-1:a>1?0:1);B.set(cx+i,cy+yy,c);B.set(cx+i,cy+yy+1,c);}B.rect(cx-5,cy+(flip?1:-1)+(flip?1:0),2,2,c);B.rect(cx+4,cy+(flip?1:-1)+(flip?1:0),2,2,c);};
 hs(u(10.5),u(52.8),GREEN[4],false);hs(u(33.5),u(52.8),RED[4],true);
 D.rr(B,17,49,10,8,2.6,{ramp:METAL,base:.55,amp:.25,sc:7,seed:4,bevel:3,bev:.55});D.rr(B,19.6,51.2,4.8,3.6,1.3,{ramp:METAL,base:.35,amp:.2,sc:5,bevel:2,bev:-.5});
 const L=['1','2','3','4','5','6','7','8','9','*','0','#'];
 for(let i=0;i<12;i++){const x=6+(i%3)*11,y=62+Math.floor(i/3)*7;B.rect(u(x)+1,u(y)+2,30,16,[40,29,17]);
  D.rr(B,x,y,10,5.4,1.4,{ramp:IVORY,base:.64,amp:.24,sc:7,seed:40+i,bevel:2,bev:.55});text(B,u(x)+15,u(y)+3,L[i],[58,44,26],2);}
 D.fr(B,20.5,89.6,3,.34,K);
 D.stain(B,25,66.5,2.6,{seed:37,c:BLOOD});D.stain(B,13,72,3,{seed:38});D.stain(B,31,85,3.4,{seed:39});
 D.moss(B,3,66,4.5);D.moss(B,42,82,4.2);D.moss(B,6,90,3);D.vine(B,42,84,5,{leaf:.3});
 /* 화면 위로 번진 균사 (오른쪽 위에서 흘러내린다) */
 D.stain(T,36,18,5,{seed:51,any:1,c:ramp('#0e1608','#16210b','#1d2b0d','#26330f','#26330f')});
 D.vine(T,33,17,15,{w2:1,leaf:.24});D.vine(T,38.4,28,19,{leaf:.26});D.vine(T,29,11,10,{leaf:.3});D.vine(T,41,40,12,{w2:1,leaf:.2});D.vine(T,25.5,7,6,{leaf:.3});
 D.moss(T,37,11,9,{n:11});D.moss(T,42.5,26,6.5,{sy:1.25});D.moss(T,28,4.5,5,{sx:1.3});D.moss(T,43,42,4.6);D.moss(T,31,20,3.4,{sat:3});D.moss(T,45,6,4);D.moss(T,18,1.5,3,{sx:1.4,sat:3});
 /* 화면 모서리의 금 */
 let cx=u(7),cy=u(42.5);for(let i=0;i<16;i++){T.set(cx,cy,[190,215,190]);T.set(cx+1,cy,[20,30,22]);cx+=1;cy-=(i%3===0?2:1);if(i===7){let bx=cx,by=cy;for(let j=0;j<7;j++){T.set(bx,by,[150,175,150]);bx+=2;by-=(j%2);}}}
 return D.out();}

/* ───────── 카세트 녹음기 (60×100): 위 스피커 망 · 가운데 테이프 창 · 아래 단추 다섯 개 ───────── */
function reelImg(){const d=27,P=new Pix(d,d),c=13.5;
 for(let y=0;y<d;y++)for(let x=0;x<d;x++){const dx=x+.5-c,dy=y+.5-c,r=Math.hypot(dx,dy);if(r>12.6)continue;let a=Math.atan2(dy,dx)*180/Math.PI;a=((a%120)+120)%120;
  if(r>11.6){P.set(x,y,[60,36,12]);continue;}
  if(r<2.6){P.set(x,y,[20,12,6]);continue;}
  if(r<4.4&&a>50&&a<70){P.set(x,y,[20,12,6]);continue;}
  if(r>5.6&&r<10.2&&a<44){P.set(x,y,[34,20,9]);continue;}
  const t=.62-(dx*.5+dy*.75)/26;P.set(x,y,t>.72?[246,232,190]:t>.5?[226,202,146]:[190,160,104]);}
 return P.url();}
function tape(){seed=5;const D=Dev(60,100,8,3),{B,T,u}=D;
 D.rr(B,0,0,60,100,4,{ramp:BROWN,base:.56,amp:.3,sc:24,seed:21,bevel:5,bev:.45,gy:-.12});
 D.stain(B,52,2,5,{seed:61});D.stain(B,2,52,4.5,{seed:62,sy:1.8,drip:2});D.stain(B,56,86,5,{seed:63});D.stain(B,30,98,6,{seed:64,sy:.5});
 scratch(B,u(40),u(1.5),12,2.2,1.3);scratch(B,u(2),u(70),14,.3,.72);
 /* 스피커: 구멍 뚫린 철판 */
 D.rr(B,5,5,50,40,2.5,{ramp:SPK,base:.56,amp:.38,sc:18,seed:4,bevel:3,bev:-.5});
 for(let py=u(7.4);py<u(43);py+=5)for(let px=u(7.4);px<u(53);px+=5){if(hash(px,py,9)<.05){B.rect(px,py,3,3,RUST[1+((px+py)&1)]);continue;}
  B.rect(px,py,3,3,[5,4,3]);B.shade(px+3,py+1,1.4);B.shade(px+3,py+2,1.5);B.shade(px+1,py+3,1.4);B.shade(px+2,py+3,1.5);B.shade(px+3,py+3,1.6);}
 D.stain(B,49,19,6.5,{seed:65,drip:3,dl:1.4});D.stain(B,11,40,5,{seed:66});
 /* 카운터 줄 */
 D.rr(B,5,46.5,50,8.5,1.5,{ramp:DARK,base:.6,amp:.3,sc:8,seed:6,bevel:2,bev:-.5});D.fr(B,7,48,18,5,[20,11,3]);
 for(const sx of [33,40.5]){D.circ(B,sx,50.7,1.7,{ramp:METAL,base:.5,amp:.2,sc:4,bevel:2,bev:.6});for(let i=-3;i<=3;i++)B.set(u(sx)+i,u(50.7)+(sx>35?i*.5:-i*.5),METAL[0]);}
 D.circ(B,49.5,50.7,1.7,{ramp:ramp('#5a0f08','#a3200f','#e8402a','#ff8a66'),base:.6,amp:.1,bevel:2,bev:.7});
 /* 테이프 문 + 카세트 */
 D.rr(B,5,56.5,50,27.5,2,{ramp:DARK,base:.5,amp:.3,sc:9,seed:7,bevel:3,bev:-.5});
 D.rr(B,8.5,59,43,22.4,1.5,{ramp:AMBER,base:.5,amp:.3,sc:12,seed:9,bevel:2.5,bev:.5});
 D.rr(B,12,60.3,36,5.6,.8,{ramp:PAPER,base:.72,amp:.3,sc:8,seed:10,edge:hex('#5a3a14')});
 D.rr(B,14.5,67.2,31,11.8,2.6,{ramp:ramp('#120a04','#1e1208','#2c1a0c','#3a240f'),base:.45,amp:.4,sc:8,seed:11,bevel:2,bev:-.5});
 D.circ(B,23,73.1,5.3,{ramp:ramp('#0c0704','#1a0f08','#26170c','#33200f'),base:.5,amp:.5,sc:3,edge:null});D.circ(B,37,73.1,3.9,{ramp:ramp('#0c0704','#1a0f08','#26170c'),base:.5,amp:.5,sc:3,edge:null});
 for(const hx of [13.2,46.8])D.circ(B,hx,78.6,1.1,{ramp:DARK,base:.3,amp:.1,bevel:1,bev:-.5});
 /* 단추 */
 D.fr(B,5,85,50,.67,[14,10,6]);
 const N=['REC','PLAY','REW','F.F','STOP'];
 N.forEach((nm,i)=>{const x=6+i*10,cx=u(x+4.5),cy=u(93.4);text(B,cx,u(86.4),nm,i?[236,222,176]:[255,120,90]);
  B.rect(u(x)+1,u(90)+2,27,21,[12,9,5]);D.rr(B,x,90,9,6.6,1.2,{ramp:i?METAL:RED,base:i?.62:.55,amp:.22,sc:6,seed:70+i,bevel:2.5,bev:.6});
  const ink=i?[30,24,16]:[70,10,6];
  if(i===0){for(let yy=-3;yy<=3;yy++)for(let xx=-3;xx<=3;xx++)if(Math.hypot(xx,yy)<3.4)B.set(cx+xx,cy+yy,ink);}
  if(i===1)tri(B,cx,cy,4,1,ink);
  if(i===2){tri(B,cx-3,cy,3,-1,ink);tri(B,cx+2,cy,3,-1,ink);}
  if(i===3){tri(B,cx-2,cy,3,1,ink);tri(B,cx+3,cy,3,1,ink);}
  if(i===4)B.rect(cx-3,cy-3,7,7,ink);});
 D.stain(B,8,96,3,{seed:67});D.stain(B,51,80,4,{seed:68});
 D.moss(B,1.5,97,4.6);D.moss(B,8,101,3.4,{sx:1.5,sat:4});D.moss(B,59,43,3.6);
 /* 위 겹: 피 자국(테이프 문에서 단추까지) + 이끼 */
 D.stain(T,44.5,64,5.2,{seed:81,any:1,c:BLOOD,drip:4,dl:3.2});D.stain(T,16.5,93,2.6,{seed:82,any:1,c:BLOOD});D.stain(T,39,61,2.2,{seed:83,any:1,c:BLOOD});
 D.moss(T,2.5,7,6.5,{n:9});D.moss(T,-1,16,3.6);D.vine(T,3,12,13,{w2:1,leaf:.26});D.vine(T,7.5,10,7,{leaf:.3});
 D.moss(T,58.5,29,5.6,{sy:1.3});D.vine(T,57.5,33,14,{leaf:.26});D.moss(T,60,97.5,3.6);D.moss(T,24,-.5,3.2,{sx:1.6,sat:3});
 return D.out({reels:[{x:23,y:73.1,d:9,src:reelImg()},{x:37,y:73.1,d:9,src:reelImg()}],
  mid:'<text x="30" y="64.9" font-size="3.6" text-anchor="middle" fill="#4a2c0c">12번 병상</text>'});}

/* ───────── MP3 플레이어 (124×44): 알약 모양 몸체 + 파란 LCD + 둥근 재생 단추, 오른쪽에 빠진 뚜껑 ───────── */
function mp3(){seed=33;const D=Dev(124,44,8,3),{B,T,u}=D,k=3;
 const ring=sdRR(u(-3),u(16.5),9*k,11*k,4*k);solid(B,[u(-3),u(16),u(7),u(28)],(x,y)=>Math.abs(ring(x,y)+2.4)-2.4,{ramp:METAL,base:.45,amp:.25,sc:5,edge:K});
 const pill=sdRR(u(2),u(1),140*k,42*k,21*k);
 solid(B,[u(2),u(1),u(98),u(43)],(x,y)=>Math.max(pill(x,y),x-u(98)),{ramp:TAN,base:.6,amp:.32,sc:26,seed:6,bevel:6,bev:.5,gy:-.16});
 D.stain(B,61,41,5,{seed:91,sy:.6});D.stain(B,22,39,5,{seed:92,sy:.6});D.stain(B,80,3,4,{seed:93,sy:.6,drip:2});D.stain(B,6,12,3.4,{seed:94});
 scratch(B,u(30),u(37),16,3,.76);scratch(B,u(64),u(3.4),8,3.4,1.25);
 /* 둥근 재생 단추 */
 D.circ(B,18,22,10.6,{ramp:METAL,base:.36,amp:.22,sc:8,seed:2,bevel:3,bev:.5});D.circ(B,18,22,8.3,{ramp:METAL,base:.62,amp:.25,sc:7,seed:3,bevel:3,bev:.55});
 D.circ(B,18,22,5.5,{ramp:COPPER,base:.62,amp:.3,sc:5,seed:4,bevel:2.5,bev:.55});tri(B,u(18)+1,u(22),5,1,[58,26,10]);
 /* LCD */
 D.rr(B,34,8,56,28,2,{ramp:DARK,base:.55,amp:.3,sc:9,seed:5,bevel:3,bev:.5});
 D.rr(B,36,10,52,24,.6,{ramp:ramp('#05061a','#0a0c26','#101436','#161b46'),base:.45,amp:.4,sc:16,seed:8,edge:null});
 for(let y=u(10);y<u(34);y++)for(let x=u(36);x<u(88);x++){const s=(x-u(36))+(y-u(10))*.6;if((s>52&&s<62)||(s>70&&s<73))B.shade(x,y,1.5);}
 /* ◀ ▶ 단추 */
 D.rr(B,90.6,10.5,7,10,1.5,{ramp:METAL,base:.6,amp:.22,sc:6,seed:11,bevel:2.5,bev:.55});tri(B,u(94.1)+1,u(15.5),3,-1,[30,24,16]);
 D.rr(B,90.6,23.5,7,10,1.5,{ramp:METAL,base:.6,amp:.22,sc:6,seed:12,bevel:2.5,bev:.55});tri(B,u(94.1)-1,u(28.5),3,1,[30,24,16]);
 /* 꽂는 쇠붙이 + 빠진 뚜껑 */
 D.rr(B,97.4,15,9,14,.5,{ramp:METAL,base:.66,amp:.22,sc:7,seed:13,bevel:2,bev:.5});D.fr(B,100.4,18,4,3,[18,14,9]);D.fr(B,100.4,23,4,3,[18,14,9]);
 const cap=sdRR(u(60),u(1),63*k,42*k,21*k);
 solid(B,[u(108),u(1),u(123),u(43)],(x,y)=>Math.max(cap(x,y),u(108)-x),{ramp:TAN,base:.5,amp:.34,sc:18,seed:15,bevel:6,bev:.5,gy:-.16});
 for(let y=u(4);y<u(40);y++)B.shade(u(108)+3,y,.6);
 D.stain(B,117,31,5.5,{seed:95,drip:2});D.stain(B,113,11,3,{seed:96,c:BLOOD});D.stain(B,95,38,3,{seed:97});
 D.moss(B,10,40,4.4,{sx:1.3});D.moss(B,121,39,3.8);D.moss(B,2,30,3);
 /* 위 겹: 위쪽 가장자리에서 LCD 위로 내려오는 균사 */
 D.vine(T,45,7,9,{w2:1,leaf:.3});D.vine(T,58,7,6,{leaf:.3});D.vine(T,70.5,6,8,{leaf:.3});D.vine(T,100,11,9,{leaf:.3});D.vine(T,38,6,5,{leaf:.3});
 D.moss(T,41,3.5,5.2,{sx:1.3});D.moss(T,53.5,2.4,6.2,{sx:1.35});D.moss(T,67,3.6,5,{sx:1.3});D.moss(T,80,2.6,3.8,{sx:1.4});D.moss(T,28,5,4);D.moss(T,98,8,4.2);D.moss(T,114,1.5,3.6,{sx:1.4});
 return D.out();}

const cache={};
ZV.DEVART={phone:()=>cache.phone||(cache.phone=phone()),tape:()=>cache.tape||(cache.tape=tape()),mp3:()=>cache.mp3||(cache.mp3=mp3())};
})();
