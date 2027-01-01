(function(){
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
