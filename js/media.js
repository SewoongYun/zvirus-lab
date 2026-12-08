/* 좀비바이러스 연구실 — 19차 극중 장치: 낡은 휴대폰 · 카세트 녹음기 · MP3 플레이어 (devart.js 다음, main.js 앞에 불러온다)
   마지막 장(5·6·7구역)에서 한 번씩, 사건 대화가 끝나면 장치가 화면 가득 뜬다. 장치의 버튼을 직접 눌러 '녹음된 목소리'를 듣는다.
   - 5구역 카세트 녹음기(12번 병상 밑): PLAY → 끝까지 감겨 있음 → REW 로 되감기 → PLAY. 어젯밤 02:03 병실 녹음
   - 6구역 휴대폰(피험자 12번의 것, 균사로 뒤덮임): [번호 없음] 전화가 울림 → 초록 통화 키. 음성 변조된 목소리가 "소장의 녹음기를 찾아라"
   - 7구역 MP3 플레이어(소장의 녹음기): ◀ ▶ 로 파일을 고르고 둥근 단추로 재생. 소장의 음성 메모 3개 (01:58 · 02:04 · 02:30)
   · 그림(20차): js/devart.js 가 캔버스에 직접 칠한 픽셀 그림. 단추·화면 자리는 아래 DEVS 의 칸 좌표.
   · 목소리(20차) — MENU ▸ 소리 들어 보기 에서 고른다 (settings.dvoice):
       ① 실제 녹음 파일이 있으면 그것 (media/voice/list.json 에 적힌 파일. 대본은 media/voice/녹음 대본.txt)
       ② 'mur' 녹음 느낌(기본): 자막의 글자(모음·받침)를 따라가는 웅얼거림. 낡은 테이프·전화기 너머 목소리처럼 들리게 만든 합성음. 어느 휴대폰에서나 똑같다
       ③ 'tts' 읽어 주기: 기기에 들어 있는 한국어 음성(19차 방식). 19차는 음높이를 0.05까지 낮춰 기계음이 됐다 → 자연스러운 범위(0.55~1.05)로
       ④ 'off' 자막만
     전체 소리를 끄면 자막만. 자막은 항상 나오고, 자막을 누르면 다음 줄로 넘어간다 (교실에서 소리 없이도 진행 가능)
   · 다 들은 장치: flags['md:tape'|'md:phone'|'md:mp3']. 현황판 아래 [녹음 다시 듣기]에서 다시 열 수 있다.
   · 결말 A 와 결말 직전 대사에 MP3 녹음이 이어진다 (story.js finale) */
(function(){
const ZV=window.ZV,$=s=>document.querySelector(s);
/* '소리 들어 보기'에서 장치를 열어 볼 때(o.lab)는 진행 기록(flags)을 건드리지 않는다 — 이야기에서 아직 못 찾은 녹음이 '들은 것'으로 남으면 안 되므로 */
const LABF={};
const S=()=>ZV.S.settings,FL=()=>{if(D&&D.o&&D.o.lab)return LABF;try{return ZV.G().flags;}catch(e){return LABF;}};
const beep=n=>{try{ZV.AUDIO&&ZV.AUDIO.sfx(n);}catch(e){}};
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};

/* ---------------- 목소리 ---------------- */
/* f: 목소리 높이(Hz) · rate: 말 빠르기 · fk: 입 모양(모음) 높이 배율 · hp/lp: 낡은 스피커처럼 깎는 범위 · ring: 음성 변조기 · wow: 테이프 떨림
   tp/tr: '읽어 주기'(기기 음성)의 음높이·빠르기 · rr: 실제 녹음 파일의 재생 속도(변조된 목소리는 느리고 낮게) */
const VO={
 mod:{n:'변조된 목소리',c:'#8fd0ff',f:70,rate:.82,fk:.9,hp:340,lp:2400,tilt:1250,ring:54,g:1.6,tp:.55,tr:.85,rr:.86,bed:'mod'},
 weak:{n:'12번 (녹음)',c:'#e3d6b0',f:168,rate:.7,fk:1.15,hp:300,lp:3000,tilt:1700,wow:1,g:.8,tp:1.05,tr:.8,bed:'tape'},
 boss:{n:'한 소장 (녹음)',c:'#ffd84a',f:98,rate:.82,fk:1,hp:280,lp:3000,tilt:1500,wow:1,g:1,tp:.7,tr:.88,bed:'tape'},
 memo:{n:'한 소장 (음성 메모)',c:'#ffd84a',f:104,rate:.92,fk:1,hp:190,lp:3800,tilt:1600,g:1,tp:.75,tr:.95,bed:'mp3'}};
const vmode=()=>S().dvoice||'mur';
const soundOn=()=>S().sound!==false&&!!S().sound;
const vol=()=>S().vol==null?.6:S().vol;
const ctxOK=()=>{const A=ZV.AUDIO;return A&&A.ctx&&A.ctx.state==='running'&&A.G&&A.sfxOut;};
/* 기기 음성 고르기: 자연스러운(신경망·온라인) 목소리를 먼저, 남자 목소리가 따로 있으면 소장·변조 목소리에 쓴다 */
let KO=null,KOM=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang));
  const sc=v=>(/natural|neural|premium|enhanced/i.test(v.name)?4:0)+(/google|online|siri/i.test(v.name)?2:0);vs.sort((a,b)=>sc(b)-sc(a));
  KO=vs[0]||null;KOM=vs.find(v=>/injoon|hyunsu|bongjin|gookmin|minsu|남성|남자|\bmale/i.test(v.name))||null;}catch(e){KO=null;KOM=null;}}
