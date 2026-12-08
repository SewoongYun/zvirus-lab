/* 좀비바이러스 연구실 — 19차 극중 장치: 낡은 휴대폰 · 카세트 녹음기 · MP3 플레이어 (board.js 다음, main.js 앞에 불러온다)
   마지막 장(5·6·7구역)에서 한 번씩, 사건 대화가 끝나면 장치가 화면 가득 뜬다. 장치의 버튼을 직접 눌러 '녹음된 목소리'를 듣는다.
   - 5구역 카세트 녹음기(12번 병상 밑): PLAY → 끝까지 감겨 있음 → REW 로 되감기 → PLAY. 어젯밤 02:03 병실 녹음
   - 6구역 휴대폰(피험자 12번의 것, 균사로 뒤덮임): [번호 없음] 전화가 울림 → 초록 통화 키. 음성 변조된 목소리가 "소장의 녹음기를 찾아라"
   - 7구역 MP3 플레이어(소장의 녹음기): ◀ ▶ 로 파일을 고르고 둥근 단추로 재생. 소장의 음성 메모 3개 (01:58 · 02:04 · 02:30)
   · 소리: 브라우저 음성 합성(한국어 목소리가 있으면 음높이를 낮춰 '변조') + 잡음(Web Audio). 한국어 목소리가 없으면 웅얼거리는 합성음.
     전체 소리를 끄면 자막만. 자막은 항상 나오고, 자막을 누르면 다음 줄로 넘어간다 (교실에서 소리 없이도 진행 가능)
   · 다 들은 장치: flags['md:tape'|'md:phone'|'md:mp3']. 현황판 아래 [녹음 다시 듣기]에서 다시 열 수 있다.
   · 결말 A 와 결말 직전 대사에 MP3 녹음이 이어진다 (story.js finale) */
