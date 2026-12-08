/* 좀비바이러스 연구실 — 18차 조사 현황판 · 환기구 (story.js·deco.js 다음, main.js 앞에 불러온다)
   - 화면 위 [현황판] 단추: 모은 기록물이 사진처럼 꽂히고, 서로 맞물리는 단서끼리 빨간 실로 이어진다
   - 매번 열 필요는 없다. 새 실이 이어질 때만 단추가 깜빡이고 도진이 한마디 한다
   - 마지막 구역을 풀면 [단서 잇기]로 모든 실을 한 사람에게 모은다 → 제어반 빨간 단추가 살아난다 (deco.js)
   - 2·4·6구역 기록물은 환기구 안에 숨어 있다 (scenes.js 의 vent 자리) */
(function(){
'use strict';
const ZV=window.ZV,$=s=>document.querySelector(s);
const FL=()=>ZV.G().flags;
const RECS=()=>ZV.RECS||{};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* 사진 한 장 = 기록물 한 장. tag: 빨간 글씨로 적은 핵심 */
const CARD={s1:{tag:'02:10 봉쇄 명령',ic:'doc'},s2:{tag:'02:31 기록 삭제',ic:'scr'},s3:{tag:'12번 = 연구원',ic:'list'},s4:{tag:'승인 서명 "한"',ic:'sign'},
 s5:{tag:'02:05 결박 해제',ic:'bed'},s6:{tag:'H-12 변이 97%',ic:'dna'},s7:{tag:'"묻으려는 것"',ic:'memo'}};
/* 맞물리는 단서 (둘 다 모으면 실이 이어진다) */
const LINKS=[['s5','s1','5분 뒤 봉쇄'],['s1','s2','봉쇄 뒤 삭제'],['s3','s5','12번 병상'],['s3','s4','12번에게 투여'],['s4','s6','H-12']];
/* 마지막에 가운데(그 사람)로 모이는 실 */
const HUB=['s1','s2','s4','s5','s7'];
const POS={L:{c:[50,50],s5:[13,24],s1:[37,17],s2:[63,15],s7:[87,30],s6:[85,74],s4:[61,82],s3:[16,74]},
 P:{c:[50,47],s5:[22,13],s1:[62,10],s2:[84,30],s7:[80,64],s6:[66,88],s4:[30,88],s3:[16,52]}};
const ROT={s1:-4,s2:3,s3:-2,s4:4,s5:-3,s6:2,s7:-5,c:1};

const ICO={
 doc:'<rect x="9" y="5" width="14" height="22" fill="#d8d0b0"/><path d="M12 10h8M12 14h8M12 18h5" stroke="#4a4630" stroke-width="1.4"/><rect x="15" y="21" width="6" height="3" fill="#a8301f"/>',
 scr:'<rect x="5" y="7" width="22" height="15" fill="#1d200f" stroke="#a9ad78" stroke-width="1.4"/><path d="M8 11h10M8 14h14M8 17h7" stroke="#c9d46a" stroke-width="1.2"/><path d="M14 24h4v3h-4z" fill="#a9ad78"/>',
 list:'<rect x="8" y="4" width="16" height="24" fill="#d8d0b0"/><path d="M11 9h10M11 13h10M11 17h10M11 21h10" stroke="#4a4630" stroke-width="1.2"/><rect x="10" y="15.6" width="12" height="3" fill="none" stroke="#a8301f" stroke-width="1.2"/>',
 sign:'<rect x="7" y="6" width="18" height="20" fill="#d8d0b0"/><path d="M10 11h12M10 15h8" stroke="#4a4630" stroke-width="1.2"/><path d="M11 22c2-4 3 2 5-2s2 3 5-1" fill="none" stroke="#3a2d6b" stroke-width="1.4"/>',
 bed:'<rect x="5" y="15" width="22" height="6" fill="#d8d0b0"/><rect x="5" y="11" width="6" height="5" fill="#ece6c6"/><path d="M5 21v5M27 21v5" stroke="#a9ad78" stroke-width="1.6"/><path d="M15 13v10M21 13v10" stroke="#8a5a2a" stroke-width="1.6"/>',
 dna:'<path d="M10 5c12 6-12 16 0 22M22 5c-12 6 12 16 0 22" fill="none" stroke="#c9d46a" stroke-width="1.6"/><path d="M12 9h8M11 16h10M12 23h8" stroke="#a8301f" stroke-width="1.2"/>',
 memo:'<path d="M8 6h16v20H8z" fill="#ece0a8"/><path d="M10 11c3-2 6 1 9-1s3 1 4 0M10 16c3-2 6 1 9-1M10 21c2-1 5 1 7 0" fill="none" stroke="#3a2d6b" stroke-width="1.2"/>',
 who:'<circle cx="16" cy="12" r="6" fill="#0d0d08"/><path d="M5 30c1-9 6-12 11-12s10 3 11 12z" fill="#0d0d08"/>'};
const ico=k=>`<svg viewBox="0 0 32 32" shape-rendering="crispEdges">${ICO[k]||''}</svg>`;

const ids=()=>ZV.allStages().map(s=>s.id).filter(id=>RECS()[id]&&CARD[id]);
const got=id=>!!FL()['rec:'+id];
const linksNow=()=>LINKS.filter(([a,b])=>ids().includes(a)&&ids().includes(b)&&got(a)&&got(b));
const lkey=([a,b])=>a+b;
const seenL=()=>FL()['board:ls']||[];
const newLinks=()=>linksNow().filter(l=>!seenL().includes(lkey(l)));
const allDone=()=>ZV.allStages().every(ZV.stageDone);
const finalDone=()=>!!FL()['board:final'];
ZV.boardReady=()=>allDone()&&!finalDone();
ZV.boardFinal=finalDone;

/* 화면 위 단추: '현황판 n/7'. 새 실이 생겼거나 마지막 잇기 차례면 깜빡임 */
function hud(){const b=$('#fileB');if(!b||!ZV.prof())return;const c=ZV.recCount();b.textContent=`현황판 ${c.n}/${c.of}`;b.classList.toggle('got',c.n>0);
 b.classList.toggle('ping',ZV.boardReady()||newLinks().length>0);}
ZV.fileUpd=hud;

function boardHTML(o){o=o||{};const P=matchMedia('(max-aspect-ratio:1/1)').matches?POS.P:POS.L,L=ZV.allStages(),c=ZV.recCount(),fin=finalDone(),fresh=o.fresh||{};
 const I=ids(),lk=linksNow(),hubOn=fin?HUB.filter(id=>I.includes(id)&&got(id)):[];
 let lines='';
 lk.forEach(([a,b])=>{const A=P[a],B=P[b],nw=fresh[a+b];lines+=`<line class="${nw?'nw':''}" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" pathLength="1"/>`;});
 hubOn.forEach((id,i)=>{const A=P[id],C=P.c;lines+=`<line class="hub ${o.anim?'nw':''}" style="animation-delay:${o.anim?(.5+i*.45).toFixed(2):0}s" x1="${A[0]}" y1="${A[1]}" x2="${C[0]}" y2="${C[1]}" pathLength="1"/>`;});
 const card=id=>{const R=RECS()[id],st=L.find(s=>s.id===id),[x,y]=P[id],g=got(id),C=CARD[id],hi=o.hi===id;
  return g?`<button class="pol ${hi?'hi':''}" style="left:${x}%;top:${y}%;--r:${ROT[id]}deg" data-act="bdCard" data-id="${id}"><i class="pin"></i><span class="ph">${ico(C.ic)}</span><b>${esc(C.tag)}</b><small>${esc(R.t)}</small></button>`
   :`<div class="pol none" style="left:${x}%;top:${y}%;--r:${ROT[id]}deg"><i class="pin"></i><span class="ph">?</span><b>???</b><small>${ZV.G().seen[id]?esc(st.name)+' 어딘가':'아직 못 가 본 구역'}</small></div>`;};
 const [cx,cy]=P.c;
 const center=`<div class="pol ctr ${fin?'rev':''} ${o.anim?'flip':''}" style="left:${cx}%;top:${cy}%;--r:${ROT.c}deg"><i class="pin"></i><span class="ph">${ico('who')}</span><b>${fin?'한 소장':'누가?'}</b><small>${fin?'모든 실이 이 사람에게':'오늘 밤, 누가 무엇을 했나'}</small></div>`;
 const need=c.need,enough=c.n>=need;
 const foot=ZV.boardReady()?`<p class="bdmsg">마지막 구역까지 왔다. 모은 단서를 한 사람에게 이어 보자.</p><button class="btn warn big" data-act="bdFinal">단서 잇기</button>`
  :fin&&o.anim?`<p class="bdmsg fin">${enough?'흩어져 있던 시각과 서명이 한 사람을 가리킨다.':`단서 ${c.n}장 — 빈 자리가 남았다. 이것만으로 증명할 수 있을까…….`}</p><button class="btn big" data-act="bdDone">격리 해제하러 가기</button>`
  :`<button class="btn ghost" data-act="close">닫기</button>`;
 return `<div class="ov bdv"><div class="bdw">
 <div class="bdh"><h2>조사 현황판</h2><span>단서 ${c.n}/${c.of} · 이어진 실 ${lk.length+hubOn.length}</span></div>
 <div class="bd"><i class="map m1"></i><i class="map m2"></i><i class="lens"></i><i class="cup"></i><i class="note n1">? ? ?</i><i class="note n2">02:05<br>02:10<br>02:31<br>02:47 ?</i>
  <svg class="strs" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>
  ${I.map(card).join('')}${center}
 </div>
 ${ZV.devRow?ZV.devRow():''}
 <p class="small bdtip">사진을 누르면 기록물을 다시 읽을 수 있어요. 2·4·6구역 기록물은 <b>환기구</b> 안에 숨어 있어요.</p>
 <div class="bdf">${foot}</div></div></div>`;}

function open(o){o=o||{};const fr={};newLinks().forEach(l=>fr[lkey(l)]=1);o.fresh=fr;$('#ov').innerHTML=boardHTML(o);FL()['board:ls']=linksNow().map(lkey);ZV.save();hud();ZV.AUDIO&&ZV.AUDIO.sfx('paper');}
ZV.boardOpen=open;
function paperView(id){const R=RECS()[id],i=ids().indexOf(id)+1;
 $('#ov').innerHTML=`<div class="ov recv"><div class="recw"><div class="paper"><div class="pno">기록물 ${i}</div><h3>${R.t}</h3><div class="pbody">${R.body}</div></div><p style="text-align:center"><button class="btn" data-act="fileOpen">현황판으로</button></p></div></div>`;}

/* 새 기록물을 붙이면: 새 실이 생겼을 때만 한마디 (현황판은 자동으로 열지 않음) */
const recClose0=ZV.SACT.recClose;
Object.assign(ZV.SACT,{
 fileOpen:()=>open(),
 bdCard:t=>paperView(t.dataset.id),
 recClose:t=>{const id=t.dataset.id,isNew=!!t.dataset.new;
  if(!isNew)return recClose0(t);
  $('#ov').innerHTML='';const fresh=newLinks().find(([a,b])=>a===id||b===id);
  const say=(RECS()[id].say||[]).slice();
  if(fresh){const other=fresh[0]===id?fresh[1]:fresh[0];say.push(['dojin',`……잠깐. 이건 "${RECS()[other].t}"랑 이어진다. 현황판에 실을 걸어 둬야겠어.`],'(화면 위 [현황판]이 깜빡이면 눌러 보세요.)');}
  hud();ZV.say(say);},
 bdFinal:()=>{FL()['board:final']=1;ZV.save();$('#ov').innerHTML=boardHTML({anim:true});ZV.AUDIO&&ZV.AUDIO.sfx('unlock');hud();},
 bdDone:()=>{$('#ov').innerHTML='';hud();ZV.deckArm&&ZV.deckArm();}
});

/* 환기구: 덮개를 열 때 긁는 소리와 함께 살짝 흔들림 */
const recTry0=ZV.recTry;
ZV.recTry=function(st,key,txt){if(key==='vent'&&ZV.recHere(st,key)){ZV.AUDIO&&ZV.AUDIO.sfx('static');const f=$('#frame');if(f){f.classList.remove('tn-jolt');void f.offsetWidth;f.classList.add('tn-jolt');setTimeout(()=>f.classList.remove('tn-jolt'),1000);}}
 return recTry0(st,key,txt);};

/* 장면 위 환기구 그림 (닫힘: 철망 덮개 · 열림: 덮개가 비스듬히 젖혀진 검은 구멍) */
ZV.ventOv=function(x,y,w,h,opened){const s=[[x+1,y+1],[x+w-1,y+1],[x+1,y+h-1],[x+w-1,y+h-1]];let o=`<g pointer-events="none" shape-rendering="crispEdges">`;
 o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#141509" stroke="#0a0a05" stroke-width=".6"/>`;
 if(opened){o+=`<rect x="${x+.8}" y="${y+.8}" width="${w-1.6}" height="${h-1.6}" fill="#000"/><g transform="rotate(-18 ${x} ${y+h})"><rect x="${x}" y="${y+h-1.2}" width="${w}" height="${h*.9}" fill="#4a4a3a" stroke="#0a0a05" stroke-width=".5" transform="translate(0 ${-h*.9+1.2})"/></g>`;}
 else{o+=`<rect x="${x+.6}" y="${y+.6}" width="${w-1.2}" height="${h-1.2}" fill="#55554a"/>`;for(let i=1;i<6;i++){const yy=y+h*i/6;o+=`<rect x="${x+1.6}" y="${yy-.45}" width="${w-3.2}" height=".9" fill="#1a1a12"/>`;}
  s.forEach(([a,b],i)=>{if(i!==3)o+=`<rect x="${a-.5}" y="${b-.5}" width="1" height="1" fill="#a9a58f"/>`;});}
 return o+'</g>';};
})();
