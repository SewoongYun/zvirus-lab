/* 좀비바이러스 연구실 — 18차 계기판 장식 · 무전기 답 입력기 (fx.js 다음, main.js 앞에 불러온다)
   - 장면 옆 '격리동 제어반': 픽셀로 그린 경보등·신호 화면·환풍기·방화 셔터·빨간 단추. 장치는 이야기에 필요한 순간에만 깜빡이고,
     그때 눌러야 다음으로 넘어간다 (자세한 내용은 아래 '격리동 제어반' 설명)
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
const FAN=px([
'.....kkkkkk.....',
'...kkMMMMMMkk...',
'..kMMMBBMMMMMk..',
'.kMMMMBBBMMMMMk.',
'.kMMMMMBBMMBBMk.',
'kMBBMMMBBMBBBMMk',
'kMBBBMMkkkBBMMMk',
'kMMBBBkhckMMMMMk',
'kMMMMMkcckBBBMMk',
'kMMMBBkkkMMBBBMk',
'kMMBBBMBBMMMBBMk',
'.kMBBMMBBMMMMMk.',
'.kMMMMMBBBMMMMk.',
'..kMMMMMBBMMMk..',
'...kkMMMMMMkk...',
'.....kkkkkk.....'],{k:'#0d0b05',M:'#24231a',B:'#9a9070',c:'#c9a95a',h:'#fffbe8'});
const svg=(art,w,h,cls)=>`<svg class="pxa ${cls||''}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${art}</svg>`;
ZV.PXART={knob:()=>svg(KNOB,16,16),haz:()=>svg(HAZ,12,11)};

/* 신호 화면: 들쭉날쭉한 계단 파형 두 바퀴 (옆으로 흘러감) */
let wv='',y=10;for(let i=0;i<=120;i+=3){y=Math.max(2,Math.min(18,y+Math.round((Math.random()-.5)*(i%30<9?14:5))));wv+=`${i},${y} ${i+3},${y} `;}

/* ---------- 격리동 제어반: 장식이 아니라 실제로 쓰는 장치 ----------
   경보등 7개 = 구역 격벽 잠금(푼 구역은 초록) · 신호 화면 = 감염자 접근 게이지
   (18차 피드백: 밝기·음량·효과음·음악은 설정 메뉴에만 둔다. 제어반은 '이야기가 필요할 때' 누르는 장치만)
   환풍기   = 2구역(서버·기록실)에 들어서면 먼지가 자욱해 아무것도 조사할 수 없다 → 켜야 먼지가 걷힌다 (환기구 단서로 이어짐)
   방화 셔터 = 7구역(합성실)에서 "감염자가 내려온다"는 무전 → 내려야 합성을 시작할 수 있다 (감염자 접근 게이지가 내려간다)
   빨간 단추 = 마지막 구역을 풀고 현황판의 단서를 이으면 살아나는 '격리 해제' 단추 → 눌러야 출구 단말이 켜진다
   장치는 그 순간에만 깜빡이고, 평소에 누르면 한 줄 반응만 한다 (많이 누르게 하지 않는다) */
const inGame=()=>ZV.screen==='game'&&ZV.prof&&ZV.prof();
const allDoneAll=()=>ZV.allStages().every(ZV.stageDone);
ZV.exitArmed=()=>{if(!inGame())return false;const G=ZV.G();return !!(G.flags&&G.flags.exitArmed)&&allDoneAll();};
const btn=(cls,lbl,inner,extra)=>`<div class="${cls}" role="button" tabindex="0" aria-label="${lbl}" ${extra||''}>${inner}</div>`;

/* 상황 장치: st 구역에서, ready(G)가 참이 된 뒤 flag 가 없으면 '지금 눌러야 함' */
const DEV={
 fan:{st:'s2',flag:'dv:fan',ready:G=>!!(G.seen&&G.seen.s2),v:['켜시오','가동','정지'],
  block:['먼지가 너무 짙어 손전등 불빛이 뿌옇게 번진다. 아무것도 제대로 보이지 않는다.',['dojin','먼저 환기부터 하자. 제어반에 환풍기 스위치가 있었어.'],'(제어반의 [환풍기]를 누르세요.)'],
  idle:G=>G.flags['dv:fan']?'천장 환풍기가 웅— 하고 돌고 있다.':['dojin','환풍기 스위치……. 이 구역 공기는 아직 괜찮아.']},
 sht:{st:'s7',flag:'dv:sht',ready:G=>!!G.flags['ev:s7'],v:['내리시오','닫힘','열림'],
  block:['계단 쪽에서 쿵, 쿵— 발소리가 가까워진다. 이대로는 합성을 시작할 수 없다.',['dojin','문부터 막아야 해. 제어반의 방화 셔터 레버!'],'(제어반의 [방화 셔터]를 내리세요.)'],
  idle:G=>G.flags['dv:sht']?'방화 셔터는 내려가 있다. 너머가 조용하다.':['dojin','방화 셔터……. 함부로 내렸다간 길이 막혀. 지금은 아니야.']}};