(function(){
const ZV=window.ZV,$=s=>document.querySelector(s);
const S=()=>ZV.S.settings,FL=()=>ZV.G().flags;
const beep=n=>{try{ZV.AUDIO&&ZV.AUDIO.sfx(n);}catch(e){}};

/* ---------------- 픽셀 그림 도구 ---------------- */
let seed=1;const R=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const r=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const MOSS=['#26330f','#3c4b17','#55641f','#76822c','#a3a63e','#cdbf55'];
const RUST=['#3e1f0e','#5a2e14','#7a4020','#94582a'];
const BLOOD=['#4a0b07','#6e140c','#8f1d12'];
/* 둥근 얼룩: 가운데일수록 촘촘한 점 */
function blob(cx,cy,rad,cols,dens){let o='';for(let y=-rad;y<=rad;y++)for(let x=-rad;x<=rad;x++){const d=Math.hypot(x,y)/rad;if(d>1)continue;if(R()>dens*(1.05-d*.7))continue;o+=r(cx+x,cy+y,1,1,cols[Math.floor(R()*cols.length)]);}return o;}
/* 덩굴처럼 아래로 흘러내리는 균사 */
function drip(x,y,len,cols){let o='';for(let i=0;i<len;i++){o+=r(x,y+i,1,1,cols[Math.floor(R()*cols.length)]);if(R()<.3)x+=R()<.5?-1:1;}return o;}
const tx=(x,y,s,t,c,a)=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a||'middle'}" fill="${c}">${t}</text>`;

/* 휴대폰 (44×92): 밀어 올리는 옛날 휴대폰. 오른쪽 위부터 초록 균사가 화면을 덮어 내려온다 */
function phoneArt(){seed=12;let b='',t='';const K='#0d0b05',B='#c9b894',S1='#9d8a66',D='#6b5a3f',H='#e6dbbd';
 b+=r(3,1,38,90,K)+r(2,2,40,88,K)+r(1,3,42,86,K);
 b+=r(3,2,38,88,B)+r(2,3,40,86,B)+r(3,2,38,1,H)+r(2,3,1,86,H)+r(41,3,1,86,S1)+r(3,89,38,1,S1);
 b+=r(2,46,40,1,D)+r(2,47,40,1,H);
 b+=r(17,5,10,2,D)+r(18,5,8,1,K)+r(32,4,4,4,K)+r(33,5,2,2,'#3a6a8a');
 b+=r(5,9,34,35,K)+r(6,10,32,33,'#0c140e');
 b+=r(6,50,9,6,K)+r(7,51,7,4,'#2f7a32')+r(8,51,5,1,'#7ccf6a');
 b+=r(29,50,9,6,K)+r(30,51,7,4,'#a3301f')+r(31,51,5,1,'#e0705a');
 b+=r(17,49,10,8,K)+r(18,50,8,6,S1)+r(20,51,4,4,D)+r(21,52,2,1,H);
 b+=r(6,58,32,1,D);
 const L=['1','2','3','4','5','6','7','8','9','*','0','#'];
 for(let i=0;i<12;i++){const x=6+(i%3)*11,y=61+Math.floor(i/3)*7;b+=r(x,y,10,6,K)+r(x+1,y+1,8,4,H)+r(x+1,y+4,8,1,S1);b+=tx(x+5,y+4.2,3.4,L[i],'#4a3c28');}
 b+=blob(9,30,4,RUST,.55)+blob(37,70,5,RUST,.5)+blob(11,86,4,RUST,.55)+blob(5,52,3,RUST,.5)+blob(24,64,2,BLOOD,.6);
 t+=blob(36,13,8,MOSS,.8)+blob(41,27,6,MOSS,.75)+blob(27,8,4,MOSS,.65)+blob(42,41,5,MOSS,.7)+blob(3,63,4,MOSS,.55)+blob(41,80,4,MOSS,.6)+blob(30,20,3,MOSS,.55);
 t+=drip(33,18,14,MOSS)+drip(38,30,20,MOSS)+drip(29,12,9,MOSS);
 return{w:44,h:92,b,t};}

/* 카세트 녹음기 (60×100): 위는 스피커 망, 가운데는 테이프 창(재생하면 호박색 불), 아래는 단추 다섯 개 */
function tapeArt(){seed=5;let b='',t='';const K='#0d0b05',B='#4e4532',S1='#342e20',D='#1e1a12',H='#73674b';
 b+=r(2,0,56,100,K)+r(0,2,60,96,K)+r(2,2,56,96,B)+r(1,3,58,94,B)+r(2,2,56,1,H)+r(1,3,1,94,H)+r(58,3,1,94,S1)+r(2,97,56,1,S1);
 b+=r(6,6,48,38,K)+r(7,7,46,36,'#231e15');
 for(let y=9;y<41;y+=3)for(let x=9;x<52;x+=3)b+=r(x,y,2,2,R()<.1?'#5a5038':'#120f09');
 b+=r(6,47,48,7,S1)+r(7,48,18,5,K);
 [33,40,48].forEach(x=>{b+=r(x,48,5,5,K)+r(x+1,49,3,3,D)+r(x+1,49,1,1,H);});
 b+=r(6,57,48,26,K)+r(7,58,46,24,'#2a1606');
 b+=r(10,60,40,20,'#b47a2c')+r(10,60,40,1,'#e0aa52')+r(13,61,34,6,'#efd391')+tx(30,65.6,3.6,'12번 병상','#5a3410');
 b+=r(17,68,26,10,'#4a2a0c')+r(18,69,24,8,'#2a1606');
 const reel=(cx,cy)=>`<g class="reel">${r(cx-3,cy-1,7,3,'#e8c27a')+r(cx-1,cy-3,3,7,'#e8c27a')+r(cx-2,cy-2,5,5,'#c99a4a')+r(cx,cy,1,1,K)+r(cx-3,cy,1,1,K)+r(cx+3,cy,1,1,K)+r(cx,cy-3,1,1,K)+r(cx,cy+3,1,1,K)}</g>`;
 b+=reel(23,73)+reel(37,73);
 b+=r(6,84,48,2,S1);
 const N=['REC','PLAY','REW','F.F','STOP'];
 N.forEach((n,i)=>{const x=6+i*10;b+=tx(x+4.5,88.4,2.6,n,i?'#a9a07a':'#e0503a');b+=r(x,90,9,7,K)+r(x+1,91,7,5,i?H:'#c8301f')+r(x+1,95,7,1,i?S1:'#7a1a10')+r(x+2,91,5,1,i?'#9a8e6a':'#f07050');});
 b+=blob(48,20,6,RUST,.45)+blob(12,40,5,RUST,.4)+blob(50,78,4,RUST,.5)+blob(8,94,3,RUST,.5);
 t+=blob(44,64,5,BLOOD,.55)+drip(46,66,16,BLOOD)+drip(42,67,9,BLOOD)+blob(16,92,3,BLOOD,.55);
 t+=blob(3,10,4,MOSS,.6)+blob(57,30,4,MOSS,.55)+drip(57,33,12,MOSS);
 return{w:60,h:100,b,t};}

/* MP3 플레이어 (124×44): 알약 모양 몸체 + 파란 LCD + 둥근 재생 단추, 오른쪽에 빠진 뚜껑 */
function mp3Art(){seed=33;let b='',t='';const K='#0d0b05',B='#b9a27a',S1='#8a7452',D='#5c4a30',H='#dccaa0';
 const pill=(x0,x1,rl,rr,col,pad)=>{let o='';for(let y=pad;y<44-pad;y++){const dy=Math.abs(y-21.5),R0=20-pad;
  const il=rl?Math.round(R0-Math.sqrt(Math.max(0,R0*R0-dy*dy))):0,ir=rr?Math.round(R0-Math.sqrt(Math.max(0,R0*R0-dy*dy))):0;const w=(x1-x0)-il-ir;if(w>0)o+=r(x0+il,y,w,1,col);}return o;};
 b+=r(0,19,4,6,K)+r(1,20,2,4,D);
 b+=pill(2,98,1,1,K,1)+pill(3,97,1,1,B,2);
 b+=r(12,4,80,1,H)+r(10,39,82,1,S1);
 b+=r(9,13,18,18,K)+r(8,15,20,14,K)+r(10,14,16,16,D)+r(11,15,14,14,S1)+r(13,17,10,10,'#7a4a2a')+r(14,18,8,8,'#c27a4a')+r(14,18,8,1,'#e8a070');
 b+=r(16,19,1,6,'#3a1a0a')+r(17,20,1,4,'#3a1a0a')+r(18,21,1,2,'#3a1a0a');
 b+=r(35,9,54,26,K)+r(36,10,52,24,'#0a0c22');
 b+=r(90,11,7,9,K)+r(91,12,5,7,S1)+r(92,15,1,1,K)+r(93,14,1,3,K)+r(94,13,1,5,K);
 b+=r(90,24,7,9,K)+r(91,25,5,7,S1)+r(92,26,1,5,K)+r(93,27,1,3,K)+r(94,28,1,1,K);
 b+=r(98,15,8,14,K)+r(99,16,6,12,'#9a958a')+r(100,18,4,3,K)+r(100,23,4,3,K);
 b+=pill(107,123,0,1,K,1)+pill(107,122,0,1,S1,2)+r(107,3,1,38,K)+r(110,5,8,1,H);
 b+=blob(60,38,4,RUST,.5)+blob(20,35,4,RUST,.5)+blob(116,30,5,RUST,.5)+blob(80,6,3,RUST,.5)+blob(112,12,3,BLOOD,.5);
 t+=blob(40,5,4,MOSS,.7)+blob(52,4,5,MOSS,.75)+blob(66,5,4,MOSS,.7)+blob(80,4,3,MOSS,.6)+blob(28,7,3,MOSS,.6)+blob(97,10,3,MOSS,.6);
 t+=drip(45,8,7,MOSS)+drip(58,8,5,MOSS)+drip(70,7,6,MOSS)+drip(100,12,8,MOSS);
 return{w:124,h:44,b,t};}

/* ---------------- 목소리 ---------------- */
/* v: 누구 목소리인지. pitch·rate 는 음성 합성 값(낮을수록 굵고 기계적), f 는 웅얼거림 합성음의 기본 높이 */
const VO={
 mod:{n:'변조된 목소리',c:'#8fd0ff',pitch:.05,rate:.82,f:62},
 weak:{n:'12번 (녹음)',c:'#e3d6b0',pitch:.75,rate:.7,f:150},
 boss:{n:'한 소장 (녹음)',c:'#ffd84a',pitch:.3,rate:.82,f:92},
 memo:{n:'한 소장 (음성 메모)',c:'#ffd84a',pitch:.35,rate:.92,f:100}};
let KO=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices();KO=vs.find(v=>/^ko/i.test(v.lang))||null;}catch(e){KO=null;}}
if('speechSynthesis' in window){pickVoice();try{speechSynthesis.addEventListener('voiceschanged',pickVoice);}catch(e){}}
const soundOn=()=>S().sound!==false&&!!S().sound;
const vol=()=>S().vol==null?.6:S().vol;
const ctxOK=()=>{const A=ZV.AUDIO;return A&&A.ctx&&A.ctx.state==='running'&&A.G&&A.sfxOut;};
function hush(){try{if('speechSynthesis' in window)speechSynthesis.cancel();}catch(e){}}
/* 한국어 목소리가 없을 때: 글자 수만큼 낮게 웅얼거리는 소리 */
function babble(text,P,ms){if(!soundOn()||!ctxOK())return;const A=ZV.AUDIO,c=A.ctx;const n=[...text.replace(/[^가-힣a-zA-Z0-9]/g,'')].length;if(!n)return;
 const step=Math.min(.17,Math.max(.08,ms/1000/n));let t=c.currentTime+.05;
 for(let i=0;i<n;i++){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=P.f*(1+(R()-.5)*.3);
  f.type='bandpass';f.frequency.value=380+R()*1000;f.Q.value=2.6;o.connect(f);f.connect(g);g.connect(A.sfxOut);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+step*.9);o.start(t);o.stop(t+step+.02);
  t+=step*(R()<.14?1.9:1);}}
