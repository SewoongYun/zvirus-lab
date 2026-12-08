/* 좀비바이러스 연구실 — 18차 계기판 장식 · 무전기 답 입력기 (fx.js 다음, main.js 앞에 불러온다)
   - 장면 옆 '격리동 제어반': 픽셀로 그린 손잡이·스위치·경보등·신호 화면. 진행과는 상관없는 장식이지만 눌러 볼 수 있다
     (손잡이는 돌아가고, 스위치는 딸깍, 빨간 단추는 화면이 잠깐 지직거린다)
   - 문제 창 자물쇠: 무전기처럼 생긴 입력기. 숫자 키를 눌러 LCD에 답을 넣는다 (컴퓨터에서는 자판으로 쳐도 된다) */
(function(){
const ZV=window.ZV;

/* 글자 그림(한 글자 = 한 칸) → SVG 사각형. 같은 색이 가로로 이어지면 하나로 합친다 */
function px(rows,pal){let o='';rows.forEach((r,y)=>{let x=0;while(x<r.length){const c=r[x];let w=1;while(r[x+w]===c)w++;if(pal[c])o+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${pal[c]}"/>`;x+=w;}});return o;}
const KNOB=px([
'.....kkkkkk.....',
'...kkBBBBBBkk...',
'..kBhhBBBBBBdk..',
'.kBhhBBBrBBBBdk.',
'.kBhBBBBrBBBBdk.',
'kBBBBBBBrBBBBBdk',
'kBBBBBBBrBBBBBdk',
'kBBBBBBkkkBBBBdk',
'kBBBBBBkckBBBBdk',
'kBBBBBBkkkBBBddk',
'kbBBBBBBBBBBBddk',
'.kbBBBBBBBBBddk.',
'.kbbBBBBBBBdddk.',
'..kbbbbbbbdddk..',
'...kkbbbbddkk...',
'.....kkkkkk.....'],{k:'#0d0b05',B:'#7a6430',b:'#4a3c1c',h:'#c9a95a',d:'#2a2210',r:'#d8402c',c:'#c9a95a'});
const SW=px([
'kkkkkkkkkk',
'kGGGGGGGGk',
'kGsGGGGsGk',
'kGGkkkkGGk',
'kGGkLLkGGk',
'kGGkLhkGGk',
'kGGkLLkGGk',
'kGGkLLkGGk',
'kGGkddkGGk',
'kGGkddkGGk',
'kGGkkkkGGk',
'kGsGGGGsGk',
'kGGGGGGGGk',
'kkkkkkkkkk'],{k:'#0d0b05',G:'#3a3626',s:'#8a8162',L:'#d8d0b0',h:'#fffbe8',d:'#5a5440'});
const RB=px([
'.....kkkkkk.....',
'...kkRRRRRRkk...',
'..kRppRRRRRRDk..',
'.kRppRRRRRRRRDk.',
'.kRpRRRRRRRRRDk.',
'kRRRRRRRRRRRRRDk',
'kRRRRRRRRRRRRRDk',
'kRRRRRRRRRRRRRDk',
'kRRRRRRRRRRRRRDk',
'kRRRRRRRRRRRRDDk',
'kDRRRRRRRRRRRDDk',
'.kDRRRRRRRRRDDk.',
'.kDDRRRRRRRDDDk.',
'..kDDDDDDDDDDk..',
'...kkDDDDDDkk...',
'.....kkkkkk.....'],{k:'#0d0b05',R:'#b3362a',p:'#f08a70',D:'#5e1409'});
const HAZ=px([
'.....kk.....',
'....kYYk....',
'....kYYk....',
'...kYkkYk...',
'...kYkkYk...',
'..kYYkkYYk..',
'..kYYkkYYk..',
'.kYYYYYYYYk.',
'.kYYYkkYYYk.',
'kYYYYYYYYYYk',
'kkkkkkkkkkkk'],{k:'#0d0b05',Y:'#e0b43a'});
const svg=(art,w,h,cls)=>`<svg class="pxa ${cls||''}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${art}</svg>`;
ZV.PXART={knob:()=>svg(KNOB,16,16),haz:()=>svg(HAZ,12,11)};

/* 신호 화면: 들쭉날쭉한 계단 파형 두 바퀴 (옆으로 흘러감) */
let wv='',y=10;for(let i=0;i<=120;i+=3){y=Math.max(2,Math.min(18,y+Math.round((Math.random()-.5)*(i%30<9?14:5))));wv+=`${i},${y} ${i+3},${y} `;}

function deck(){return `<div class="deck" aria-hidden="true">
 <div class="dkh"><b>격리동 제어반</b>${ZV.PXART.haz()}<i>№ 7</i></div>
 <div class="dkr">
  <div class="dkc"><div class="kn" data-r="0">${svg(KNOB,16,16)}</div><i>조도</i></div>
  <div class="dkc"><div class="kn" data-r="1">${svg(KNOB,16,16)}</div><i>주파수</i></div>
  <div class="osc"><b>감염 신호</b><div class="oscw"><svg viewBox="0 0 60 20" preserveAspectRatio="none" shape-rendering="crispEdges"><polyline class="wv" points="${wv}" fill="none"/></svg></div></div>
 </div>
 <div class="dkr">
  <div class="lamps"><b>구역 경보</b><div>${[...Array(7)].map((_,i)=>`<span style="animation-delay:${(i*.37%1.4).toFixed(2)}s" class="${i===0?'amb':''}"></span>`).join('')}</div></div>
  <div class="dkc"><div class="tg">${svg(SW,10,14)}</div><i>환기</i></div>
  <div class="dkc"><div class="tg on">${svg(SW,10,14)}</div><i>전원</i></div>
  <div class="dkc rbc"><div class="rb">${svg(RB,16,16)}</div><i>누르지 마시오</i></div>
 </div>
 <svg class="cables" viewBox="0 0 200 40" preserveAspectRatio="none"><path d="M18 0 C 22 30, 60 34, 70 40"/><path d="M120 0 C 118 24, 150 30, 160 40"/><path d="M150 0 C 160 18, 185 22, 196 40"/></svg>
</div>`;}

/* 장면 화면이 새로 그려질 때마다 제어반을 붙인다 */
const app=document.getElementById('app');
if(app)new MutationObserver(()=>{const g=app.querySelector('.game');if(g&&!g.querySelector('.deck'))g.insertAdjacentHTML('beforeend',deck());}).observe(app,{childList:true});

const beep=n=>{try{ZV.AUDIO&&ZV.AUDIO.sfx(n);}catch(e){}};
document.addEventListener('click',e=>{
 const k=e.target.closest('.deck .kn');if(k){k.dataset.r=((+k.dataset.r||0)+1)%4;beep('key');return;}
 const t=e.target.closest('.deck .tg');if(t){t.classList.toggle('on');beep('key');return;}
 const b=e.target.closest('.deck .rb');if(b){const f=document.querySelector('#frame');b.classList.add('down');setTimeout(()=>b.classList.remove('down'),180);beep('buzz');
  if(f){f.classList.remove('ev-glitch');void f.offsetWidth;f.classList.add('ev-glitch');setTimeout(()=>f.classList.remove('ev-glitch'),950);}}
});

/* 무전기 입력기: 키 하나 = 한 글자 */
ZV.BACT.kk=t=>{const a=document.getElementById('ans');if(!a||a.disabled)return;const k=t.dataset.k;
 if(k==='del')a.value=a.value.slice(0,-1);else if(k==='clr')a.value='';else if(a.value.length<12)a.value+=k;
 a.dispatchEvent(new Event('input',{bubbles:true}));beep('key');};
ZV.keypadHTML=function(solved){const d=solved?'disabled':'';
 const K=['1','2','3','4','5','6','7','8','9','-','0','.'];
 return `<div class="kpad">${K.map(k=>`<button class="kk" data-act="kk" data-k="${k}" ${d}>${k==='-'?'−':k}</button>`).join('')}</div>
 <div class="kside"><button class="kk fn" data-act="kk" data-k="del" ${d} title="한 글자 지우기">◀</button><button class="kk fn" data-act="kk" data-k="clr" ${d} title="모두 지우기">C</button></div>`;};
/* 무전기 위 붉은 시계: 문제 창의 경과(또는 남은) 시간을 그대로 옮겨 적는다 */
setInterval(()=>{const l=document.querySelector('#pz:not([hidden]) .tmr b');if(!l)return;const s=document.querySelector('#pz [data-tm]');const m=s&&s.textContent.match(/(\d+:\d+)/);l.textContent=m?m[1]:'--:--';},500);
})();