if('speechSynthesis' in window){pickVoice();try{speechSynthesis.addEventListener('voiceschanged',pickVoice);}catch(e){}}
let cur=null;
function hush(){try{if('speechSynthesis' in window)speechSynthesis.cancel();}catch(e){}if(cur){try{cur.stop();}catch(e){}cur=null;}}
function tts(text,P,onend,onerr){const male=KOM&&P!==VO.weak,v=male?KOM:KO,u=new SpeechSynthesisUtterance(text.replace(/[()]/g,''));
 u.voice=v;u.lang=v.lang;u.pitch=Math.min(1.2,P.tp+(male?.25:0));u.rate=P.tr;u.volume=Math.min(1,vol()+.15);u.onend=onend;u.onerror=onerr;try{speechSynthesis.cancel();}catch(e){}speechSynthesis.speak(u);}

/* 낡은 스피커를 거친 소리로 만드는 길 (웅얼거림·실제 녹음 파일이 함께 쓴다) */
function chain(c,P,dest){const hp=c.createBiquadFilter(),lp=c.createBiquadFilter(),out=c.createGain(),live=[];hp.type='highpass';hp.frequency.value=P.hp;lp.type='lowpass';lp.frequency.value=P.lp;lp.Q.value=.9;hp.connect(lp);out.gain.value=1;
 if(P.ring){const rm=c.createGain(),ro=c.createOscillator(),rg=c.createGain();rm.gain.value=.55;ro.frequency.value=P.ring;rg.gain.value=.45;ro.connect(rg);rg.connect(rm.gain);ro.start();live.push(ro);lp.connect(rm);rm.connect(out);}else lp.connect(out);
 out.connect(dest);return{in:hp,out,live};}

/* ── 녹음 느낌(웅얼거림): 자막 글자를 한 글자씩 풀어서(초성·모음·받침) 그 모음의 입 모양으로 소리를 낸다.
      말은 알아들을 수 없지만 길이·끊김·억양이 자막과 맞아서 '잡음 낀 녹음'처럼 들린다 ── */