/* 잡음 깔개: 테이프 쉭쉭 · 전화 지직 · MP3 치직 */
let bed=null;
function bedOn(kind){bedOff();if(!soundOn()||!ctxOK())return;const A=ZV.AUDIO,c=A.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=A.G.noiseBuf;s.loop=true;f.type=kind==='tape'?'highpass':'bandpass';f.frequency.value=kind==='tape'?2600:kind==='mp3'?5200:1300;f.Q.value=.7;
 g.gain.value=kind==='mod'?.07:.045;s.connect(f);f.connect(g);g.connect(A.sfxOut);s.start();
 let lfo=null;if(kind==='mod'){lfo=c.createOscillator();const lg=c.createGain();lfo.frequency.value=7;lg.gain.value=.04;lfo.connect(lg);lg.connect(g.gain);lfo.start();}
 bed={s,lfo};}
function bedOff(){if(!bed)return;try{bed.s.stop();}catch(e){}try{bed.lfo&&bed.lfo.stop();}catch(e){}bed=null;}
/* 전화벨 · 되감기 소리 */
function ringTone(){if(!soundOn()||S().effects===false||!ctxOK())return;const A=ZV.AUDIO,c=A.ctx,t=c.currentTime+.02;
 [0,.2,.55,.75].forEach((d,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=i%2?660:880;o.connect(g);g.connect(A.sfxOut);
  g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.05,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+.18);o.start(t+d);o.stop(t+d+.2);});
 try{const ua=navigator.userActivation;if(S().effects!==false&&navigator.vibrate&&(!ua||ua.hasBeenActive))navigator.vibrate([180,90,180]);}catch(e){}}
