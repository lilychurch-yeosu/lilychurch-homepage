/* 저절로 쉬기(2027-01-01): 녹음 단추를 한 번 누르면, 조용할 때 저절로 잠시 멈추고 본문을 다시 읽으시면 저절로 이어서 녹음함.
   본문과 맞는 말이 들릴 때만 이어짐(follow.js의 auto). 오래 안 읽으시면 마이크를 끔. 소리는 기기 밖으로 나가지 않음 */
(function(){
const LAG=8,HEAD=.5,TAIL=.7;
let mic=null,out=null,on=false,live=false,asking=false,msg='',free=0,turn=0,touchy=false;
/* 2027-01-01 22:09 목사님 아이폰에서 녹음이 안 되어 잠시 꺼 둠. 꺼져 있으면 단추로 멈추고 잇는 본래 녹음 */
const want=()=>localStorage.getItem('pilsa_auto')==='1'&&Follow.can&&Follow.on&&!!(window.MediaRecorder&&navigator.mediaDevices);
/* LAG초 늦은 소리를 받는 녹음기. 말이 본문인 것을 안 뒤에도 첫소리 앞(HEAD)부터 담고, 끝소리 뒤(TAIL)까지 담음 */
const wait=new Set();
function Late(stream){const r=new MediaRecorder(stream,{audioBitsPerSecond:64000});let q=Promise.resolve(),begun=false,cut=false,type='',a=0,z=0;
 const at=(s,f)=>{const t=Date.now()+Math.max(0,s)*1000;q=q.then(()=>new Promise(ok=>setTimeout(ok,Math.max(0,t-Date.now())))).then(()=>{if(!cut)f()})};
 this.state='paused';
 this.resume=(ago=0)=>{if(this.state!=='paused')return;this.state='recording';a=Date.now()-(ago+HEAD)*1000;at(LAG-ago-HEAD,()=>{if(!begun){begun=true;r.start(PART)}else if(r.state==='paused')r.resume()})};
 this.pause=(ago=0)=>{if(this.state!=='recording')return;this.state='paused';z=Date.now()-(ago-TAIL)*1000;at(LAG-ago+TAIL,()=>{if(r.state==='recording'){r.pause();r.requestData()}})};
 this.stop=()=>{if(this.state==='inactive')return;const g=rec,t=Date.now(),x=Follow.tail(LAG);if(this.state==='recording')z=t;this.state='inactive';
  const end=()=>{wait.delete(flush);if(begun&&r.state!=='inactive')r.stop();else this.onstop()};
  /* 화면을 떠나면 휴대폰이 곧 멈추므로, 그때까지 담긴 것을 바로 보관하고 아직 안 담긴 몇 초는 따로 보관 */
  const flush=()=>{if(cut)return;cut=true;const b=t-(x?x.length/16:0),f=Math.max(a,b,Date.now()-LAG*1000),e=Math.min(z,t);if(x&&g&&e-f>300){const w=wav(x.slice(Math.round((f-b)*16),Math.round((e-b)*16)));if(begun)tail(g,w);else{type='audio/wav';this.ondataavailable({data:new Blob([w],{type})})}}end()};
  wait.add(flush);this.onquit();on=false;turn++;clearTimeout(free);free=setTimeout(()=>{if(!on)release()},(LAG+4)*1000);if(document.hidden)flush();else{
   /* 늦춘 소리가 다 담기기 전에 휴대폰이 꺼져도 남도록, 남은 몇 초를 먼저 보관했다가 다 담기면 지움 */
   const b=t-(x?x.length/16:0),f=Math.max(a,b),e=Math.min(z,t);if(x&&g&&e-f>300){const o=tailSeg(g,wav(x.slice(Math.round((f-b)*16),Math.round((e-b)*16))));if(!begun){o.id=g.id+1/4096;o.part=1;o.at=t;o.g={id:g.id,u:g.u,k:g.k,uk:g.uk,l:g.l,from:g.from,to:g.to};delete o.uk}dbPut(o).catch(()=>{});if(begun)this.saved=()=>{if(!cut)tx('readwrite',s=>s.delete(o.id)).catch(()=>{})}}
   at(Math.max(0,LAG-(t-z)/1000+.2),end)}};
 r.ondataavailable=e=>this.ondataavailable(e);r.onstop=()=>this.onstop();Object.defineProperty(this,'mimeType',{get:()=>type||r.mimeType})}
/* 늦춘 소리에 아직 안 담긴 마지막 몇 초를 작은 녹음으로 */
function wav(x){
 const b=new DataView(new ArrayBuffer(44+x.length*2)),w=(o,s)=>{for(let i=0;i<4;i++)b.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');b.setUint32(4,36+x.length*2,true);w(8,'WAVE');w(12,'fmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,16000,true);b.setUint32(28,32000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,x.length*2,true);
 for(let i=0;i<x.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32767,true);
 return b.buffer}
function tailSeg(g,w){return {id:g.id+1,u:g.u,k:g.k,uk:g.uk,l:g.l,from:g.from,to:g.to||g.from,tail:1,dur:(w.byteLength-44)/32000,mk:1,type:'audio/wav',buf:w,blob:new Blob([w],{type:'audio/wav'})}}
function tail(g,w){const t=tailSeg(g,w);
 if(cur&&cur.k===g.k)segs.push(t);dbPut(t).catch(()=>{})}
function release(){if(mic){mic.getTracks().forEach(t=>t.stop());mic=null;out=null;Follow.unlate()}}
function off(t){turn++;if(on){on=false;if(!rec){Follow.drop();Follow.View.close();flMsg('')}wake(false)}msg=t||'';clearTimeout(free);if(mic)free=setTimeout(()=>{if(!on)release()},document.hidden?0:(LAG+2)*1000);draw()}
function voice(yes,ago,n){if(!on)return;if(!yes&&rec&&n!=null)rec.said=1;
 if(yes){if(!rec)start(ago,pos()+1);
  else if(rec.rest){rec.rest=0;rec.ps=0;rec.on=Date.now()-ago*1000;mr.resume(ago)}else return}
 else{if(!rec||rec.ps)return;mr.pause(ago);rec.acc+=Math.max(0,Date.now()-rec.on-ago*1000);rec.ps=1;rec.rest=1;if(n!=null)flMark(n)}
 wake(true);drawRead();draw()}
function start(ago,from){const g=recNew(new Late(out),from,()=>{});g.auto=1;g.on=Date.now()-ago*1000;mr.resume(ago);hideNext();$('aud').pause()}
/* now: 단추를 누르신 것이라 바로 녹음. 아니면(다음 본문, 다른 앱에서 돌아옴) 읽으실 때까지 기다림 */
function begin(r,now){if(cur!==r||!cur.vs||rec||!mic||$('work').classList.contains('hide')||document.hidden||!want())return;
 if(pos()>=cur.vs.length){if(!now)return;justDone=false;D.rt[cur.k]=0;D.ru=Date.now();save();drawRead();toPlace(0)}
 const from=now&&noMark()?Math.max(pos(),topV()):pos();
 on=live=true;msg='';clearTimeout(free);if(!out)out=Follow.late(mic,LAG);if(now)start(0,from+1);Follow.View.open($('full'));
 Follow.start(mic,cur.vs.map(x=>x.t),from,{at:(i,k)=>Follow.View.at(i,k),done:flMark,voice,end:()=>{if(rec&&rec.auto)tapV(cur.vs.length-1)},
  tired:()=>{live=false;if(rec)stopRec();off('오래 읽지 않으셔서 마이크를 껐습니다.')},
  state:(t,p)=>{if(t==='fail'){if(rec&&rec.rest)rec.rest=0;if(!rec)off()}flMsg(t==='load'?'읽는 곳 표시를 준비하고 있습니다'+(p?' ('+p+'%)':'')+'. 먼저 읽기 시작하셔도 됩니다.':t==='fail'?'이 휴대폰에서는 읽는 곳 표시와 저절로 쉬기가 되지 않습니다. 녹음은 그대로 됩니다.':'');draw()}},true,!now);
 wake(true);drawRead();draw();if(now)document.querySelector('.rec').scrollIntoView({behavior:'smooth'})}
function listen(now){if(!now&&!live||!want()||on||rec||asking||!cur||!cur.vs||!now&&(pos()>=cur.vs.length||noMark()))return;const r=cur,my=++turn;
 if(mic&&mic.getTracks().every(t=>t.readyState==='live')){begin(r,now);return}
 release();asking=true;Follow.arm();
 navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{asking=false;if(my!==turn){s.getTracks().forEach(t=>t.stop());return}
  mic=s;s.getTracks()[0].onended=()=>{if(mic!==s)return;if(rec&&rec.auto)stopRec();live=false;off('마이크가 끊겨 멈췄습니다.')};Follow.arm();begin(r,now);setTimeout(()=>{touchy=on&&!Follow.awake;draw()},700)})
 .catch(()=>{asking=live=false;if(now)recMsg('마이크 사용을 허락해 주셔야 녹음할 수 있습니다.')})}
function press(){if(rec?!rec.auto:!want()||!cur||!cur.vs)return false;
 if(!rec){if(on){live=false;off();drawRead()}else{$('aud').pause();listen(true)}return true}
 if(!Follow.active){/* 읽는 곳 표시가 안 되는 기기: 단추로만 쉬고 이음 */return false}
 const g=rec;if(g.ps){Follow.resume();voice(true,0)}else{voice(false,0);Follow.rest().then(n=>{if(rec===g&&g.ps&&n!=null)n>=cur.vs.length?tapV(n-1):flMark(n)})}
 return true}
function touch(){if(live){Follow.arm();if(touchy)setTimeout(()=>{touchy=on&&!Follow.awake;draw()},300)}}
/* 상태 보이기 */
function draw(){const w=on&&(!rec||!!rec.rest);$('recB').classList.toggle('wait',w);if(rec&&rec.rest)$('recB').textContent=rec.said?'❚❚ 잠시 쉬는 중':'● 듣고 있습니다';if(!cur||!cur.vs||$('work').classList.contains('hide'))return;if(!rec&&noMark())return;const n=pos(),S=t=>{$('recS').classList.remove('ask');$('recS').textContent=t};
 if(!on){if(!rec&&msg)S(msg+(n&&n<cur.vs.length?' '+nm(n-1)+'까지 저장했습니다.':''));return}
 const had=n?nm(n-1)+'까지 저장했습니다. ':'';
 if(touchy)S('화면을 한 번 만져 주시면 다시 듣습니다.');
 else if(!rec){$('recB').textContent='마이크 끄기';if(n<cur.vs.length)S('듣고 있습니다. '+nm(n)+'부터 읽으시면 저절로 녹음합니다.')}
 else if(rec.rest&&!rec.said)S('듣고 있습니다. '+nm(Math.max(n,rec.from-1))+'부터 읽으시면 저절로 녹음합니다.');
 else if(rec.rest)S(had+'쉬는 중입니다. 다시 읽으시면 저절로 이어집니다.');
 else if(!rec.ps)S(had+'녹음하고 있습니다. 쉬시면 저절로 멈춥니다.')}
let gone=0;
window.Auto={touch,listen:()=>listen(),off,draw,press,home(){if(live||on||mic){live=false;off()}},
 away(){gone=Date.now();[...wait].forEach(f=>f());if(on||mic)off()},back(){if(live&&Date.now()-gone<180000)listen();else live=false}};
$('flC').addEventListener('change',()=>{if(!Follow.on){live=false;if(rec&&rec.auto)stopRec();off();drawRead()}});
document.addEventListener('pointerdown',touch,true);
$('readB').addEventListener('click',()=>{if(live&&$('nxB').classList.contains('hide')){live=false;off()}});
$('aud').addEventListener('play',()=>{if(!rec&&on){live=false;off();drawRead()}});

/* 쉰 부분 빼고 한 파일로 저장: 구간을 읽은 차례대로 잇고, 1.2초 넘게 조용한 곳은 0.9초만 남김. 모두 이 기기 안에서 */
const R=16000,FR=320;
function keep(x){const n=Math.floor(x.length/FR),e=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<FR;j++){const v=x[i*FR+j];s+=v*v}e[i]=Math.sqrt(s/FR)}
 const o=Array.from(e).sort((a,b)=>a-b),fl=o[Math.floor(n*.1)]||0,pk=o[Math.floor(n*.95)]||0,th=Math.min(Math.max(.003,fl*3),Math.max(.003,pk*.15)),L=[];
 for(let i=0;i<n;){if(e[i]<=th){i++;continue}let k=i;while(k<n&&e[k]>th)k++;if(k-i>=2){const a=Math.max(0,i-20),z=Math.min(n,k+25),p=L[L.length-1];if(p&&i-p[2]<=60){p[1]=z;p[2]=k}else L.push([a,z,k])}i=k}
 return L.map(([a,z])=>[a*FR,z*FR])}