const need=k=>{if(!inGame())return false;const d=DEV[k],G=ZV.G(),cur=ZV.curStage();return !!cur&&cur.id===d.st&&!ZV.stageDone(cur)&&!G.flags[d.flag]&&d.ready(G);};
ZV.devNeed=()=>Object.keys(DEV).find(need)||null;

function deck(){return `<div class="deck">
 <div class="dkh"><b>격리동 제어반</b>${ZV.PXART.haz()}<i>№ 7</i></div>
 <div class="dkr">
  <div class="dkc" data-d="fan">${btn('kn fan','환풍기 스위치',svg(FAN,16,16),'data-k="fan"')}<i>환풍기 · <em data-v="fan"></em></i></div>
  <div class="osc"><b>감염자 신호</b><div class="oscw"><svg viewBox="0 0 60 20" preserveAspectRatio="none" shape-rendering="crispEdges"><polyline class="wv" points="${wv}" fill="none"/></svg></div></div>
  <div class="dkc" data-d="sht">${btn('tg','방화 셔터 레버',svg(SW,10,14),'data-k="sht"')}<i>방화 셔터 · <em data-v="sht"></em></i></div>
 </div>
 <div class="dkr">
  <div class="lamps"><b>격벽 잠금 <em data-v="lock"></em></b><div>${ZV.allStages().map((s,i)=>`<span data-i="${i}" title="${s.name}"></span>`).join('')}</div></div>
  <div class="dkc rbc">${btn('rb','빨간 단추',svg(RB,16,16))}<i data-v="rb"></i></div>
 </div>
 <svg class="cables" viewBox="0 0 200 40" preserveAspectRatio="none"><path d="M18 0 C 22 30, 60 34, 70 40"/><path d="M120 0 C 118 24, 150 30, 160 40"/><path d="M150 0 C 160 18, 185 22, 196 40"/></svg>
</div>`;}

/* 제어반 표시를 게임 상태에 맞춘다 */
function sync(){const d=document.querySelector('.deck');if(!d||!inGame())return;
 const A=ZV.allStages(),cur=ZV.curStage(),done=A.map(ZV.stageDone),left=done.filter(x=>!x).length,armed=ZV.exitArmed();
 d.querySelectorAll('.lamps span').forEach((l,i)=>{l.className=done[i]?'done':(A[i]&&cur&&A[i].id===cur.id)?'cur':'lock';});
 const set=(k,v)=>{const e=d.querySelector(`[data-v="${k}"]`);if(e&&e.textContent!==v)e.textContent=v;};
 set('lock',left?`${A.length-left}/${A.length} 해제`:'모두 해제');
 set('rb',armed?'격리 해제 · 누르시오':'누르지 마시오');
 const G=ZV.G();Object.keys(DEV).forEach(k=>{const n=need(k),on=!!G.flags[DEV[k].flag],c=d.querySelector(`[data-d="${k}"]`);
  set(k,DEV[k].v[n?0:on?1:2]);if(c)c.classList.toggle('need',n);const b=d.querySelector(`[data-k="${k}"]`);if(b)b.classList.toggle('on',on);});
 const fr=document.getElementById('frame');if(fr){let du=fr.querySelector('.dustv');const dn=need('fan');
  if(dn&&!du){const a=fr.querySelector('.dark')||fr.querySelector('#scene');if(a)a.insertAdjacentHTML('afterend','<div class="dustv" aria-hidden="true"></div>');}else if(!dn&&du&&!du.classList.contains('clear'))du.remove();
  fr.classList.toggle('siren',need('sht'));}
 d.classList.toggle('armed',armed);
 const ch=document.querySelector('#frame .chase'),o=d.querySelector('.osc');if(o)o.dataset.lv=ch&&!ch.hidden?(ch.dataset.lv||'0'):'0';}