function whirr(sec){if(!soundOn()||S().effects===false||!ctxOK())return;const A=ZV.AUDIO,c=A.ctx,t=c.currentTime+.02,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=A.G.noiseBuf;s.loop=true;f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(2600,t+sec);
 s.connect(f);f.connect(g);g.connect(A.sfxOut);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.1);g.gain.setValueAtTime(.12,t+sec-.1);g.gain.exponentialRampToValueAtTime(.0001,t+sec);s.start(t);s.stop(t+sec+.05);}

/* ---------------- 장치 화면 ---------------- */
let D=null,watch=null;
const pct=(v,of)=>(v/of*100).toFixed(2)+'%';
const box=(a,[x,y,w,h])=>`left:${pct(x,a.w)};top:${pct(y,a.h)};width:${pct(w,a.w)};height:${pct(h,a.h)}`;
function hint(t){const h=$('#dhint');if(h)h.innerHTML=t||'';}
function nextKey(k){document.querySelectorAll('#dvbox .dkey').forEach(b=>b.classList.toggle('next',b.dataset.k===k));}
function scr(html){const s=$('#dscr');if(s)s.innerHTML=html;}
function cls(c,on){const b=$('#dvbox');if(b)b.classList.toggle(c,!!on);}
function done(){const b=$('#dvClose');if(b){b.hidden=false;b.classList.add('pulse');}}
/* 자막 한 줄 */
function sub(l){const el=$('#dsub');if(!el)return;const P=l.v&&VO[l.v];
 el.querySelectorAll('.sl').forEach((e,i,a)=>{if(i<a.length-3)e.remove();else e.classList.add('old');});
 el.insertAdjacentHTML('beforeend',P?`<div class="sl"><b style="color:${P.c}">${P.n}</b><span>${l.t}</span></div>`:`<div class="sl nar"><span>${l.t}</span></div>`);}
