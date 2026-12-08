/* 좀비바이러스 연구실 — 17차 연출 (story.js 다음, main.js 앞에 불러온다)
   ① 화면 전환·카메라 : 벽을 돌리면 옆에서 밀려 들어옴 · 구역에 들어설 때 서서히 밝아짐 · 손전등(마우스·손가락)을 따라 배경이 아주 조금 움직임
   ② 정답·오답 손맛   : 정답 = 초록 빛 고리 + 자물쇠가 열리는 그림 + 밝은 두 음 + 짧은 진동 / 오답 = 입력칸 흔들림 + 붉은 테두리 + 낮은 소리
   ③ 추격 게이지      : "감염자 접근" 막대가 서서히 차오르고, 자물쇠를 풀면 격벽이 닫혀 밀려난다. 가득 차도 게임이 끝나지 않고 기록(시간·순위)에도 들어가지 않는다.
   · 세기는 은은하게(0.3초 안팎). 기기의 '동작 줄이기' 설정을 따르고, ③은 MENU 의 [긴장감 연출]을 끄면 함께 꺼진다.
   · 저장: game.chase(0~100) · flags['chf:s1'](그 구역에서 가득 찼다는 무전을 한 번 들었음) */
(function(){
'use strict';
const ZV=window.ZV,{$}=ZV;
const calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const fxc=(el,c,ms)=>{if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms);};
const vib=p=>{try{if(ZV.S.settings.sound&&ZV.S.settings.effects!==false&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(p);}catch(e){}};

/* ================= ① 화면 전환 · 카메라 ================= */
const nav0=ZV.navWall;
ZV.navWall=function(d){const p=ZV.prof();if(!p)return;const w0=ZV.G().wall;nav0(d);if(ZV.G().wall!==w0&&!calm())fxc($('#frame'),d>0?'sl-r':'sl-l',340);};
const render0=ZV.renderGame;
ZV.renderGame=function(){render0();const fr=$('#frame');if(!fr)return;
 if(!calm()){fxc(fr,'arrive',650);
  const mv=e=>{const r=fr.getBoundingClientRect();if(!r.width)return;fr.style.setProperty('--px',(ZV.clamp((e.clientX-r.left)/r.width,0,1)*2-1).toFixed(3));fr.style.setProperty('--py',(ZV.clamp((e.clientY-r.top)/r.height,0,1)*2-1).toFixed(3));};
  fr.addEventListener('pointermove',mv);fr.addEventListener('pointerdown',mv);
  fr.addEventListener('pointerleave',()=>{fr.style.setProperty('--px','0');fr.style.setProperty('--py','0');});}
 chDraw();};

/* ================= ② 정답 · 오답 손맛 (main.js 의 submit 이 부른다) ================= */
const LOCKSVG='<svg class="okico" viewBox="0 0 24 24" aria-hidden="true"><path class="sh" d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" fill="none" stroke="#6b7136" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.2" fill="#6b7136"/><circle cx="12" cy="15.4" r="1.7" fill="#e2e3b4"/><path d="M12 16v2.6" stroke="#e2e3b4" stroke-width="1.6" stroke-linecap="round"/></svg>';
ZV.fxAnswer=function(ok){const lock=document.querySelector('#pz .lock'),fb=$('#fb'),A=ZV.AUDIO;
 if(ok){vib([30,50,90]);A&&A.sfx('chime');if(!calm())fxc(lock,'jok',950);if(fb)fb.insertAdjacentHTML('afterbegin',LOCKSVG);}
 else{vib(70);A&&A.sfx('deny');if(!calm())fxc(lock,'jbad',460);}
 if(fb&&fb.scrollIntoView)fb.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'});};

/* ================= ③ 추격 게이지 =================
   1초에 RATE 씩 차오른다(약 5분 30초면 가득). 자물쇠를 하나 풀면 RELIEF 만큼 밀려난다.
   대화·메뉴·기록물을 보는 동안에는 멈추고, 그 구역 자물쇠를 다 풀면 가라앉는다. 오답·힌트로는 늘지 않는다(풀이를 재촉하지 않도록). */
const RATE=100/330,RELIEF=45,HOT=65;
const chOn=()=>ZV.S.settings.tension!==false;
const chVal=()=>{const p=ZV.prof();return p?ZV.clamp(+ZV.G().chase||0,0,100):0;};
let tk=0;
function chDraw(){const fr=$('#frame'),v=chVal(),on=chOn()&&!!ZV.prof(),lv=v>=100?3:v>=HOT?2:v>=35?1:0;
 if(fr){let el=$('#chase');if(!el){el=document.createElement('div');el.id='chase';el.className='chase';el.innerHTML='<span>감염자 접근</span><i><b></b></i>';fr.appendChild(el);}
  el.hidden=!on;el.dataset.lv=lv;el.querySelector('b').style.width=v.toFixed(1)+'%';el.setAttribute('aria-label','감염자 접근 '+Math.round(v)+'%');
  fr.classList.toggle('ch-hot',on&&lv===2);fr.classList.toggle('ch-max',on&&lv===3);}
 const pz=$('#pz');if(pz&&!pz.hidden){let b=$('#chaseP');if(!b){b=document.createElement('div');b.id='chaseP';b.className='chasep';b.innerHTML='<b></b>';pz.appendChild(b);}
  b.hidden=!on;b.dataset.lv=lv;b.firstChild.style.width=v.toFixed(1)+'%';}}
ZV.chaseDraw=chDraw;
/* main.js 의 1초 시계가 부른다 */
ZV.chaseTick=function(){const p=ZV.prof();if(!p||ZV.screen!=='game'||!chOn())return;const st=ZV.curStage(),G=ZV.G(),pz=$('#pz');if(!st)return;
 if($('#ov').innerHTML){return;}
 const v0=chVal();
 if(ZV.stageDone(st)){if(v0>0){G.chase=Math.max(0,v0-3);chDraw();}return;}
 G.chase=Math.min(100,v0+RATE);chDraw();tk++;
 const inScene=pz.hidden&&!ZV.narrBusy()&&!ZV.using&&!ZV.entering;
 if(G.chase>=100&&inScene&&!G.flags['chf:'+st.id]){G.flags['chf:'+st.id]=1;ZV.save();ZV.scare&&ZV.scare('knock');
  ZV.say([['yeon','도진 씨, 감염자들이 그 구역 문 앞까지 왔어요!'],['yeon','자물쇠가 하나 풀릴 때마다 뒤쪽 방화 격벽이 한 칸씩 닫혀요. 하나만 더 풀면 시간을 벌 수 있어요!']]);return;}
 if(inScene&&ZV.scare){if(G.chase>=100&&tk%24===0)ZV.scare('knock');else if(G.chase>=HOT&&G.chase<100&&tk%32===0)ZV.scare('heart');}};
/* 자물쇠를 풀면 격벽이 닫혀 밀려난다 (많이 찼을 때는 한 줄 덧붙여 알려 준다) */
const solved0=ZV.onSolved;
ZV.onSolved=function(pid){const G=ZV.G(),v0=chVal(),hot=chOn()&&v0>=HOT;G.chase=Math.max(0,v0-RELIEF);
 const say0=ZV.say;
 if(hot)ZV.say=function(l,cb){ZV.say=say0;const arr=Array.isArray(l)&&!(l.length===2&&ZV.CAST[l[0]]&&typeof l[1]==='string')?l.slice():[l];
   arr.push('쿵— 뒤쪽 어딘가에서 방화 격벽이 내려앉았다. 다가오던 발소리가 멀어졌다.');return say0.call(ZV,arr,cb);};
 try{solved0(pid);}finally{ZV.say=say0;}
 chDraw();const el=$('#chase');if(el&&!calm())fxc(el,'drop',700);};
/* 새 구역에 들어서면 다시 0 부터 */
const enter0=ZV.enterStage;
ZV.enterStage=function(i,first){if(first&&ZV.prof())ZV.G().chase=0;enter0(i,first);};
/* 문제 창을 열면 맨 위에 가는 막대로도 보여 준다 → main.js 의 openPuzzle 이 ZV.chaseDraw 를 부른다 */
})();
