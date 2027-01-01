/* 읽는 곳 따라가기(2027-01-01): 마이크 소리를 이 기기 안에서 알아듣고 본문의 지금 자리를 알려 줌.
   Follow.start(stream, 절 글 배열, 시작 절 번호, {at(i,글자수), done(n), end(), state(종류,값)}) */
(function(){
const DIR=document.currentScript.src.replace(/[^/]*$/,''),RATE=16000,LEN=5*RATE,BUF=9*RATE,KEY='pilsa_follow';
/* 화면: 지금 읽는 절과 낱말을 표시하고, 그 줄이 칸 위쪽 1/3쯤에 머물도록 본문을 천천히 올림 */
let V=null,raf=0;
function words(b){const t=b.querySelector('span'),o=t.textContent;t.innerHTML='';let n=0;const L=[];o.split(/(\s+)/).forEach(w=>{const k=core(w).length;if(!k){t.append(w);return}const e=document.createElement('em');e.className='flw';e.textContent=w;t.append(e);L.push([e,n,n+k]);n+=k});return {o,t,L}}
function plain(){if(V&&V.w){V.w.t.textContent=V.w.o;V.w=null;V.b.classList.remove('now');V.b=null}}
/* 손으로 본문을 움직이시면 쉬었다가, 5초 뒤 목소리가 새로 들리면 다시 따라감 */
function hand(){if(V){V.hand=performance.now()+5000;V.goal=null;V.v=0;V.y=V.f.scrollTop}}
function glide(t){raf=0;if(!V)return;const f=V.f,dt=Math.min(.05,(t-(V.t||t))/1000);V.t=t;if(Math.abs(f.scrollTop-V.y)>40&&V.y>=0)hand();
 if(V.goal&&V.goal.isConnected&&!V.rest){const fr=f.getBoundingClientRect(),y=V.goal.getBoundingClientRect().top-fr.top,d=y-f.clientHeight*.35,max=f.scrollHeight-f.clientHeight;
  /* 멈췄다 갔다 하지 않게 거리에 맞춰 부드럽게. 위로는 앞 절을 다시 읽으실 때만 되돌림 */
  const h=f.clientHeight,u=d>2?Math.min(d>h?400:80,d*.5):d<-h*.25?Math.max(-80,d*.5):0;
  V.v=(V.v||0)+(u-(V.v||0))*Math.min(1,dt*3);if(Math.abs(V.v)>.5){V.y=Math.max(0,Math.min(max,V.y+V.v*dt));f.scrollTop=V.y}}else V.v=0;
 raf=requestAnimationFrame(glide)}
const View={open(f){this.close();V={f,y:f.scrollTop,t:0,hand:0,goal:null,w:null,b:null};
  if(!f.dataset.fl){f.dataset.fl=1;['touchstart','touchmove','wheel','pointerdown'].forEach(e=>f.addEventListener(e,hand,{passive:true}))}raf=requestAnimationFrame(glide)},
 at(i,k){if(!V)return;const b=V.f.querySelectorAll('.vl')[i];if(!b)return;if(V.b!==b){plain();V.b=b;V.w=words(b);b.classList.add('now')}
  let g=null;const L=V.w.L,c=L.findIndex(x=>k<x[2]);L.forEach(([e],j)=>e.classList.toggle('fln',c>=0&&(j===c||j===c+1)));if(c>=0)g=L[c][0];if(performance.now()>=V.hand)V.goal=g||(V.w.L.length?V.w.L[V.w.L.length-1][0]:b)},
 rest(v){if(V){V.rest=v;V.y=V.f.scrollTop}},
 close(){cancelAnimationFrame(raf);plain();V=null}};
const core=t=>t.replace(/[^가-힣]/g,'');
let ctx=null,src=null,sp=null,W=null,ready=false,S=null,dead=false,wid=0,waits={},slow=0,late=null;
const simd=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch(e){return false}};
const can=!!(window.Worker&&window.WebAssembly&&(window.AudioContext||window.webkitAudioContext)&&simd());
function worker(){if(W)return;W=new Worker(DIR+'worker.js');
 const die=()=>{dead=true;ready=false;if(W)W.terminate();W=null;Object.values(waits).forEach(f=>f(null));waits={};if(S)S.cb.state('fail')};
 W.onerror=die;W.onmessage=e=>{const d=e.data;if(d.t==='load'){if(S)S.cb.state('load',d.p)}else if(d.t==='ready'){ready=true;if(S)S.cb.state('on')}else if(d.t==='fail')die();else{const f=waits[d.id];delete waits[d.id];if(f)f(d.s)}}}
function say(pcm){return new Promise(ok=>{const id=++wid;waits[id]=ok;W.postMessage({id,pcm},[pcm.buffer])})}
/* 소리를 16kHz로 줄여 최근 5초만 들고 있음 */
function feed(x){const s=S;if(!s||s.hold)return;const r=ctx.sampleRate/RATE;
 for(;;){const a=s.ph,b=a+r;if(b>x.length)break;let t=0,n=0;for(let i=Math.floor(a);i<b;i++){t+=x[i];n++}s.buf[s.w%BUF]=t/n;s.w++;s.ph=b}
 s.ph-=x.length;if(s.ph<0)s.ph=0;
 let e=0;for(let i=0;i<x.length;i++)e+=x[i]*x[i];e=Math.sqrt(e/x.length);s.floor=Math.min(s.floor*1.01+1e-6,Math.max(e,.0005));
 if(e>Math.max(.004,s.floor*2.5)){if(s.w-s.loud>RATE)s.up=s.w;s.loud=s.w}}
function last(s){const n=Math.min(LEN,s.w-s.cut),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=s.buf[(s.w-n+i)%BUF];return o}
/* 다 읽은 절 수. 멈추실 때(k=5)는 절 끝 몇 글자가 덜 잡혀도 읽은 것으로 봄 */
const full=(s,q,k=3)=>{let n=s.from;while(n<s.N&&q>=s.st[n+1]-k)n++;return n};
function tell(s){const q=s.tr.pos;let i=0;while(i<s.N-1&&q>=s.st[i+1]-1)i++;s.cb.at(i,Math.max(0,q-s.st[i]));
 const n=full(s,q);if(n>s.n){s.n=n;s.cb.done(n)}}
async function turn(s,must){if(s.run)await s.run;if(!ready||dead||S!==s&&!must||s.w-s.cut<RATE)return;
 if(!must&&(s.w-s.heard<RATE*.8||s.loud<=s.heard-RATE*.5))return;
 s.heard=s.w;const at=s.w/RATE,gen=s.gen;let go;s.run=new Promise(r=>go=r);
 const t0=performance.now();try{const h=await say(last(s));
  /* 너무 느린 기기에서는 그만두고 녹음만 함 */
  slow=performance.now()-t0>6000?slow+1:0;if(slow>2&&W){W.onerror();return}
  if(!h||s.gen!==gen)return;
  if(s.auto&&s.idle){/* 기다리는 중: 본문과 또렷이 맞는 말이 들릴 때만 시작. 옆 사람 말이나 텔레비전은 지나감 */
   const was=s.tr.pos;let i=0;while(i<s.N-1&&was>=s.st[i+1])i++;s.tr.go(s.st[i],at-5);const ok=s.tr.hear(h,at),q=s.tr.fit;
   if(!ok||q.raw>.3||q.n<8){s.tr.go(was,at);return}
   if(S!==s||s.hold)return;s.idle=false;s.good=s.w;s.moved=true;s.cb.voice(true,Math.min(7,Math.max(.5,(s.w-s.up)/RATE)));tell(s);return}
  const ok=s.tr.hear(h,at);if(s.tr.fit)s.good=s.w;if(ok){s.moved=true;if(S===s)tell(s)}}finally{s.run=null;go()}}
function loop(s){if(S!==s)return;if(!s.hold&&ctx.state!=='running')ctx.resume().catch(()=>{});const t=performance.now();
 Promise.resolve(s.hold?0:turn(s)).then(()=>{if(S!==s)return;
  if(!s.hold&&!s.ended&&s.moved&&s.n>=s.N&&s.w-s.loud>RATE*1.2){s.ended=true;s.cb.end()}
  if(!ready)s.good=s.rest=s.w;else if(s.auto&&!s.hold&&!s.ended){const q=(s.w-s.loud)/RATE;
   /* 2초 조용하거나, 12초 동안 본문과 다른 말만 들리면 쉼 */
   if(!s.idle&&(q>2||s.w-s.good>RATE*12)){s.idle=true;s.cut=s.heard=s.w;s.rest=s.w;s.cb.voice(false,q>2?q:0,s.moved?full(s,s.tr.pos,5):null)}
   else if(s.idle&&s.w-s.rest>RATE*window.Follow.LONG){s.rest=s.w;s.cb.tired()}}
  setTimeout(()=>loop(s),Math.max(150,Math.min(1500,(performance.now()-t)*.4)))})}
window.Follow={can,View,
 get on(){return can&&!dead&&localStorage.getItem(KEY)!=='0'},set on(v){localStorage.setItem(KEY,v?'1':'0')},
 /* 아이폰은 손으로 누른 순간에만 소리 장치를 열 수 있음 */
 arm(){if(!this.on)return;if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(()=>{})},
 LONG:180,
 start(stream,verses,from,cb,auto,idle){if(!this.on||!ctx)return;this.drop();const v=verses.map(core),st=[0];v.forEach(x=>st.push(st[st.length-1]+x.length));
  const s=S={cb,st,N:v.length,from,n:from,tr:makeTrack(v.join(''),st[from]),buf:new Float32Array(BUF),w:0,cut:0,ph:0,floor:.01,loud:0,heard:0,hold:false,run:null,moved:false,ended:false,gen:0,auto,idle:!!idle,up:0,good:0,rest:0};
  src=ctx.createMediaStreamSource(stream);sp=ctx.createScriptProcessor(4096,1,1);sp.onaudioprocess=e=>feed(e.inputBuffer.getChannelData(0));src.connect(sp);sp.connect(ctx.destination);
  worker();cb.state(ready?'on':'load',0);cb.at(from,0);loop(s)},
 /* 잠시 멈춤: 남은 소리까지 알아듣고 다 읽은 절 수를 돌려줌(못 알아들었으면 null) */
 async pause(){const s=S;if(!s)return null;s.hold=true;View.rest(true);await turn(s,true);return s.moved?full(s,s.tr.pos,5):null},
 /* 저절로 녹음에서 손으로 쉬거나 이을 때 */
 async rest(){const s=S;if(!s)return null;const n=await this.pause();if(S===s){s.idle=true;s.cut=s.heard=s.rest=s.w;s.hold=false;View.rest(false)}return n},
 resume(){const s=S;if(!s)return;s.cut=s.w;s.heard=s.w;s.hold=false;s.moved=false;s.idle=false;s.good=s.loud=s.w;View.rest(false);if(ctx)ctx.resume().catch(()=>{})},
 async stop(){const s=S;if(!s)return null;s.hold=true;this.drop();await turn(s,true);return s.moved?full(s,s.tr.pos,5):null},
 /* 절을 손으로 누르시면 그다음 절부터 따라감 */
 set(n){const s=S;if(!s)return;s.gen++;s.from=Math.min(s.from,n);s.n=n;s.ended=false;s.moved=true;s.tr.go(s.st[n],s.w/RATE);s.cut=s.w;if(n<s.N)s.cb.at(n,0)},
 drop(){if(sp){sp.onaudioprocess=null;src.disconnect();sp.disconnect();src=sp=null}if(S){S=null;if(ctx&&!late)ctx.suspend().catch(()=>{})}},
 /* 저절로 녹음: 말소리가 본문인지 알아본 뒤에도 첫 글자부터 담기도록 소리를 몇 초 늦춰 녹음기에 넘김 */
 late(stream,sec){this.unlate();const a=ctx.createMediaStreamSource(stream),d=ctx.createDelay(sec+1),o=ctx.createMediaStreamDestination();d.delayTime.value=sec;a.connect(d);d.connect(o);late={a,d,o};return o.stream},
 unlate(){if(late){late.a.disconnect();late.d.disconnect();late=null}if(!S&&ctx)ctx.suspend().catch(()=>{})},
 /* 늦춘 소리에 아직 안 담긴 마지막 몇 초(16kHz) */
 tail(sec){const s=S;if(!s)return null;const n=Math.min(BUF,s.w,Math.round(sec*RATE)),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=s.buf[(s.w-n+i)%BUF];return o},
 get awake(){return !!ctx&&ctx.state==='running'},
 get active(){return !!S},get ready(){return ready&&!!S}};
})();