/* 여러 줄을 차례로 재생. 자막을 누르면 다음 줄 */
function run(lines,fin){stopRun();let i=0,tok=0,tm=null,alive=true;
 const Rn={stop(){alive=false;clearTimeout(tm);hush();},next(){if(!alive)return;clearTimeout(tm);hush();step();}};
 function step(){if(!alive)return;if(!$('#devv')){Rn.stop();return;}
  if(i>=lines.length){alive=false;if(D&&D.run===Rn)D.run=null;fin&&fin();return;}
  const l=lines[i++],my=++tok,P=l.v&&VO[l.v];sub(l);if(l.sfx)beep(l.sfx);
  const est=Math.max(1700,[...l.t].length*(P?135/P.rate:85)+600);
  const go=ms=>{clearTimeout(tm);tm=setTimeout(()=>{if(my===tok)step();},ms);};
  if(P&&soundOn()){
   if(KO){try{const u=new SpeechSynthesisUtterance(l.t.replace(/[()]/g,''));u.voice=KO;u.lang=KO.lang;u.pitch=P.pitch;u.rate=P.rate;u.volume=Math.min(1,vol()+.15);
     u.onend=()=>{if(my===tok)go(450);};u.onerror=()=>{if(my===tok)go(est);};hush();speechSynthesis.speak(u);go(est+7000);}catch(e){go(est);}}
   else{babble(l.t,P,est-500);go(est);}}
  else go(est);}
 if(D)D.run=Rn;step();return Rn;}
function stopRun(){if(D&&D.run){D.run.stop();D.run=null;}hush();}

/* 장치별 줄거리 */
const PHONE_LINES=[
 {t:'(지지직……. 숨소리 같은 잡음이 이어진다.)'},
 {v:'mod',t:'……도진 연구원. 대답하지 마라. 듣기만 해.'},
 {v:'mod',t:'그 전화기의 주인은 피험자 12번이다. 이 연구동의 연구원이었지.'},
 {v:'mod',t:'소장은 지금 위층 기록을 지우고 있다. 남은 건 네가 모은 종이뿐이다.'},
 {v:'mod',t:'합성실에 소장의 녹음기가 있다. 그 사람은 뭐든 녹음해 두는 버릇이 있거든.'},
 {v:'mod',t:'……기록을 태우지 마라.'},
 {t:'(뚝. 통화가 끊겼다.)',sfx:'deny'}];
const TAPE_LINES=[
 {t:'(지지직— 늘어진 테이프가 돌아간다. 카운터 02:03)'},
 {v:'weak',t:'……소장님, 열이 안 떨어져요. 손끝이…… 까맣게 변하고 있어요.'},
 {v:'boss',t:'괜찮네. 곧 이송할 걸세. 결박을 풀어 주지.'},
 {t:'(철컥— 결박 장치가 풀리는 소리.)',sfx:'key'},
 {v:'weak',t:'고맙습니다……. 그런데 이송은 어디로…….'},
 {v:'boss',t:'……5분이면 충분하네.'},
 {t:'(발소리가 멀어지고, 문이 닫힌다. 한참 동안 숨소리만 남는다.)',sfx:'door'},
 {v:'weak',t:'……소장님? ……문이, 안 열려요.'},
 {t:'(테이프가 끝났다.)'}];
const FILES=[
 {n:'REC_0158',tm:'01:58',lines:[{v:'memo',t:'H-12 투여 사흘째. 피험자 12번, 체온 41도. 반응이 예상보다 빠르다.'},{v:'memo',t:'……공식 기록에는 남기지 말 것.'}]},
 {n:'REC_0204',tm:'02:04',lines:[{v:'memo',t:'이송은 없다. 결박을 풀고, 5분 뒤에 봉쇄한다.'},{v:'memo',t:'사고로 처리한다. 경보는…… 늦게 울려도 상관없다.'}]},
 {n:'REC_0230',tm:'02:30',lines:[{v:'memo',t:'임상 기록 1301번부터 1346번까지 지워.'},{v:'memo',t:'해독제만 완성되면 나머지는 소각한다. 결과가 모든 것을 증명할 테니까.'}]}];