const VF=[[800,1300],[620,1850],[800,1300],[620,1850],[600,1000],[500,1950],[600,1000],[500,1950],[450,820],[780,1250],[620,1850],[480,1800],[450,820],[350,900],[600,1000],[500,1950],[320,2100],[350,900],[400,1400],[330,2100],[300,2300]];
const STOPC=new Set([0,1,3,4,7,8,12,13,14,15,16,17]),FRIC=new Set([9,10,18]),CUTJ=new Set([1,2,3,7,17,18,19,22,23,24,25,26]);
function plan(text,P){const out=[];let t=0;const base=.155/P.rate;
 for(const ch of text){const c=ch.charCodeAt(0);
  if(c>=0xAC00&&c<=0xD7A3){const k=c-0xAC00,cho=Math.floor(k/588),jung=Math.floor((k%588)/28),jong=k%28,d=base*(.85+R()*.35)*(jong?1.12:1);
   out.push({t,d,v:VF[jung],on:STOPC.has(cho)?'p':FRIC.has(cho)?'f':cho===11?'v':'n',s:cho===9||cho===10,cut:CUTJ.has(jong)});t+=d;}
  else if(/[0-9a-zA-Z]/.test(ch)){const d=base*(.9+R()*.3);out.push({t,d,v:[560,1350],on:'n'});t+=d;}
  else if(ch==='…'||ch==='—'){if(out.length)out[out.length-1].pe=1;t+=.3;}
  else if(ch==='.'||ch==='?'||ch==='!'){if(out.length){out[out.length-1].pe=1;if(ch==='?')out[out.length-1].q=1;}t+=.26;}
  else if(ch===','){if(out.length)out[out.length-1].pe=1;t+=.17;}
  else if(ch===' ')t+=.045;}
 if(out.length)out[out.length-1].pe=1;return{syl:out,dur:t};}
function murmur(c,dest,nbuf,text,P,t0){const pl=plan(text,P),n=pl.syl.length;if(!n)return{dur:pl.dur,stop(){}};
 const o=c.createOscillator(),tilt=c.createBiquadFilter(),amp=c.createGain(),sum=c.createGain(),ch=chain(c,P,dest),live=[o];
 o.type='sawtooth';o.frequency.value=P.f;tilt.type='lowpass';tilt.frequency.value=P.tilt;tilt.Q.value=.5;amp.gain.value=0;o.connect(tilt);tilt.connect(amp);
 const F=[[700,4.5,2.6],[1300,7,2.2],[2700*P.fk,5,.6]].map(([f,q,g])=>{const b=c.createBiquadFilter(),bg=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;bg.gain.value=g;amp.connect(b);b.connect(bg);bg.connect(sum);return b;});
 const ns=c.createBufferSource(),nf=c.createBiquadFilter(),ng=c.createGain();ns.buffer=nbuf;ns.loop=true;nf.type='bandpass';nf.frequency.value=3200;nf.Q.value=.8;ng.gain.value=0;ns.connect(nf);nf.connect(ng);ng.connect(sum);live.push(ns);
 sum.gain.value=.5*(P.g||1);sum.connect(ch.in);
 const lf=(hz,cents)=>{const l=c.createOscillator(),g=c.createGain();l.frequency.value=hz;g.gain.value=cents;l.connect(g);g.connect(o.detune);l.start(t0);live.push(l);};
 lf(5.3,14);if(P.wow){lf(.7,22);lf(8.6,7);}
 pl.syl.forEach((s,i)=>{const t=t0+s.t,e=t+s.d,pos=i/Math.max(1,n-1),g=amp.gain;
  let f=P.f*(1.1-.2*pos)*(1+(R()-.5)*.07);if(s.q)f*=1.28;o.frequency.setTargetAtTime(f,t,.03);
  F[0].frequency.setTargetAtTime(s.v[0]*P.fk,t,.022);F[1].frequency.setTargetAtTime(s.v[1]*P.fk,t,.022);
  const pk=.72+R()*.28;let on=0;
  if(s.on==='p'){on=.03;g.setTargetAtTime(0,Math.max(t0,t-.006),.006);ng.gain.setValueAtTime(0,t+.01);ng.gain.linearRampToValueAtTime(.22,t+.016);ng.gain.linearRampToValueAtTime(0,t+.04);nf.frequency.setValueAtTime(2400,t);}
  else if(s.on==='f'){on=.055;g.setTargetAtTime(0,Math.max(t0,t-.006),.008);nf.frequency.setValueAtTime(s.s?5200:1700,t);ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(s.s?.3:.14,t+.03);ng.gain.linearRampToValueAtTime(0,t+.075);}
  g.setTargetAtTime(pk,t+on,.016);
  if(s.cut||s.pe)g.setTargetAtTime(0,e-.05,.016);else g.setTargetAtTime(pk*.5,e-.04,.02);});
 const end=t0+pl.dur+.35;amp.gain.setTargetAtTime(0,t0+pl.dur,.03);live.forEach((x,i)=>{if(i<2)x.start(t0);x.stop(end);});ch.live.forEach(x=>x.stop(end));
 return{dur:pl.dur,stop(){try{const now=c.currentTime;ch.out.gain.setTargetAtTime(0,now,.02);live.concat(ch.live).forEach(x=>{try{x.stop(now+.12);}catch(e){}});}catch(e){}}};}