window.PilsaJoin={keep};
function lame(){return window.lamejs?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='follow/lame.min.js';s.onload=ok;s.onerror=no;document.head.append(s)})}
async function join(list,say){await lame();const enc=new lamejs.Mp3Encoder(1,R,64),parts=[];let sec=0,all=0;
 for(let i=0;i<list.length;i++){say(Math.round(i/list.length*100));const o=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,R),buf=list[i].buf||await list[i].blob.arrayBuffer();
  const d=await new Promise((ok,no)=>{const p=o.decodeAudioData(buf.slice(0),ok,no);if(p&&p.catch)p.catch(no)}),x=d.getChannelData(0);all+=x.length/R;
  const K=keep(x);for(const [a,z] of K){const y=new Int16Array(z-a),F=160;for(let j=a;j<z;j++){const g=Math.min(1,(j-a)/F,(z-1-j)/F);y[j-a]=Math.max(-1,Math.min(1,x[j]*g))*32767}
   for(let j=0;j<y.length;j+=1152*20){const m=enc.encodeBuffer(y.subarray(j,j+1152*20));if(m.length)parts.push(new Uint8Array(m));if(j%(1152*200)===0)await new Promise(r=>setTimeout(r))}sec+=y.length/R}}
 const m=enc.flush();if(m.length)parts.push(new Uint8Array(m));return {blob:new Blob(parts,{type:'audio/mpeg'}),sec,all}}
let busyJ=false;$('oneB').onclick=async()=>{if(busyJ||rec||!segs.length)return;busyJ=true;const S=t=>{$('oneS').textContent=t;$('oneS').classList.remove('hide')},L=inOrder(),l=cur.l;S('잇고 있습니다…');
 try{const r=await join(L,p=>S('잇고 있습니다… '+p+'%')),a=document.createElement('a');a.href=URL.createObjectURL(r.blob);a.download=l.replace(/[\\/:*?"<>|]/g,' ')+' 낭독.mp3';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  const cut=Math.round(r.all-r.sec);S('저장했습니다. 길이 '+mmss(r.sec)+(cut>0?' (쉰 부분 '+mmss(cut)+' 뺌)':''))}
 catch(e){S('한 파일로 잇지 못했습니다. 녹음마다 ‘저장’을 눌러 주세요.')}busyJ=false};
})();