const DEVS={
 tape:{name:'카세트 녹음기',sub:'12번 병상 밑 · 녹음 단추가 눌린 채였다',art:tapeArt,
  scr:[7,48,18,5],glass:[7,58,46,24],
  keys:{rec:[6,90,9,7,'녹음'],play:[16,90,9,7,'재생'],rew:[26,90,9,7,'되감기'],ff:[36,90,9,7,'빨리 감기'],stop:[46,90,9,7,'정지']},
  enter(d){d.st='end';scr('<b>END</b>');hint('PLAY(재생)를 눌러 보세요.');nextKey('play');},
  key(d,k){
   if(d.st==='rew')return;
   if(k==='rec'){sub({t:'(녹음 단추가 빡빡하게 눌려 있다. 고장 난 것 같다.)'});return;}
   if(k==='ff'){sub({t:'(빨리 감기 단추가 헛돈다.)'});return;}
   if(k==='stop'){if(d.st==='play'){stopRun();bedOff();cls('playing',0);d.st='ready';scr('<b>02:03</b>');hint('멈췄다. 처음부터 들으려면 PLAY.');nextKey('play');}return;}
   if(k==='play'){
    if(d.st==='end'||d.st==='needrew'){beep('static');sub({t:'(쉬익—. 테이프가 끝까지 감겨 있다. 아무 소리도 나지 않는다.)'});d.st='needrew';hint('REW(되감기)로 테이프를 처음으로 되감으세요.');nextKey('rew');return;}
    if(d.st==='ready'||d.st==='done'){d.st='play';cls('playing',1);nextKey(null);hint('듣는 중… (자막을 누르면 다음 줄)');bedOn('tape');
     let s=123;const cnt=setInterval(()=>{if(!$('#devv')||d.st!=='play'){clearInterval(cnt);return;}s++;scr(`<b>0${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</b>`);},1000);
     run(TAPE_LINES,()=>{bedOff();cls('playing',0);d.st='done';FL()['md:tape']=1;ZV.save();scr('<b>END</b>');hint('테이프가 끝났다.');nextKey(null);done();});}
    return;}
   if(k==='rew'){if(d.st==='play')return;d.st='rew';cls('rew',1);nextKey(null);hint('되감는 중…');whirr(1.6);let s=167;
    const t=setInterval(()=>{s-=3;scr(`<b>0${Math.floor(s/60)}:${String(Math.max(0,s%60)).padStart(2,'0')}</b>`);},60);
    setTimeout(()=>{clearInterval(t);if(!D||D!==d)return;cls('rew',0);d.st='ready';scr('<b>02:03</b>');beep('key');hint('되감기 끝. PLAY를 누르세요.');nextKey('play');},1600);}}},
 phone:{name:'낡은 휴대폰',sub:'서버 랙 밑 · 초록 균사로 뒤덮여 있다',art:phoneArt,
  scr:[6,10,32,33],
  keys:{call:[6,50,9,6,'통화'],end:[29,50,9,6,'종료'],pad:[17,49,10,8,'가운데 단추']},
  enter(d){d.st='ring';cls('ringing',1);scr('<i class="blink">수신 중</i><b>번호 없음</b><span>☎ ))) </span>');hint('초록색 통화 키를 누르세요.');nextKey('call');
   ringTone();d.ring=setInterval(()=>{if(!$('#devv')||d.st!=='ring'){clearInterval(d.ring);return;}ringTone();},1900);},
  key(d,k){
   if(k==='call'&&d.st==='ring'){clearInterval(d.ring);cls('ringing',0);d.st='talk';nextKey(null);hint('통화 중… (자막을 누르면 다음 줄)');bedOn('mod');beep('key');
    const t0=Date.now();const tick=()=>{if(!$('#devv')||d.st!=='talk')return;const s=Math.floor((Date.now()-t0)/1000);scr(`<i>통화 중</i><b>번호 없음</b><span>00:${String(s).padStart(2,'0')}</span>`);setTimeout(tick,500);};tick();
    run(PHONE_LINES,()=>{bedOff();d.st='end';FL()['md:phone']=1;ZV.save();
     scr('<i>통화 종료</i><small>보낸 문자 · 01:52</small><span class="msg">주사 맞았어. 소장님이 괜찮대. 내일 봐.</span>');hint('통화가 끊겼다. 화면에 마지막으로 보낸 문자가 남아 있다.');done();});return;}
   if(k==='end'){sub({t:d.st==='ring'?'(종료 키가 눌리지 않는다. 진동이 멈추지 않는다.)':d.st==='talk'?'(……끊지 말고 들어 보자.)':'(화면이 꺼지지 않는다.)'});return;}
   if(k==='pad'&&d.st==='end'){sub({t:'(부재중 전화 12통. 모두 같은 이름 — "엄마".)'});}}},
 mp3:{name:'MP3 플레이어',sub:'합성실 작업대 밑 · 소장이 늘 들고 다니던 녹음기',art:mp3Art,
  scr:[36,10,52,24],
  keys:{play:[8,13,20,18,'재생'],prev:[88,8,11,14,'이전 파일'],next:[88,22,11,14,'다음 파일']},
  enter(d){d.st='idle';d.i=0;d.heard={};this.draw(d);hint('◀ ▶ 로 파일을 고르고, 왼쪽 둥근 단추로 재생하세요.');nextKey('play');},
  draw(d){const F=FILES[d.i];scr(`<small>DIGITAL MP3 PLAYER</small><b class="band">${d.st==='play'?'♪ 재생 중':'▶ '+(d.i+1)+'/'+FILES.length}  ${F.n}</b><small>${F.tm} · WMA · REC ${FILES.map((f,j)=>d.heard[j]?'■':'□').join('')}</small>`);},
  key(d,k){
   if(k==='prev'||k==='next'){if(d.st==='play')return;d.i=(d.i+(k==='next'?1:FILES.length-1))%FILES.length;this.draw(d);nextKey('play');return;}
   if(k==='play'){
    if(d.st==='play'){stopRun();bedOff();d.st='idle';cls('playing',0);this.draw(d);hint('멈췄다.');return;}
    d.st='play';cls('playing',1);this.draw(d);nextKey(null);hint('듣는 중… (자막을 누르면 다음 줄)');bedOn('mp3');sub({t:`(${FILES[d.i].n}.WMA · 녹음 시각 ${FILES[d.i].tm})`});
    run(FILES[d.i].lines,()=>{bedOff();cls('playing',0);d.heard[d.i]=1;d.st='idle';FL()['md:mp3']=1;ZV.save();
     const left=FILES.findIndex((f,j)=>!d.heard[j]);if(left>=0){d.i=left;hint('다른 파일도 들어 보자. (◀ ▶ 로 고르기)');nextKey('play');}else{hint('녹음 파일 세 개를 모두 들었다.');nextKey(null);}
     this.draw(d);done();});}}}};