ZV._murmur=murmur;ZV._VO=VO;

/* ── 실제 녹음 파일(선택): media/voice/list.json 에 ["t1.m4a","p1.mp3",…] 처럼 적어 두면 그 줄은 녹음이 나온다 ── */
const REC={url:{},buf:{},st:0};
function recDecode(){if(!ctxOK())return;Object.entries(REC.url).forEach(([id,u])=>{if(REC.buf[id]!==undefined)return;REC.buf[id]=null;
  fetch(u).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,no)=>ZV.AUDIO.ctx.decodeAudioData(a,ok,no))).then(b=>{REC.buf[id]=b;}).catch(()=>{});});}
function recLoad(){if(REC.st){recDecode();return;}REC.st=1;
 fetch('media/voice/list.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(L=>{(Array.isArray(L)?L:[]).forEach(nm=>{const m=/^([a-z0-9]+)\.(mp3|m4a|wav|ogg|webm|aac)$/i.exec(String(nm));if(m)REC.url[m[1].toLowerCase()]='media/voice/'+m[0];});recDecode();}).catch(()=>{});}
function playRec(buf,P){const A=ZV.AUDIO,c=A.ctx,s=c.createBufferSource(),g=c.createGain(),ch=chain(c,P,A.sfxOut),rr=P.rr||1;g.gain.value=1.5;s.buffer=buf;s.playbackRate.value=rr;s.connect(g);g.connect(ch.in);s.start(c.currentTime+.05);
 return{dur:buf.duration/rr,stop(){try{const now=c.currentTime;ch.out.gain.setTargetAtTime(0,now,.02);s.stop(now+.12);ch.live.forEach(x=>x.stop(now+.12));}catch(e){}}};}
/* 한 줄을 소리 내어 들려준다. next(ms): ms 뒤에 다음 줄로. est: 소리 없이 자막만 읽을 때 걸리는 시간 */
function voice(l,P,est,next,same){const m=vmode();if(!soundOn()||m==='off'){next(est);return;}
 const b=l.id&&REC.buf[l.id];
 if(b&&ctxOK()){cur=playRec(b,P);next(cur.dur*1000+500);return;}
 if(m==='tts'&&KO){try{tts(l.t,P,()=>{if(same())next(450);},()=>{if(same())next(est);});next(est*1.5+2500);}catch(e){next(est);}return;}
 if(ctxOK()){const A=ZV.AUDIO;cur=murmur(A.ctx,A.sfxOut,A.G.noiseBuf,l.t,P,A.ctx.currentTime+.06);next(Math.max(1500,cur.dur*1000+520));return;}
 next(est);}

/* 잡음 깔개: 테이프 쉭쉭(+낮은 웅 소리) · 전화 지직 · MP3 치직 */
let bed=null;
function bedOn(kind){bedOff();if(!soundOn()||!ctxOK())return;const A=ZV.AUDIO,c=A.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),live=[s];
 s.buffer=A.G.noiseBuf;s.loop=true;f.type=kind==='tape'?'highpass':'bandpass';f.frequency.value=kind==='tape'?2600:kind==='mp3'?5200:1300;f.Q.value=.7;
 g.gain.value=kind==='mod'?.06:.04;s.connect(f);f.connect(g);g.connect(A.sfxOut);s.start();
 if(kind==='mod'){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=7;lg.gain.value=.035;l.connect(lg);lg.connect(g.gain);l.start();live.push(l);}
 if(kind==='tape'){const h=c.createOscillator(),hg=c.createGain();h.type='triangle';h.frequency.value=60;hg.gain.value=.05;h.connect(hg);hg.connect(A.sfxOut);h.start();live.push(h);
  const l=c.createOscillator(),lg=c.createGain();l.frequency.value=1.1;lg.gain.value=.012;l.connect(lg);lg.connect(g.gain);l.start();live.push(l);}
 bed={live};}
function bedOff(){if(!bed)return;bed.live.forEach(x=>{try{x.stop();}catch(e){}});bed=null;}
/* 휴대폰 진동(드르르— 드르르—) · 되감기 소리 */
function ringTone(){try{const ua=navigator.userActivation;if(S().effects!==false&&navigator.vibrate&&(!ua||ua.hasBeenActive))navigator.vibrate([420,160,420]);}catch(e){}
 if(!soundOn()||S().effects===false||!ctxOK())return;const A=ZV.AUDIO,c=A.ctx,t=c.currentTime+.02,out=A.sfxBusOf?A.sfxBusOf():A.sfxOut;
 [0,.58].forEach(d=>{const o=c.createOscillator(),o2=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),am=c.createOscillator(),ag=c.createGain();
  o.type='sawtooth';o.frequency.value=168+R()*8;o2.type='square';o2.frequency.value=84;f.type='lowpass';f.frequency.value=950;f.Q.value=1.4;o.connect(f);o2.connect(f);f.connect(g);g.connect(out);
  am.frequency.value=27;ag.gain.value=.05;am.connect(ag);ag.connect(g.gain);
  g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.1,t+d+.03);g.gain.setValueAtTime(.1,t+d+.38);g.gain.exponentialRampToValueAtTime(.0001,t+d+.44);
  [o,o2,am].forEach(x=>{x.start(t+d);x.stop(t+d+.48);});
  const s=c.createBufferSource(),bf=c.createBiquadFilter(),bg=c.createGain();s.buffer=A.G.noiseBuf;s.loop=true;bf.type='bandpass';bf.frequency.value=2100;bf.Q.value=2.5;s.connect(bf);bf.connect(bg);bg.connect(out);
  bg.gain.setValueAtTime(.0001,t+d);bg.gain.exponentialRampToValueAtTime(.035,t+d+.03);bg.gain.setValueAtTime(.035,t+d+.38);bg.gain.exponentialRampToValueAtTime(.0001,t+d+.44);s.start(t+d);s.stop(t+d+.48);});}