ZV.deckSync=sync;

/* 장면 화면이 새로 그려질 때마다 제어반을 붙인다 */
const app=document.getElementById('app');
if(app)new MutationObserver(()=>{const g=app.querySelector('.game');if(g&&!g.querySelector('.deck')){g.insertAdjacentHTML('beforeend',deck());sync();}}).observe(app,{childList:true});
setInterval(sync,700);

const beep=n=>{try{ZV.AUDIO&&ZV.AUDIO.sfx(n);}catch(e){}};
const glitch=()=>{const f=document.querySelector('#frame');if(f){f.classList.remove('ev-glitch');void f.offsetWidth;f.classList.add('ev-glitch');setTimeout(()=>f.classList.remove('ev-glitch'),950);}};
let firing=false,pressN=0;
const shake=()=>{const f=document.querySelector('#frame');if(f){f.classList.remove('ev-shake');void f.offsetWidth;f.classList.add('ev-shake');setTimeout(()=>f.classList.remove('ev-shake'),1300);}};
const showDeck=()=>{const d=document.querySelector('.deck');if(d&&matchMedia('(max-aspect-ratio:1/1)').matches)setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'center'}),300);};
/* 장치를 그 순간에 눌렀을 때 일어나는 일 */
const RUN={
 fan(){const G=ZV.G();G.flags['dv:fan']=1;ZV.save();beep('power');
  const du=document.querySelector('#frame .dustv');if(du){du.classList.add('clear');setTimeout(()=>du.remove(),1800);}
  sync();ZV.say(['딸깍. 웅— 천장 환풍기가 돌기 시작했다.','먼지가 벽의 환기구 쪽으로 빨려 들어가고, 방 안이 차츰 또렷해진다.',
   '환기구 덮개가 바람에 덜컹거린다.',['dojin','이제 좀 보이는군. ……저 환기구 덮개, 나사가 헐거워. 나중에 열어 봐야겠어.']]);},
 sht(){const G=ZV.G();G.flags['dv:sht']=1;G.chase=0;ZV.save();ZV.chaseDraw&&ZV.chaseDraw();beep('door');shake();setTimeout(()=>beep('buzz'),700);
  sync();ZV.say(['덜컹— 쿠웅! 철제 방화 셔터가 계단 쪽 입구를 막았다.','잠시 뒤, 셔터 너머에서 무언가 부딪치는 소리가 들리다…… 멎었다.',
   ['minjun','셔터 내려간 거 확인했어요! 이제 합성에만 집중하세요!'],['dojin','……버텨 줘라. 금방 끝낸다.']]);}};
/* 그 순간에는 장치를 쓰기 전까지 방의 물건을 조사할 수 없다 */
const tp0=ZV.tapProp;
ZV.tapProp=function(){const k=ZV.devNeed();
 if(k&&!ZV.narrBusy()&&!ZV.using&&!(ZV.swiped&&Date.now()-ZV.swiped<350)){beep('deny');ZV.say(DEV[k].block);
  const c=document.querySelector(`.deck [data-d="${k}"]`);if(c){c.classList.remove('nudge');void c.offsetWidth;c.classList.add('nudge');}showDeck();return;}
 return tp0.apply(this,arguments);};
function press(el){
 if(el.classList.contains('kn')||el.classList.contains('tg')){const k=el.dataset.k;if(!DEV[k]||!inGame())return;
  if(need(k)){for(let i=0;i<80&&ZV.narrBusy();i++)ZV.narrTap();RUN[k]();return;}
  beep('key');if(!ZV.narrBusy())ZV.say(DEV[k].idle(ZV.G()));return;}
 if(el.classList.contains('rb')){if(firing)return;el.classList.add('down');setTimeout(()=>el.classList.remove('down'),180);
  if(ZV.exitArmed())return fire();
  beep('buzz');glitch();if(ZV.narrBusy&&ZV.narrBusy())return;
  const left=ZV.allStages().filter(s=>!ZV.stageDone(s)).length;pressN++;
  if(!left){ZV.say([['dojin','아직이야. 현황판에서 단서부터 이어야 격리가 풀려.'],'(화면 위 [현황판]을 눌러 [단서 잇기]를 누르세요.)']);return;}
  ZV.say(pressN===1?['……"누르지 마시오". 눌러도 지직거리기만 한다.',['dojin','격벽 잠금이 전부 풀리기 전엔 꿈쩍도 안 하는군. 출구랑 이어진 단추인가?']]
   :[['dojin',`아직이야. 격벽 ${left}곳이 더 잠겨 있어.`]]);}
}
/* 탈출: 경보등이 차례로 켜지고 화면이 흔들린 뒤 출구 단말(엔딩 선택)로 */
function fire(){firing=true;const d=document.querySelector('.deck');if(d)d.classList.add('firing');beep('power');
 const f=document.querySelector('#frame');if(f){f.classList.remove('ev-shake');void f.offsetWidth;f.classList.add('ev-shake');}
 setTimeout(()=>beep('door'),900);
 setTimeout(()=>{firing=false;if(d)d.classList.remove('firing');if(f)f.classList.remove('ev-shake');ZV.showEnding();},1900);}