ZV.devOpen=function(id,o){const C=DEVS[id];if(!C)return;close(true);o=o||{};ZV.AUDIO&&ZV.AUDIO.unlock&&soundOn()&&ZV.AUDIO.unlock();
 const a=C.art(),keys=Object.entries(C.keys).map(([k,v])=>`<button class="dkey" data-act="devKey" data-k="${k}" style="${box(a,v)}" aria-label="${v[4]}" title="${v[4]}"></button>`).join('');
 $('#ov').innerHTML=`<div class="ov devv" id="devv"><div class="dvw">
  <div class="dvt"><b>${C.name}</b><i>${C.sub}</i></div>
  <div class="dvbox ${id}" id="dvbox" style="aspect-ratio:${a.w}/${a.h}"><svg class="dart" viewBox="0 0 ${a.w} ${a.h}" shape-rendering="crispEdges">${a.b}</svg>
   ${C.glass?`<i class="dglass" style="${box(a,C.glass)}"></i>`:''}<div class="dscr" id="dscr" style="${box(a,C.scr)}"></div>
   <svg class="dtop" viewBox="0 0 ${a.w} ${a.h}" shape-rendering="crispEdges">${a.t}</svg>${keys}</div>
  <div class="dsub" id="dsub" data-act="devSkip" aria-live="polite"></div>
  <p class="dhint" id="dhint"></p>
  <div class="dvbar"><button class="btn" data-act="devClose" id="dvClose" hidden>${o.back?'현황판으로':'내려놓기'}</button></div>
  ${!soundOn()?'<p class="small dnote">소리가 꺼져 있어요. 자막으로 들려요. (MENU에서 소리를 켜면 목소리가 들려요)</p>':''}</div></div>`;
 D={id,C,o,st:'',run:null};C.enter(D);
 if(o.replay&&FL()['md:'+id])done();
 clearInterval(watch);watch=setInterval(()=>{if(!$('#devv')){close(true);}},600);};