function whirr(sec){if(!soundOn()||S().effects===false||!ctxOK())return;const A=ZV.AUDIO,c=A.ctx,t=c.currentTime+.02,out=A.sfxBusOf?A.sfxBusOf():A.sfxOut,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=A.G.noiseBuf;s.loop=true;f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(2600,t+sec);
 s.connect(f);f.connect(g);g.connect(out);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.1,t+.1);g.gain.setValueAtTime(.1,t+sec-.1);g.gain.exponentialRampToValueAtTime(.0001,t+sec);s.start(t);s.stop(t+sec+.05);
 const o=c.createOscillator(),of=c.createBiquadFilter(),og=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(230,t+sec*.8);of.type='lowpass';of.frequency.value=700;o.connect(of);of.connect(og);og.connect(out);
 og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.07,t+.12);og.gain.setValueAtTime(.07,t+sec-.15);og.gain.exponentialRampToValueAtTime(.0001,t+sec);o.start(t);o.stop(t+sec+.05);}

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
  if(P)voice(l,P,est,go,()=>my===tok);else go(est);}
 if(D)D.run=Rn;step();return Rn;}
function stopRun(){if(D&&D.run){D.run.stop();D.run=null;}hush();}

/* 장치별 줄거리 */
const PHONE_LINES=[
 {t:'(지지직……. 숨소리 같은 잡음이 이어진다.)'},
 {id:'p1',v:'mod',t:'……도진 연구원. 대답하지 마라. 듣기만 해.'},
 {id:'p2',v:'mod',t:'그 전화기의 주인은 피험자 12번이다. 이 연구동의 연구원이었지.'},
 {id:'p3',v:'mod',t:'소장은 지금 위층 기록을 지우고 있다. 남은 건 네가 모은 종이뿐이다.'},
 {id:'p4',v:'mod',t:'합성실에 소장의 녹음기가 있다. 그 사람은 뭐든 녹음해 두는 버릇이 있거든.'},
 {id:'p5',v:'mod',t:'……기록을 태우지 마라.'},
 {t:'(뚝. 통화가 끊겼다.)',sfx:'deny'}];
