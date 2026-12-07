/* 좀비바이러스 연구실 — 16차 문제 상황 그림 (코드로 그린 SVG)
   · ZV.FIG[문항 id] = (P, B) => SVG 안쪽 내용. 교사가 바꾼 값(P)과 난이도(B.lv)를 그대로 반영
   · 문제 창의 "1 문제" 아래에 ZV.figHTML(id, P, B) 로 들어간다 */
(function(){
'use strict';
const ZV=window.ZV,{nCr,TBL}=ZV;
const INK='#2a3a2e',RED='#d23f3f',BLU='#3f78d2',YEL='#e2b230',GRN='#2f7d3a',SOFT='#cfd9cd',PAPER='#f6f2e4';
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||11}" text-anchor="${o.a||'middle'}" fill="${o.c||INK}" font-weight="${o.w||600}">${s}</text>`;
const R=(x,y,w,h,f,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx==null?3:o.rx}" fill="${f}" stroke="${o.s||INK}" stroke-width="${o.sw||1}"/>`;
const Ci=(x,y,r,f,o={})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${o.s||INK}" stroke-width="${o.sw||1}"/>`;
const ball=(x,y,r,c)=>Ci(x,y,r,c,{s:'rgba(0,0,0,.35)'})+`<circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.3}" fill="rgba(255,255,255,.55)"/>`;
const row=(n,x0,x1)=>Array.from({length:n},(_,i)=>n===1?(x0+x1)/2:x0+(x1-x0)*i/(n-1));
/* 주사위 한 개 (윗면만) */
const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const die=(x,y,s,v,f)=>R(x,y,s,s,f||'#fff',{rx:s*.18})+(v?PIP[v].map(i=>Ci(x+s*(.25+.25*(i%3)),y+s*(.25+.25*Math.floor(i/3)),s*.08,INK,{sw:0})).join(''):T(x+s/2,y+s*.62,'?',{fs:s*.5,c:'#8a9a8c'}));
/* 정규분포 곡선: 화면 x(px) ↔ z, 칠할 구간 [z0,z1] 들 */
function normal(W,H,shade,lab){const x0=20,x1=W-20,base=H-28,top=16,zx=z=>x0+(z+3.2)/6.4*(x1-x0),y=z=>base-(base-top)*Math.exp(-z*z/2);
 const path=(a,b)=>{let d=`M${zx(a)},${base}`;for(let z=a;z<=b+1e-9;z+=0.1)d+=` L${zx(z).toFixed(1)},${y(z).toFixed(1)}`;return d+` L${zx(b)},${base}Z`;};
 let s=shade.map(([a,b])=>`<path d="${path(Math.max(-3.2,a),Math.min(3.2,b))}" fill="${GRN}" opacity=".45"/>`).join('');
 let c=`M${zx(-3.2)},${y(-3.2)}`;for(let z=-3.2;z<=3.2;z+=0.1)c+=` L${zx(z).toFixed(1)},${y(z).toFixed(1)}`;
 return s+`<path d="${c}" fill="none" stroke="${INK}" stroke-width="1.6"/><line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" stroke="${INK}"/>`+
  (lab||[]).map(([z,t,col])=>`<line x1="${zx(z)}" y1="${base}" x2="${zx(z)}" y2="${base+4}" stroke="${INK}"/>`+T(zx(z),base+15,t,{fs:10,c:col||INK})).join('');}
/* 막대그래프 */
function bars(W,H,vals,labs,hi){const n=vals.length,mx=Math.max(...vals),x0=24,x1=W-12,base=H-22,bw=Math.min(28,(x1-x0)/n*.7);
 return`<line x1="${x0-6}" y1="${base}" x2="${x1}" y2="${base}" stroke="${INK}"/>`+vals.map((v,i)=>{const x=x0+(x1-x0)*(i+.5)/n,h=(base-14)*v/mx;
  return R(x-bw/2,base-h,bw,h,hi&&hi(i)?GRN:SOFT,{rx:1})+T(x,base+13,labs[i],{fs:10});}).join('');}
const person=(x,y,c)=>Ci(x,y-7,3.2,c,{sw:0})+`<path d="M${x-4.5},${y+3} Q${x},${y-6} ${x+4.5},${y+3}Z" fill="${c}"/>`;

const F={
c1a:({a,b,c},B)=>{const one=B.lv===1,door=(x,y)=>R(x,y,9,14,'#b98a52',{rx:1});
 let s=R(6,48,44,40,PAPER)+T(28,72,'입구',{fs:11})+R(250,48,44,40,PAPER)+T(272,66,'보안실',{fs:10})+T(272,80,'🔒',{fs:10});
 s+=`<path d="M50,58 C90,18 210,18 250,58" fill="none" stroke="${INK}" stroke-dasharray="4 3"/><path d="M50,80 C90,122 210,122 250,80" fill="none" stroke="${INK}" stroke-dasharray="4 3"/>`;
 const ea=one?row(a,110,190):row(a,82,138),eb=row(b,170,226);
 ea.forEach(x=>{s+=door(x-4,24);});if(!one)eb.forEach(x=>{s+=door(x-4,24);});
 row(c,100,200).forEach(x=>{s+=door(x-4,100);});
 s+=T(150,16,one?`동쪽 복도: 문 ${a}개`:`동쪽 복도: 문 ${a}개 → 문 ${b}개`,{fs:10,c:BLU})+T(150,132,`서쪽 복도: 문 ${c}개`,{fs:10,c:RED});
 if(B.lv===3)s+=T(150,76,'갔다가 → 다른 복도로 돌아오기 ↺',{fs:10,c:GRN});return[300,138,s];},
c1b:({n,r},B)=>{const rr=B.lv===1?2:r;let s=row(n,30,270).map((x,i)=>R(x-11,10,22,30,'#fff')+T(x,30,i+1,{fs:13})).join('');
 s+=row(rr,150-rr*20,150+rr*20).map((x,i)=>R(x-14,62,28,36,'#eef3ec',{rx:4})+T(x,86,'?',{fs:16,c:'#8a9a8c'})+T(x,112,`${i+1}번째`,{fs:9})).join('');
 if(B.lv===3)s+=T(150+rr*20+8,84,'← 끝은 짝수',{fs:10,a:'start',c:RED});return[300,122,s];},
c1c:({n},B)=>{const xs=row(n,26,274);let s=xs.map((x,i)=>`<path d="M${x-6},20 h12 v10 l8,26 a4,4 0 0 1 -4,6 h-20 a4,4 0 0 1 -4,-6 l8,-26z" fill="${['#f4b5ae','#b6d0f2','#c9e7b9','#f1dfa1','#d9c3f0','#f2c9e0','#bfe6e2','#e9d2b8','#cfd4da'][i%9]}" stroke="${INK}"/>`+T(x,76,'ABCDEFGHI'[i],{fs:12})).join('');
 if(B.lv!==1)s+=T((xs[0]+xs[1])/2,14,'⚡ 함께 넣으면 폭발',{fs:10,c:RED});if(B.lv===3)s+=T(xs[2],96,'C는 꼭 넣기',{fs:10,c:GRN});return[300,104,s];},
c1d:({n,r},B)=>{const xs=row(r,150-(r-1)*26,150+(r-1)*26);let s=xs.map((x,i)=>R(x-18,18,36,54,'#2b3238',{rx:6})+T(x,52,'1~'+n,{fs:12,c:'#ffd84a'})+
  (i===0&&B.lv!==1?T(x,88,'1 ✕',{fs:10,c:RED}):'')+(i===r-1&&B.lv===3?T(x,88,'홀수',{fs:10,c:RED}):'')).join('');
 return[300,96,R(xs[0]-30,8,xs[r-1]-xs[0]+60,74,'#59626b',{rx:8})+s];},
c1e:({n},B)=>{const m=B.lv===1?Math.min(n,5):n,cx=150,cy=62;let s=Ci(cx,cy,32,'#c9a77a');
 for(let i=0;i<m;i++){const t=-Math.PI/2+2*Math.PI*i/m,x=cx+50*Math.cos(t),y=cy+50*Math.sin(t);s+=person(x,y+3,i<2&&B.lv===3?RED:GRN);}
 s+=T(cx,cy+4,`${m}명`,{fs:12});if(B.lv===3)s+=T(cx,128,'빨간 두 사람은 이웃',{fs:10,c:RED});return[300,134,s];},
c2a:({a,b,c},B)=>{const L=[...Array(a).fill(RED),...Array(b).fill(BLU),...(B.lv===1?[]:Array(c).fill(YEL))],xs=row(L.length,40,260);
 return[300,96,R(24,58,252,10,'#8a949c',{rx:2})+xs.map((x,i)=>`<path d="M${x-6},12 v48 a6,6 0 0 0 12,0 v-48z" fill="${L[i]}" stroke="${INK}"/>`).join('')+T(150,88,`빨강 ${a} · 파랑 ${b}`+(B.lv===1?'':` · 노랑 ${c}`),{fs:10})];},
c2b:({n,k},B)=>{const kk=B.lv===1?2:k,bx=row(kk,150-(kk-1)*44,150+(kk-1)*44);let s=row(n,150-(n-1)*14,150+(n-1)*14).map(x=>`<path d="M${x-4},8 h8 v6 l2,4 v16 a2,2 0 0 1 -2,2 h-8 a2,2 0 0 1 -2,-2 v-16 l2,-4z" fill="#d8f0ff" stroke="${INK}"/>`).join('');
 s+=bx.map((x,i)=>R(x-20,58,40,30,'#8a949c')+T(x,78,i+1+'번',{fs:10,c:'#fff'})).join('');if(B.lv===3)s+=T(bx[0],102,'2개 이상',{fs:10,c:RED});return[300,106,s];},
c2c:({n,k},B)=>{let s='';const rows=Math.min(n,8);for(let r=0;r<=rows;r++){for(let j=0;j<=r;j++){const x=150+(j-r/2)*26,y=12+r*14,hit=r===n&&j===(B.lv===3?((n-k)%2?k:(k<n?k+1:k-1)):k);
  s+=`<rect x="${x-12}" y="${y-9}" width="24" height="12" rx="2" fill="${r===n?(hit?'#ffd84a':'#dfe9db'):'#f1f4ef'}" stroke="${r===n?INK:'#b9c4b6'}" stroke-width=".7"/>`+T(x,y,nCr(r,j),{fs:8,w:r===n?800:500});}}
 return[300,30+rows*14,s];},
c2d:({R:Rr,U,px,py},B)=>{const cs=Math.min(30,Math.floor(220/Rr),Math.floor(110/U)),W=Rr*cs,H=U*cs,x0=150-W/2,y0=12;let s='';
 for(let i=0;i<=Rr;i++)s+=`<line x1="${x0+i*cs}" y1="${y0}" x2="${x0+i*cs}" y2="${y0+H}" stroke="${INK}"/>`;for(let j=0;j<=U;j++)s+=`<line x1="${x0}" y1="${y0+j*cs}" x2="${x0+W}" y2="${y0+j*cs}" stroke="${INK}"/>`;
 s+=Ci(x0,y0+H,5,GRN)+T(x0-12,y0+H+4,'A',{fs:12})+Ci(x0+W,y0,5,RED)+T(x0+W+12,y0+4,'B',{fs:12});
 if(B.lv!==1){const x=x0+px*cs,y=y0+H-py*cs;s+=`<path d="M${x},${y-7} L${x+7},${y} L${x},${y+7} L${x-7},${y}Z" fill="${B.lv===3?'#888':'#ffd84a'}" stroke="${INK}"/>`+(B.lv===3?T(x,y+4,'✕',{fs:11,c:RED}):'')+T(x+10,y-8,'P',{fs:11,a:'start'});}
 return[300,y0+H+14,s];},
c3a:({a},B)=>{let s='';const cx=110,cy=62,r=50;for(let i=0;i<20;i++){const t0=2*Math.PI*i/20-Math.PI/2,t1=2*Math.PI*(i+1)/20-Math.PI/2;
  s+=`<path d="M${cx},${cy} L${(cx+r*Math.cos(t0)).toFixed(1)},${(cy+r*Math.sin(t0)).toFixed(1)} A${r},${r} 0 0 1 ${(cx+r*Math.cos(t1)).toFixed(1)},${(cy+r*Math.sin(t1)).toFixed(1)}Z" fill="${B.lv===3?SOFT:(i<a?RED:'#eef3ec')}" stroke="${INK}" stroke-width=".6"/>`;}
 s+=`<path d="M${cx},${cy-r-10} l-6,-10 h12z" fill="${INK}"/>`+Ci(cx,cy,5,INK);
 s+=T(232,52,B.lv===3?'양성 칸: ? 칸':`양성 칸 ${a} / 20`,{fs:12,c:RED})+T(232,72,B.lv===3?'칸이 가려져 있음':'크기는 모두 같음',{fs:10});return[300,124,s];},
c3b:({n})=>[300,70,row(n,150-(n-1)*30,150+(n-1)*30).map(x=>Ci(x,34,22,'#e6c46a')+Ci(x,34,16,'none',{s:'#a8892e'})+T(x,39,'?',{fs:14,c:'#7a5d10'})).join('')],
c3c:(P,B)=>[300,84,die(90,12,56,0,'#fff')+die(154,12,56,0,'#cdeebd')+T(150,82,B.lv===1?'합이 4의 배수?':B.lv===3?'합이 4의 배수가 아니고, 곱이 짝수?':'합이 4의 배수 또는 곱이 홀수?',{fs:10})],
c3d:({prev},B)=>{let s='';for(let i=0;i<100;i++){const x=20+(i%20)*13,y=12+Math.floor(i/20)*15;s+=person(x,y+8,i<prev?RED:'#9fb4a2');}
 return[300,96,s+T(150,92,`한 사람 그림 = 100명 · 감염자 ${prev}%`,{fs:10,c:RED})];},
c4a:({a,b},B)=>{const bag=`<path d="M80,30 q-30,10 -30,50 q0,32 50,32 h60 q50,0 50,-32 q0,-40 -30,-50z" fill="#c9a77a" stroke="${INK}"/><path d="M95,30 q55,-14 110,0" fill="none" stroke="${INK}" stroke-width="2"/>`;
 const cs=[...Array(a).fill(RED),...Array(b).fill(BLU)],xs=cs.map((c,i)=>[85+(i%5)*26,62+Math.floor(i/5)*24]);
 return[300,120,bag+cs.map((c,i)=>ball(xs[i][0],xs[i][1],10,c)).join('')+T(262,48,'2개 꺼내기',{fs:10})+T(262,64,B.lv===1?'(다시 넣음)':'(다시 안 넣음)',{fs:10,c:B.lv===1?GRN:RED})];},
c4b:({da,db})=>{const W=180,H=90,x0=60,y0=10,wa=W/da,hb=H/db;
 return[300,120,R(x0,y0,W,H,'#fff',{rx:0})+R(x0,y0,wa,H,'rgba(63,120,210,.35)',{rx:0})+R(x0,y0,W,hb,'rgba(210,63,63,.3)',{rx:0})+T(x0+wa/2,y0+H-8,'A',{fs:12,c:BLU})+T(x0+W-14,y0+hb/2+4,'B',{fs:12,c:RED})+T(150,y0+H+14,'넓이 = 확률 (전체 1)',{fs:10})];},
c4c:({n,q})=>[300,84,row(n,150-(n-1)*32,150+(n-1)*32).map((x,i)=>`<path d="M${x-5},10 h10 v40 l-5,10 l-5,-10z" fill="#d8f0ff" stroke="${INK}"/>`+T(x,74,`${i+1}회`,{fs:10})).join('')+T(292,40,`항체 1/${q}`,{fs:10,c:GRN,a:'end'})],
c4d:({s},B)=>[300,84,die(90,10,56,0)+die(154,10,56,0,'#cdeebd')+T(150,82,B.lv===1?`합 = ${s} ?`:B.lv===3?`적어도 하나 짝수 → 합 = ${s} ?`:`합 = ${s} → 둘 다 짝수?`,{fs:11,c:RED})],
c5a:({m,t},B)=>[300,112,bars(300,112,Array.from({length:m},(_,i)=>i+1),Array.from({length:m},(_,i)=>i+1),i=>B.lv===2&&i+1>=t)+T(70,14,'P(X=x)=kx',{fs:11,c:GRN})],
c5b:()=>[300,104,bars(300,104,[1,3,3,1],['0','1','2','3'])+T(70,14,'P: 1/8, 3/8, 3/8, 1/8',{fs:10,c:GRN})],
c5c:({n,q},B)=>{const p=1/q,mu=n*p,sd=Math.sqrt(n*p*(1-p)),lo=Math.max(0,Math.floor(mu-3.2*sd)),hi=Math.min(n,Math.ceil(mu+3.2*sd)),ks=[];for(let k=lo;k<=hi;k++)ks.push(k);
 const pm=k=>Math.exp(Math.log(nCr(n,k)||1)+k*Math.log(p)+(n-k)*Math.log(1-p)),show=ks.length>16?ks.filter((k,i)=>i%Math.ceil(ks.length/16)===0):ks;
 return[300,110,bars(300,110,show.map(pm),show.map((k,i)=>i%2?'':k),i=>Math.abs(show[i]-mu)<.6)+T(80,14,B.lv===3?'B(n, p)':`B(${n}, 1/${q})`,{fs:11,c:GRN})];},
c5d:({m,s,z1,z2},B)=>{const sh=B.lv===1?[[0,z2]]:B.lv===3?[[-4,-z1],[z2,4]]:[[-z1,z2]];return[300,120,normal(300,120,sh,B.lv===1?[[0,m],[z2,m+z2*s]]:[[0,m],[-z1,m-z1*s],[z2,m+z2*s]])];},
c5e:({m,t},B)=>{const x0=40,x1=260,base=92,top=12,X=v=>x0+(x1-x0)*v/m,Y=v=>base-(base-top)*v/m;const a=B.lv===3?t-1:t,b=B.lv===3?t:m;
 const sh=B.lv===1?'':`<path d="M${X(a)},${base} L${X(a)},${Y(a)} L${X(b)},${Y(b)} L${X(b)},${base}Z" fill="${GRN}" opacity=".45"/>`;
 return[300,112,sh+`<path d="M${X(0)},${base} L${X(m)},${Y(m)} L${X(m)},${base}" fill="none" stroke="${INK}" stroke-width="1.6"/><line x1="${x0-8}" y1="${base}" x2="${x1+16}" y2="${base}" stroke="${INK}"/>`+
  (B.lv===1?[0,m]:[0,a,b,m]).filter((v,i,arr)=>arr.indexOf(v)===i).map(v=>T(X(v),base+14,v,{fs:10})).join('')+T(X(m*.35),Y(m*.6),'y = kx',{fs:11,c:GRN})];},
c6a:({m,s,z},B)=>{const k=m+z*s;return[300,120,B.lv===3?normal(300,120,[[-z,z]],[[0,m],[-z,'m−c'],[z,'m+c']]):normal(300,120,[[z,4]],[[0,m],[z,B.lv===1?k:'k']])];},
c6b:({n,z},B)=>{const mu=n/2,sg=Math.sqrt(n)/2,sh=B.lv===3?[[-1,z]]:B.lv===1?[]:[[z,4]];return[300,120,normal(300,120,sh,B.lv===1?[[0,mu],[-1,'m−σ'],[1,'m+σ']]:B.lv===3?[[0,mu],[-1,mu-sg],[z,mu+z*sg]]:[[0,mu],[z,mu+z*sg]])];},
c6c:({m},B)=>{const W=300,H=120,x0=20,x1=280,base=H-28,zx=z=>x0+(z+3.2)/6.4*(x1-x0);let wide='',nar='';
 for(let z=-3.2;z<=3.2;z+=0.1){wide+=`${zx(z).toFixed(1)},${(base-40*Math.exp(-z*z/2)).toFixed(1)} `;}for(let z=-3.2;z<=3.2;z+=0.05){const u=z*2.4;nar+=`${zx(z).toFixed(1)},${(base-(base-14)*Math.exp(-u*u/2)).toFixed(1)} `;}
 return[W,H,`<polyline points="${wide}" fill="none" stroke="#8a9a8c" stroke-width="1.4" stroke-dasharray="4 3"/><polyline points="${nar}" fill="none" stroke="${GRN}" stroke-width="1.8"/><line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" stroke="${INK}"/>`+T(150,base+15,m,{fs:10})+T(60,40,'모집단',{fs:10,c:'#6b7a6d'})+T(190,26,'표본평균 X̄',{fs:10,c:GRN})];},
c6d:({xb},B)=>{const z=B.lv===3?'2.58':'1.96';return[300,74,`<line x1="40" y1="34" x2="260" y2="34" stroke="${INK}"/><line x1="70" y1="24" x2="70" y2="44" stroke="${RED}" stroke-width="3"/><line x1="230" y1="24" x2="230" y2="44" stroke="${RED}" stroke-width="3"/><line x1="70" y1="34" x2="230" y2="34" stroke="${RED}" stroke-width="3"/>`+Ci(150,34,5,GRN)+T(150,18,`X̄ = ${xb}`,{fs:11,c:GRN})+(B.lv===1?T(150,62,'X̄의 표준편차 = σ/√n',{fs:10}):T(70,60,'a',{fs:12,c:RED})+T(230,60,'b',{fs:12,c:RED})+T(150,62,`X̄ ± ${z}·σ/√n`,{fs:10}))];},
c6e:()=>[300,92,`<path d="M90,24 q-28,8 -28,40 q0,24 40,24 h96 q40,0 40,-24 q0,-32 -28,-40z" fill="#c9a77a" stroke="${INK}"/>`+[1,3,3,5].map((v,i)=>R(98+i*28,44,22,30,'#fff')+T(109+i*28,64,v,{fs:13})).join('')+T(262,24,'뽑고 다시 넣기 ×2',{fs:10,c:GRN})],
c7a:({ph})=>{let s='';const k=Math.round(ph*40);for(let i=0;i<40;i++)s+=person(22+(i%20)*13,20+Math.floor(i/20)*22,i<k?GRN:'#b7c4b9');return[300,72,s+T(150,68,`효과 있음 ≈ ${Math.round(ph*100)}%`,{fs:10,c:GRN})];},
c7b:({s,L},B)=>{const z=B.lv===3?2.58:1.96,ns=[25,100,400],xs=[60,150,240];return[300,92,ns.map((n,i)=>{const w=Math.min(80,2*z*s/Math.sqrt(n)*6);return T(xs[i],18,`n = ${n}`,{fs:10})+`<line x1="${xs[i]-w/2}" y1="36" x2="${xs[i]+w/2}" y2="36" stroke="${RED}" stroke-width="4"/>`;}).join('')+T(150,70,'n이 커질수록 신뢰구간이 짧아진다',{fs:10})+T(150,86,B.lv===1?'n = 100 일 때의 길이는?':`목표: 길이 ≤ ${L}`,{fs:10,c:GRN})];}
};
ZV.FIG=F;
ZV.figHTML=function(id,P,B){const f=F[id];if(!f)return'';try{const[w,h,s]=f(P,B);return`<div class="figw"><svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="문제 상황 그림">${s}</svg></div>`;}catch(e){return'';}};
})();