function close(silent){clearInterval(watch);if(D){clearInterval(D.ring);stopRun();}bedOff();const d=D;D=null;
 if(silent||!d)return;$('#ov').innerHTML='';
 if(d.o.back){ZV.boardOpen&&ZV.boardOpen();return;}
 if(d.o.after)ZV.dialog(typeof d.o.after==='function'?d.o.after():d.o.after,()=>{ZV.evCheck&&ZV.evCheck('solved');});}
Object.assign(ZV.BACT,{
 devKey:t=>{if(!D)return;beep('key');const b=t;b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');D.C.key.call(D.C,D,t.dataset.k);},
 devSkip:()=>{if(D&&D.run)D.run.next();},
 devClose:()=>close(false),
 devReplay:t=>ZV.devOpen(t.dataset.d,{replay:true,back:true})});
/* 현황판 아래: 들은 녹음을 다시 듣기 */
ZV.devRow=function(){const L=[['tape','카세트'],['phone','휴대폰'],['mp3','MP3']].filter(([k])=>FL()['md:'+k]);if(!L.length)return'';
 return `<div class="bdrec"><span>녹음 다시 듣기</span>${L.map(([k,n])=>`<button class="btn ghost sm" data-act="devReplay" data-d="${k}">${n}</button>`).join('')}</div>`;};

/* ---------------- 이야기에 넣기 (마지막 장) ----------------
   사건(evs) 끝에 덧붙여서 기존 사건 번호(flags 'ev:s5:1' 등)는 그대로 둔다. dev: 대화가 끝나면 열 장치, after: 장치를 내려놓은 뒤 대화 */
const ST=id=>ZV.STAGES.find(s=>s.id===id);
const add=(id,ev)=>{const s=ST(id);if(s){s.evs=s.evs||[];s.evs.push(ev);}};
add('s5',{when:'solved3',fx:'glitch',sfx:'static',dev:'tape',
 lines:['어둠 속에서 철컥— 하는 소리. 12번 병상 밑에서 빨간 불빛이 깜빡인다.','낡은 카세트 녹음기다. 녹음 단추가 눌린 채, 테이프가 끝까지 돌아가 있다.',['dojin','밤새 녹음이 되고 있었던 건가……. 되감아서 들어 보자.']],
 after:[['dojin','……"5분이면 충분하네".'],['dojin','결박을 풀어 주고, 5분 뒤에 문을 잠갔어. 12번은 처음부터 문 안쪽에 남겨질 사람이었던 거야.'],['dojin','(테이프는 가방에 넣어 두자.)']]});
add('s6',{when:'solved4',fx:'glitch',sfx:'static',dev:'phone',
 lines:['……드르르르. 어딘가에서 진동 소리가 난다.','서버 랙 밑, 초록 균사가 뒤덮은 낡은 휴대폰이 떨고 있다. 화면에는 [번호 없음].',['dojin','이 층에 전화가 터질 리가 없는데……. 받아 볼까.']],
 after:[['dojin','……끊겼어. 목소리를 일부러 바꿨군. 누구지?'],['dojin','12번의 휴대폰……. 균사가 이렇게 번졌다는 건, 이 사람은 지금…….'],['dojin','(합성실에 소장님의 녹음기가 있다고 했지.)']]});
add('s7',{when:'solved1',fx:'glitch',sfx:'static',dev:'mp3',
 lines:['합성 탱크 옆 작업대 밑에서 작은 불빛이 깜빡인다.','균사가 엉겨 붙은 MP3 플레이어. 소장님이 회의 때마다 꺼내 들던 그 녹음기다.',['dojin','녹음 파일이 세 개……. 전부 어젯밤 시각이야.']],
 after:()=>[['dojin','……소장님 목소리야. "5분 뒤에 봉쇄한다. 사고로 처리한다."'],
  ...(FL()['ch:kang']!=='tell'?[['kang','……들었나. 아까 그 전화, 나였다. 목소리를 바꾼 건 미안하다. 경비실 회선도 통제실이 듣거든.'],['kang','그 녹음기는 소장이 늘 들고 다니던 거다. 절대 놓치지 마라.'],['dojin','반장님이었군요…….']]
   :[['dojin','(휴대폰의 그 목소리……. 말투가 강 반장과 닮았어. 경비실 회선은 끊겼다던데.)']]),
  ['dojin','(이건 종이보다 무거운 증거야. 마지막 자물쇠를 풀자.)']]});
})();