document.addEventListener('click',e=>{const el=e.target.closest('.deck .kn,.deck .tg,.deck .rb');if(el)press(el);});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('.deck [role=button]')){e.preventDefault();e.stopPropagation();press(e.target);}},true);

/* 마지막 구역을 풀면 곧바로 엔딩으로 가지 않고, 빨간 단추가 살아난다 */
const sc0=ZV.stageClear;
ZV.stageClear=function(st){const L=ZV.stages(),i=L.indexOf(st);
 if(i+1<L.length||!ZV.part().last)return sc0(st);
 const se=ZV.showEnding;
 ZV.showEnding=function(){ZV.showEnding=se;if(!allDoneAll())return se();if(ZV.boardFinal&&ZV.boardFinal())return arm();preArm();};
 return sc0(st);};
/* 출구 앞: 먼저 현황판에서 단서를 잇게 한다 (board.js) */
function preArm(){ZV.save();ZV.fileUpd&&ZV.fileUpd();beep('static');
 ZV.say(['단말 화면에는 [ 격리 중 · 개방 불가 ] 한 줄만 깜빡인다.',
  ['yeon','도진 씨, 격리 해제에는 오늘 밤 기록 대조가 필요하대요. 모은 단서를 정리해 주세요.'],
  ['dojin','……좋아. 나가기 전에 현황판부터 정리하자. 오늘 밤 누가 무엇을 했는지.'],'(화면 위 [현황판]을 눌러 [단서 잇기]를 누르세요.)']);}
/* 단서를 다 이으면: 제어반 빨간 단추가 살아난다 */
function arm(){const G=ZV.G();G.flags.exitArmed=1;ZV.save();sync();beep('power');
 const d=document.querySelector('.deck');if(d&&matchMedia('(max-aspect-ratio:1/1)').matches)setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'center'}),400);
 ZV.say(['현황판의 마지막 실을 거는 순간, 벽의 낡은 제어반에서 덜컹— 소리가 났다.','꺼져 있던 경보등이 하나씩 초록색으로 바뀐다.',
  ['yeon','기록 대조 완료! 격리 해제 준비됐어요. 제어반 빨간 단추를 누르면 출구 단말이 켜져요!'],
  ['dojin','"누르지 마시오"……. 처음부터 이걸 위한 단추였군.'],'(제어반의 빨간 단추를 눌러 격리를 해제하세요.)']);}
ZV.deckArm=arm;


/* 장치를 쓸 순간을 이야기 안에서 알려 준다 (2구역 도입 · 7구역 무전) */
(function(){const by=id=>ZV.STAGES.find(s=>s.id===id);const s2=by('s2'),s7=by('s7');
 if(s2)s2.intro=s2.intro.concat(['공기 중에 먼지가 자욱하다. 손전등 불빛이 한 뼘 앞에서 뿌옇게 번진다.',['dojin','환기 장치까지 멈췄군. 제어반에 환풍기 스위치가 있었지.'],'(제어반의 [환풍기]를 켜세요.)']);
 const e=s7&&s7.evs&&s7.evs[0];if(e){const i=e.lines.findIndex(l=>Array.isArray(l)&&l[0]==='boss');
  e.lines.splice(i<0?e.lines.length:i,0,['dojin','(계단 쪽이 뚫려 있어……. 제어반의 방화 셔터를 내려야 해.)']);e.lines.push('(제어반의 [방화 셔터]를 내리세요.)');}})();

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