const TAPE_LINES=[
 {t:'(지지직— 늘어진 테이프가 돌아간다. 카운터 02:03)'},
 {id:'t1',v:'weak',t:'……소장님, 열이 안 떨어져요. 손끝이…… 까맣게 변하고 있어요.'},
 {id:'t2',v:'boss',t:'괜찮네. 곧 이송할 걸세. 결박을 풀어 주지.'},
 {t:'(철컥— 결박 장치가 풀리는 소리.)',sfx:'key'},
 {id:'t3',v:'weak',t:'고맙습니다……. 그런데 이송은 어디로…….'},
 {id:'t4',v:'boss',t:'……5분이면 충분하네.'},
 {t:'(발소리가 멀어지고, 문이 닫힌다. 한참 동안 숨소리만 남는다.)',sfx:'door'},
 {id:'t5',v:'weak',t:'……소장님? ……문이, 안 열려요.'},
 {t:'(테이프가 끝났다.)'}];
const FILES=[
 {n:'REC_0158',tm:'01:58',lines:[{id:'m1a',v:'memo',t:'H-12 투여 사흘째. 피험자 12번, 체온 41도. 반응이 예상보다 빠르다.'},{id:'m1b',v:'memo',t:'……공식 기록에는 남기지 말 것.'}]},
 {n:'REC_0204',tm:'02:04',lines:[{id:'m2a',v:'memo',t:'이송은 없다. 결박을 풀고, 5분 뒤에 봉쇄한다.'},{id:'m2b',v:'memo',t:'사고로 처리한다. 경보는…… 늦게 울려도 상관없다.'}]},
 {n:'REC_0230',tm:'02:30',lines:[{id:'m3a',v:'memo',t:'임상 기록 1301번부터 1346번까지 지워.'},{id:'m3b',v:'memo',t:'해독제만 완성되면 나머지는 소각한다. 결과가 모든 것을 증명할 테니까.'}]}];

const DEVS={
 tape:{name:'카세트 녹음기',sub:'12번 병상 밑 · 녹음 단추가 눌린 채였다',
  scr:[7,48,18,5],glass:[7,58,46,24],
  keys:{rec:[6,90,9,7,'녹음'],play:[16,90,9,7,'재생'],rew:[26,90,9,7,'되감기'],ff:[36,90,9,7,'빨리 감기'],stop:[46,90,9,7,'정지']},
  enter(d){d.st='end';scr('<b>END</b>');hint('▶ PLAY(재생)를 눌러 보세요.');nextKey('play');},
  key(d,k){
   if(d.st==='rew')return;
   if(k==='rec'){sub({t:'(녹음 단추가 빡빡하게 눌려 있다. 고장 난 것 같다.)'});return;}
   if(k==='ff'){sub({t:'(빨리 감기 단추가 헛돈다.)'});return;}
   if(k==='stop'){if(d.st==='play'){stopRun();bedOff();cls('playing',0);d.st='ready';scr('<b>02:03</b>');hint('멈췄다. 처음부터 들으려면 PLAY.');nextKey('play');}return;}
   if(k==='play'){
    if(d.st==='end'||d.st==='needrew'){beep('static');sub({t:'(쉬익—. 테이프가 끝까지 감겨 있다. 아무 소리도 나지 않는다.)'});d.st='needrew';hint('◀◀ REW(되감기)로 테이프를 처음으로 되감으세요.');nextKey('rew');return;}
    if(d.st==='ready'||d.st==='done'){d.st='play';cls('playing',1);nextKey(null);hint('듣는 중… (자막을 누르면 다음 줄)');bedOn('tape');
     let s=123;const cnt=setInterval(()=>{if(!$('#devv')||d.st!=='play'){clearInterval(cnt);return;}s++;scr(`<b>0${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</b>`);},1000);
     run(TAPE_LINES,()=>{bedOff();cls('playing',0);d.st='done';FL()['md:tape']=1;ZV.save();scr('<b>END</b>');hint('테이프가 끝났다.');nextKey(null);done();});}
    return;}
   if(k==='rew'){if(d.st==='play')return;d.st='rew';cls('rew',1);nextKey(null);hint('되감는 중…');whirr(1.6);let s=167;
    const t=setInterval(()=>{s-=3;scr(`<b>0${Math.floor(s/60)}:${String(Math.max(0,s%60)).padStart(2,'0')}</b>`);},60);
    setTimeout(()=>{clearInterval(t);if(!D||D!==d)return;cls('rew',0);d.st='ready';scr('<b>02:03</b>');beep('key');hint('되감기 끝. ▶ PLAY를 누르세요.');nextKey('play');},1600);}}},
 phone:{name:'낡은 휴대폰',sub:'서버 랙 밑 · 초록 균사로 뒤덮여 있다',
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
 mp3:{name:'MP3 플레이어',sub:'합성실 작업대 밑 · 소장이 늘 들고 다니던 녹음기',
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

ZV.devOpen=function(id,o){const C=DEVS[id];if(!C)return;close(true);o=o||{};ZV.AUDIO&&ZV.AUDIO.unlock&&soundOn()&&ZV.AUDIO.unlock();recLoad();
 const a=ZV.DEVART[id](),keys=Object.entries(C.keys).map(([k,v])=>`<button class="dkey" data-act="devKey" data-k="${k}" style="${box(a,v)}" aria-label="${v[4]}" title="${v[4]}"></button>`).join('');
 const lay=`left:${pct(-a.m,a.w)};top:${pct(-a.m,a.h)};width:${pct(a.w+2*a.m,a.w)};height:${pct(a.h+2*a.m,a.h)}`;
 $('#ov').innerHTML=`<div class="ov devv" id="devv"><div class="dvw">
  <div class="dvt"><b>${C.name}</b><i>${C.sub}</i></div>
  <div class="dvbox ${id}" id="dvbox" style="aspect-ratio:${a.w}/${a.h}"><img class="dart" src="${a.base}" style="${lay}" alt="" draggable="false">
   ${(a.reels||[]).map(r=>`<img class="reel" src="${r.src}" style="${box(a,[r.x-r.d/2,r.y-r.d/2,r.d,r.d])}" alt="" draggable="false">`).join('')}
   ${a.mid?`<svg class="dmid" viewBox="0 0 ${a.w} ${a.h}">${a.mid}</svg>`:''}
   ${C.glass?`<i class="dglass" style="${box(a,C.glass)}"></i>`:''}<div class="dscr" id="dscr" style="${box(a,C.scr)}"></div>
   <img class="dtop" src="${a.top}" style="${lay}" alt="" draggable="false">${keys}</div>
  <div class="dsub" id="dsub" data-act="devSkip" aria-live="polite"></div>
  <p class="dhint" id="dhint"></p>
  <div class="dvbar"><button class="btn" data-act="devClose" id="dvClose" hidden>${o.lab?'돌아가기':o.back?'현황판으로':'내려놓기'}</button></div>
  ${!soundOn()?'<p class="small dnote">소리가 꺼져 있어요. 자막으로 들려요. (MENU에서 소리를 켜면 목소리가 들려요)</p>':''}</div></div>`;
 D={id,C,o,st:'',run:null};C.enter(D);
 if(o.lab||(o.replay&&FL()['md:'+id]))done();
 clearInterval(watch);watch=setInterval(()=>{if(!$('#devv')){close(true);}},600);};
function close(silent){clearInterval(watch);if(D){clearInterval(D.ring);stopRun();}bedOff();const d=D;D=null;
 if(silent||!d)return;$('#ov').innerHTML='';
 if(d.o.lab){ZV.soundLab();return;}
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

/* ---------------- 소리 들어 보기 (MENU ▸ 소리 들어 보기, 또는 주소 끝에 ?soundlab) ----------------
   효과음과 장치 목소리를 하나씩 눌러서 들어 보고, 장치 목소리 방식을 고른다 */
const LABSFX=[['key','단추 딸깍'],['chime','정답'],['deny','오답'],['buzz','틀린 암호'],['unlock','자물쇠 풀림'],['door','문 열림'],['power','전원 복구'],['knock','문 두드림'],['heart','심장 소리'],['static','잡음'],['paper','종이'],['sting','불길한 화음'],['ring','휴대폰 진동'],['whirr','테이프 되감기']];
const LABVO={mod:PHONE_LINES[1],weak:TAPE_LINES[1],boss:TAPE_LINES[2],memo:FILES[1].lines[0]};
let labT=null,labBack='menuOpen';
function labStop(){clearTimeout(labT);hush();bedOff();}
ZV.soundLab=function(back){if(back)labBack=back;labStop();ZV.AUDIO&&ZV.AUDIO.unlock&&ZV.AUDIO.unlock();recLoad();const m=vmode(),nrec=Object.keys(REC.url).length;
 $('#ov').innerHTML=`<div class="ov"><div class="box slab"><h2>소리 들어 보기</h2>
 ${soundOn()?'':'<p class="fb bad">지금 전체 소리가 꺼져 있어요. MENU에서 [전체 소리]를 켜 주세요.</p>'}
 <h3>효과음</h3><div class="inrow">${LABSFX.map(([k,n])=>`<button class="btn ghost sm" data-act="labSfx" data-k="${k}">${n}</button>`).join('')}</div>
 <h3>장치 목소리 <span class="small">(카세트 · 휴대폰 · MP3)</span></h3>
 <div class="inrow"><span class="seg">${[['mur','녹음 느낌'],['tts','읽어 주기'],['off','자막만']].map(([k,n])=>`<button data-act="dvoice" data-v="${k}" class="${m===k?'on':''}">${n}</button>`).join('')}</span></div>
 <p class="small">녹음 느낌: 낡은 테이프처럼 웅얼거리는 소리 (어느 기기에서나 같음) · 읽어 주기: 이 기기의 한국어 음성${KO?' ('+KO.name+')':' — 이 기기에는 없어서 녹음 느낌으로 나와요'} · 자막만: 목소리 없이 잡음만</p>
 <div class="inrow">${Object.entries(VO).map(([k,P])=>`<button class="btn sm" data-act="labVo" data-k="${k}">▶ ${P.n}</button>`).join('')}<button class="btn ghost sm" data-act="labStop">■ 멈춤</button></div>
 <p class="small" id="labSub" style="min-height:2.8em"></p>
 <p class="small">실제 녹음 파일: ${nrec?nrec+'개 연결됨':'없음'} (media/voice 폴더의 「녹음 대본.txt」 참고)</p>
 <h3>장치 열어 보기 <span class="small">(5·6·7구역까지 가지 않고 그림·목소리·진동 확인)</span></h3>
 <div class="inrow">${[['tape','카세트 녹음기'],['phone','낡은 휴대폰'],['mp3','MP3 플레이어']].map(([k,n])=>`<button class="btn sm" data-act="labDev" data-d="${k}">${n}</button>`).join('')}</div>
 <div class="inrow"><button class="btn ghost" data-act="${labBack}">돌아가기</button></div></div></div>`;};
Object.assign(ZV.BACT,{
 soundLab:()=>ZV.soundLab('menuOpen'),
 dvoice:t=>{S().dvoice=t.dataset.v;ZV.save();if($('.slab'))ZV.soundLab();},
 labSfx:t=>{const k=t.dataset.k;if(k==='ring')ringTone();else if(k==='whirr')whirr(1.6);else beep(k);},
 labStop:()=>labStop(),
 labDev:t=>{labStop();ZV.devOpen(t.dataset.d,{replay:true,lab:true});},
 labVo:t=>{labStop();const k=t.dataset.k,P=VO[k],l=LABVO[k],el=$('#labSub');
  if(el)el.innerHTML=`<b style="color:${P.c}">${P.n}</b> ${l.t}${ctxOK()?'':' <i>(소리가 아직 시작되지 않았어요. 한 번 더 눌러 보세요)</i>'}`;
  bedOn(P.bed);voice(l,P,3000,ms=>{clearTimeout(labT);labT=setTimeout(bedOff,ms);},()=>true);}});
if(/[?&]soundlab/.test(location.search))window.addEventListener('load',()=>{const iv=setInterval(()=>{if(ZV.introOn||ZV.screen!=='title')return;clearInterval(iv);ZV.soundLab('close');},400);});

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
