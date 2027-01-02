/* 묵상 노트(2027-01-01): 하루 한 장. 앞 장·오늘 장·뒷장을 읽고 오늘 장을 더 읽은 뒤 적고, 저녁에 A를 점검합니다.
   칸과 차례는 목사님이 쓰시는 종이 노트를 따랐습니다.
   글은 이 화면에서 암호(AES-GCM)로 바꾼 뒤 서버 '묵상' 탭과 이 기기에 둡니다. 푸는 열쇠는 로그인한 본인만 서버에서 받고, 기기에는 남기지 않습니다.
   index.html의 $ esc ymd key api chap seq P tr show 를 함께 씁니다. */
(()=>{
const CSS=`
#ntGo{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:18px 0 0;padding:18px 20px;border:1.5px solid var(--br2);border-radius:16px;background:#fff;color:var(--br2);font:inherit;text-align:left;cursor:pointer;word-break:keep-all}
#ntGo.hide{display:none}#ntGo b{display:block;font-family:"Noto Serif KR",serif;font-size:24px}#ntGo span span{display:block;font-size:18px;color:#5d4f45}#ntGo i{font-style:normal;font-size:24px}
#note{max-width:680px;margin:0 auto;padding:24px 0 50px;word-break:keep-all;overflow-wrap:break-word}
#note h1{margin:14px 0 4px;font-family:"Noto Serif KR",serif;font-size:31px;line-height:1.35;color:#2b211b}#note h1:focus{outline:none}
#note h2{margin:0;font-size:21px;color:#2b211b}#note h2 small{font-size:18px;font-weight:400;color:#5d4f45;margin-left:6px}
#note .s{border-top:1px solid var(--line);margin-top:26px;padding-top:22px}#note p{margin:6px 0 0}
#ntW{scroll-margin-top:calc(38vh + 76px)}.nt-ph{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}.nt-ph button{aspect-ratio:3/4;border:1px solid var(--line);border-radius:10px;overflow:hidden;padding:0;background:#f6f1ec;font:inherit;font-size:16px;color:#6b5a4e;cursor:pointer}.nt-ph img{width:100%;height:100%;object-fit:cover;display:block}#ntPin{position:sticky;top:0;z-index:6;background:#fff;border-bottom:1px solid var(--line);margin:0 -4px 16px;padding:8px 4px 0}#ntPin div{height:38vh;overflow:auto;background:#f6f1ec;border-radius:10px;-webkit-overflow-scrolling:touch}#ntPin img{width:100%;display:block}#ntPin .big img{width:220%;max-width:none}#ntPin p{display:flex;gap:18px;justify-content:center;flex-wrap:wrap}.nt-y2{margin-top:20px;border-top:1px solid var(--line)}.nt-k{display:flex;align-items:flex-start;gap:4px}.nt-k textarea{flex:1;min-width:0}.nt-k button{flex:0 0 48px;height:48px;margin-left:-10px;border:0;background:none;display:grid;place-items:center;cursor:pointer;padding:0}.nt-k i{width:28px;height:28px;border:1.5px solid var(--br2);border-radius:7px;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:18px;color:#fff}.nt-k.on i{background:var(--br2)}.nt-k.on textarea{color:#6b625b;text-decoration:line-through}.nt-pin{max-width:220px;letter-spacing:.5em;font-size:28px;text-align:center;-webkit-text-security:disc}#ntS{background:#fff}#note .nt-box p:not(.t){font-size:18px}.nt-un{display:flex;flex-wrap:wrap;gap:0 22px}#note .t{font-size:18px;color:#5d4f45}#note .lnk{font-size:18px;min-height:44px}
#note .btn{min-height:56px;padding:12px 20px}#note .w{display:block;width:100%;margin-top:12px}
#note .ln{background:#fff;color:var(--br2);border:1.5px solid #a08775}
#note textarea{display:block;width:100%;min-height:0;margin:8px 0 0;padding:0 4px;border:0;border-radius:0;font-size:20px;line-height:40px;resize:none;overflow:hidden;background:repeating-linear-gradient(transparent 0 39px,#cbbfb4 39px 40px)}
#note textarea:focus{outline:none;background-color:#fbf8f5}#note textarea:focus-visible{box-shadow:-4px 0 0 var(--br2)}
#note label{margin:0;font-size:21px;color:#2b211b}#note .f{margin-top:22px}
.nt-r{display:flex;align-items:center;gap:14px;width:100%;min-height:58px;padding:8px 4px;border:0;border-bottom:1px solid var(--line);background:none;font:inherit;font-size:20px;text-align:left;color:#2b211b;cursor:pointer}
.nt-r i{flex:none;width:28px;height:28px;border:1.5px solid #897a6e;border-radius:6px;font-style:normal;font-size:20px;line-height:25px;text-align:center}.nt-r.on i{background:var(--br2);border-color:var(--br2);color:#fff}.nt-r.on{color:#6b5a4e}
.nt-r em{margin-left:auto;font-style:normal;font-size:18px;color:var(--br2);white-space:nowrap}
.nt-pr{border:1.5px solid #6b5a4e;border-radius:4px;padding:18px 16px;margin-top:26px}
.nt-p{padding:14px 0 16px;border-bottom:1px solid var(--line)}.nt-p:last-of-type{border-bottom:0}.nt-p p b{color:var(--br2)}
.nt-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}.nt-g.two{grid-template-columns:1fr 1fr}
.nt-g button{min-height:52px;padding:4px;border:1.5px solid #a08775;border-radius:10px;background:#fff;color:var(--br2);font:inherit;font-size:18px;cursor:pointer}.nt-g button[aria-pressed=true]{background:var(--br2);border-color:var(--br2);color:#fff;font-weight:700}
.nt-box{background:var(--soft);border-radius:14px;padding:18px 18px 20px;margin-top:20px}#note .nt-box textarea:focus{background-color:#fff}
#note details{border-top:1px solid var(--line);margin-top:26px;padding-top:6px}#note summary{min-height:52px;padding:12px 0;font-size:21px;font-weight:700;color:var(--br2);cursor:pointer}
.nt-memo{border:1.5px dashed #a08775;border-radius:4px;padding:14px 12px;margin-top:26px}
#ntSt{position:sticky;bottom:0;margin:22px 0 0;padding:8px 0;background:#fff;text-align:center;font-size:18px;color:#5d4f45}#ntSt:empty{display:none}#ntSt.bad{color:#8f2a20;font-weight:700}
.nt-v{margin-top:14px;font-size:21px;line-height:1.9}.nt-v div{display:flex;gap:10px;padding:5px 0}.nt-v i{flex:none;min-width:28px;font-style:normal;font-size:16px;line-height:2.5;color:var(--br)}
.nt-l{display:block;width:100%;padding:16px 4px;border:0;border-bottom:1px solid var(--line);background:none;font:inherit;text-align:left;cursor:pointer}.nt-l b{display:block;font-size:20px;color:var(--br2)}.nt-l span{display:block;font-size:18px;color:#5d4f45}
.nt-y,.nt-m,.nt-c{display:grid;gap:10px;margin-top:20px}.nt-m{grid-template-columns:repeat(3,1fr)}.nt-c{grid-template-columns:repeat(7,1fr);gap:4px}
.nt-y>*,.nt-m>*,.nt-c>*{display:flex;align-items:center;justify-content:center;min-height:62px;padding:0;border:1.5px solid transparent;border-radius:12px;background:none;font:inherit;font-size:21px;color:#a89b90}.nt-c>*{min-height:48px;font-size:19px;border-radius:10px}.nt-c em{min-height:32px;font-style:normal;font-size:16px;color:#5d4f45}
.nt-y button,.nt-m button,.nt-c button{border-color:var(--br2);color:var(--br2);font-weight:700;cursor:pointer}.nt-c button{background:var(--br2);color:#fff}
#note button:focus-visible,#note summary:focus-visible,#ntGo:focus-visible{outline:3px solid var(--br2);outline-offset:3px}
@media(max-width:640px){#note .btn.half{width:100%}}`;
const PLAN='plan-0001',G={A:'오늘',B:'이번 주',C:'이번 달'};
/* ---- 보관: N[번호]={v 암호글, o 풀린 글, d 아직 못 보냄} ---- */
let N={},since=0,K=null,opening=null,sendT=0,sending=null,lastBad='';
/* 잠금: L=잠금번호를 쓰는지, T=번호를 맞힌 뒤 받은 열림표. 노트를 나가면 버리고, 노트를 편 채 화면이 새로 열릴 때만 5분 동안 씀 */
let L=false,T='',closing=null,SUM=false,IMG=false;const TK=()=>key()+'_note_t',IDLE=5*6e4;
const setT=t=>{T=t||'';try{T?sessionStorage.setItem(TK(),JSON.stringify([T,Date.now()])):sessionStorage.removeItem(TK())}catch(e){}};
const napi=b=>api(Object.assign({action:'notes',t:T},b)),lapi=b=>api(Object.assign({action:'noteLock',t:T},b)).catch(()=>({ok:false,error:'인터넷 연결을 확인해 주세요.'}));
const LK=()=>key()+'_note';
const keep=()=>{const l={};for(const i in N)l[i]=[N[i].v,N[i].d?1:0];try{localStorage.setItem(LK(),JSON.stringify({s:since,l}))}catch(e){}};
const recall=()=>{N={};since=0;try{const a=JSON.parse(localStorage.getItem(LK()));since=a.s||0;for(const i in a.l)N[i]={v:a.l[i][0],d:a.l[i][1]}}catch(e){}};
const b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function lock(o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},K,new TextEncoder().encode(JSON.stringify(o)));return 'n'+b64(iv)+'.'+b64(new Uint8Array(c))}
async function unlock(v){const [a,c]=v.slice(1).split('.');return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(a)},K,un(c))))}
const LOCK={};function load(){if(opening)return opening;recall();return opening=(async()=>{
  const r=await napi({since});if(r.lock){L=true;throw LOCK}if(!r.ok)throw /알 수 없는|필사에서만/.test(r.error||'')?'묵상 노트를 준비하고 있습니다. 조금만 기다려 주세요.':r.error||'묵상 노트를 열지 못했습니다.';
  L=!!r.on;SUM=!!r.sum;IMG=!!r.img;K=await crypto.subtle.importKey('raw',un(r.key),'AES-GCM',false,['encrypt','decrypt']);
  for(const i in N)if(N[i].v)N[i].o=await unlock(N[i].v).catch(()=>null);
  for(const x of r.list){const o=x.v?await unlock(x.v).catch(()=>null):null,n=N[x.id];since=Math.max(since,x.m);
   if(n&&n.d&&(!o||!n.o||n.o.t>o.t)&&!(x.v===''&&n.v))continue;N[x.id]={v:x.v,o,d:0}}
  keep();send();if(IMG)phOk=phLoad()})().catch(e=>{opening=null;throw typeof e==='string'||e===LOCK?e:'인터넷 연결을 확인해 주세요.'})}
/* 적는 대로 이 기기에 바로 두고, 잠시 쉬시면 서버로 보냄 */
async function put(id,o){o.t=Date.now();const n=N[id]=N[id]||{};n.o=o;n.w=(n.w||0)+1;const w=n.w;stat('적는 중…');const v=await lock(o);if(n.w!==w)return;n.v=v;n.d=1;keep();clearTimeout(sendT);sendT=setTimeout(send,1200)}
function del(id){N[id]={v:'',o:null,d:1};keep();return send()}
function send(){clearTimeout(sendT);return sending=sending||post().finally(()=>{sending=null})}
async function post(){let bad='';
 for(const id of Object.keys(N)){const n=N[id];if(!n.d)continue;const v=n.v;
  try{const r=await napi(v?{op:'put',id,v}:{op:'del',id});if(r.lock){L=true;bad='노트가 다시 잠겼습니다. 나갔다가 번호를 넣고 열어 주세요. 적으신 글은 이 기기에 있습니다.';break}if(!r.ok)throw r.error;if(N[id]&&N[id].v===v){N[id].d=0;keep()}}catch(e){bad=/너무 깁니다/.test(e)?e:'아직 보내지 못했습니다. 이 기기에는 적어 두었습니다.';break}}
 lastBad=bad;if(bad){stat(bad,1);sendT=setTimeout(send,20000)}else if(Object.values(N).some(n=>n.d))sendT=setTimeout(send,600);else stat('저장했습니다.')}
/* 잠근 노트는 나가는 즉시 화면과 기억에서 지움. 아직 못 보낸 글은 보낸 뒤에 지움 */
function seal(){if(!L||closing)return;try{sessionStorage.removeItem(TK())}catch(e){}box().innerHTML='';here='';E=null;
 closing=(async()=>{for(let i=0;i<3&&K&&Object.values(N).some(n=>n.d);i++)await send();if(K)await phSend()})().catch(()=>{}).finally(()=>{clearTimeout(sendT);T='';K=null;N={};phClear();opening=null;closing=null;goBtn()})}
/* ---- 손글씨 사진 ---- 휴대폰에서 줄이고(긴 쪽 1600) 암호로 바꾼 뒤에만 올림. Q=아직 못 올린 것(기기에도 암호로 둠), PH=지금 펴 본 것 */
let Q={},PH={},RD=null,pin='',phT=0,phBusy=null,phOk=null;const DK=()=>key()+'_note_gd',pid=i=>key()+'|'+i;
const idb=f=>new Promise((ok,no)=>{const o=indexedDB.open('pilsa_note',1);o.onupgradeneeded=()=>o.result.createObjectStore('img');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('img','readwrite'),q=f(t.objectStore('img'));t.oncomplete=()=>{o.result.close();ok(q&&q.result)};t.onerror=t.onabort=()=>{o.result.close();no(t.error)}}}).catch(()=>null);
const iapi=b=>api(Object.assign({action:'noteImg',t:T},b)),gone=()=>{try{return JSON.parse(localStorage.getItem(DK()))||[]}catch(e){return []}};
async function phLoad(){const k=await idb(o=>o.getAllKeys())||[],p=key()+'|';for(const i of k)if(i.startsWith(p)&&!Q[i.slice(p.length)]){const v=await idb(o=>o.get(i));if(v)Q[i.slice(p.length)]=v}setTimeout(phSend)}
function phSend(){clearTimeout(phT);return phBusy=phBusy||(async()=>{
  for(const i of gone()){const x=await iapi({op:'del',id:i}).catch(()=>({}));if(!x.ok)break;localStorage.setItem(DK(),JSON.stringify(gone().filter(z=>z!==i)))}
  for(const i of Object.keys(Q)){const x=await iapi({op:'put',id:i,v:Q[i]}).catch(()=>({}));if(x.ok){delete Q[i];await idb(o=>o.delete(pid(i)));phDraw();continue}
   if(PH[i])PH[i].bad=x.error||'';phDraw();if(!x.lock)phT=setTimeout(phSend,x.full?36e5:20000);return}})().finally(()=>{phBusy=null})}
const phClear=()=>{clearTimeout(phT);Object.values(PH).forEach(p=>p.url&&URL.revokeObjectURL(p.url));PH={};Q={};RD=null;pin=''};
window.addEventListener('online',()=>K&&IMG&&phSend());
async function phGet(i){const p=PH[i]=PH[i]||{};if(p.blob)return p;await phOk;let v=Q[i];if(!v){const x=await iapi({id:i});if(!x.ok)throw x.error;v=x.v}
 const [a,c]=v.slice(1).split('.');p.blob=new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:un(a)},K,un(c))],{type:'image/jpeg'});p.url=URL.createObjectURL(p.blob);return p}
const shrink=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),m=new Image();m.onerror=()=>{URL.revokeObjectURL(u);no('bad')};m.onload=()=>{const k=Math.min(1,1600/Math.max(m.naturalWidth,m.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(m.naturalWidth*k);c.height=Math.round(m.naturalHeight*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(m,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no('bad'),'image/jpeg',.78)};m.src=u});
async function phAdd(files){const e=E,l=[...files].slice(0,4),ids=[];if(!l.length)return;if((e.im||[]).length+l.length>8){RD={id:e.id,err:'한 노트에 사진은 여덟 장까지 붙일 수 있습니다.'};return phDraw()}
 RD={id:e.id,msg:'사진을 붙이는 중입니다…'};phDraw();
 for(const f of l)try{const b=await shrink(f),i='g-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K,await b.arrayBuffer()));
   Q[i]='n'+b64(iv)+'.'+b64(c);PH[i]={blob:b,url:URL.createObjectURL(b)};await idb(o=>o.put(Q[i],pid(i)));e.im=(e.im||[]).concat(i);ids.push(i)}catch(x){}
 if(!ids.length){RD={id:e.id,err:'사진을 열지 못했습니다. 다른 사진으로 해 보세요.'};return phDraw()}
 if(E===e)save();else put(e.id,Object.assign({},e));phSend();RD=null;if(SUM)phRead(e,ids);else phDraw()}
async function phRead(e,ids){RD={id:e.id,ids,msg:'AI가 사진을 읽어 옮겨 적고 있습니다. 조금만 기다려 주세요…'};phDraw();let x;
 try{const imgs=[];for(const i of ids.slice(0,4)){const u=new Uint8Array(await (await phGet(i)).blob.arrayBuffer());let t='';for(let n=0;n<u.length;n+=8192)t+=String.fromCharCode(...u.subarray(n,n+8192));imgs.push(btoa(t))}x=await api({action:'noteRead',t:T,imgs})}catch(z){x={error:'인터넷 연결을 확인해 주세요. 사진은 이 기기에 있습니다.'}}
 if(!K||!RD||RD.id!==e.id)return;if(!x.ok){RD={id:e.id,ids,err:x.error,again:1};return phDraw()}
 const was=JSON.stringify(Object.assign({},e));phFill(e,x);RD={id:e.id,ids,was,x,to:phWhere(e,x),none:!FS.some(f=>x[f])&&!x.pr.length};
 if(E===e){save();if(here==='day'||here==='old')redraw()}else put(e.id,Object.assign({},e))}
/* 읽은 글을 칸에 넣음. 이미 적으신 글은 그대로 두고 뒤에 이어 적음 */
const FS=['kw','line','why','body','pray','ans','thx','memo'];
function phFill(e,x){FS.forEach(f=>{if(x[f])e[f]=(e[f]||'').trim()?e[f].trim()+(f==='kw'?', ':'\n')+x[f]:x[f]});
 x.pr.forEach(q=>{const o={g:q.g,t:q.t};if(q.k==='done')o.k=1;else if(q.k==='not'&&q.g==='A')o.k=0;const z=e.pr.find(p=>!p.t);if(z){delete z.k;Object.assign(z,o)}else if(e.pr.length<8)e.pr.push(o);else e.memo=(e.memo?e.memo+'\n':'')+'할 일: '+q.t})}
/* 사진에 적힌 날짜나 장이 이 노트와 다르면 옮길 곳을 알려 줌 */
function phWhere(e,x){let d='',m=/^(?:(\d{4})-)?(\d\d)-(\d\d)$/.exec(x.date);if(m){let y=+(m[1]||today().slice(0,4)),t=new Date(y,m[2]-1,+m[3]);if(!m[1]&&ymd(t)>today())t=new Date(--y,m[2]-1,+m[3]);if(t.getMonth()===m[2]-1&&ymd(t)<=today())d=ymd(t)}
 const b=P.books.indexOf(x.book.replace(/\s/g,''))+1;let c=b?[b,x.chapter]:null;if(c&&at(c)<0)c=null;
 return (d&&d!==e.d)||(c&&at(c)!==at(e.x))?{d:d||e.d,x:c||e.x}:null}
function phMove(){const t=RD.to,x=RD.x,ids=RD.ids,o=JSON.parse(RD.was);if(t.d===E.d){E.x=t.x;E.rd={};RD.to=null;save();return redraw()}
 const n=Object.assign(fresh(t.x),{d:t.d,end:t.d,im:ids.slice()});phFill(n,x);['kw','line','why','body','pray','ans','thx','memo','pr'].forEach(f=>{if(o[f]===undefined)delete E[f];else E[f]=o[f]});E.im=(E.im||[]).filter(i=>!ids.includes(i));save();const id=n.id;delete n.id;put(id,n);RD=null;pin='';old=true;pv=t.d.split('-').slice(0,2);E=Object.assign(n,{id});go('old')}
function phDel(i){if(!confirm('이 사진을 지울까요?\n지운 사진은 되살릴 수 없습니다.'))return;E.im=E.im.filter(z=>z!==i);if(pin===i)pin='';save();phForget([i]);redraw()}
function phForget(l){l.forEach(i=>{delete Q[i];idb(o=>o.delete(pid(i)))});try{localStorage.setItem(DK(),JSON.stringify(gone().concat(l)))}catch(e){}phSend()}
function phDraw(){const b=$('ntPh');if(!b||!E)return;const l=E.im||[],R=RD&&RD.id===E.id?RD:null,wait=l.filter(i=>Q[i]).length,bad=l.map(i=>PH[i]&&Q[i]&&PH[i].bad).find(Boolean);
 b.innerHTML=(l.length?'<div class="nt-ph">'+l.map((i,n)=>`<button type="button" data-ph="${i}" aria-label="사진 ${n+1} 크게 보기">${PH[i]&&PH[i].url?`<img src="${PH[i].url}" alt="">`:'<span>'+(PH[i]&&PH[i].no?'아직 불러오지 못함':'여는 중')+'</span>'}</button>`).join('')+'</div>':'')
  +(wait?`<p class="t" style="margin-top:8px">${bad?esc(bad):'사진 '+wait+'장을 올리는 중입니다.'} 이 기기에는 저장되어 있습니다.</p>`:'')
  +(R?R.msg?`<p class="t" style="margin-top:10px"><b>${R.msg}</b></p>`:R.err?`<p class="pf-err" style="margin-top:10px">${esc(R.err)}</p>${R.again?'<p><button class="lnk" type="button" data-pa="again">다시 읽기</button></p>':''}`
   :R.x?`<div class="nt-box"><h2>${R.none?'읽은 글이 없습니다':'아래 칸에 옮겨 적었습니다'}</h2><p class="t">${R.none?'사진은 노트에 붙여 두었습니다.':(JSON.stringify(R.x).includes('□')?'□는 못 읽은 글자입니다. ':'')+'사진과 견주어 보시고 다르면 고쳐 주세요.'}</p>${R.to?`<p style="margin-top:12px">사진에는 ${day1(R.to.d)} ${jg(R.to.x)}으로 적혀 있습니다.</p><button class="btn ln w" type="button" data-pa="to" style="margin-top:8px">${R.to.d===E.d?'이 노트를 '+jg(R.to.x)+'으로 바꾸기':day1(R.to.d)+' 묵상으로 옮기기'}</button>`:''}${R.none?'':'<div class="nt-g two" style="margin-top:12px"><button type="button" data-pa="see">사진 보며 고치기</button><button type="button" data-pa="undo">옮긴 글 빼기</button></div>'}</div>`:'':'');
 b.querySelectorAll('[data-ph]').forEach(x=>x.onclick=()=>{pin=x.dataset.ph;redraw()});
 b.querySelectorAll('[data-pa]').forEach(x=>x.onclick=()=>{const a=x.dataset.pa;if(a==='again')phRead(E,RD.ids);else if(a==='to')phMove();else if(a==='see'){pin=RD.ids[0];redraw();$('ntW').scrollIntoView()}else{const o=JSON.parse(RD.was);FS.concat('pr').forEach(f=>{if(o[f]===undefined)delete E[f];else E[f]=o[f]});RD=null;save();redraw()}});
 l.forEach(i=>{if(!(PH[i]&&(PH[i].url||PH[i].no||PH[i].go))){PH[i]=Object.assign(PH[i]||{},{go:1});phGet(i).catch(()=>{PH[i].no=1}).then(()=>{if(PH[i])PH[i].go=0;phDraw();pinDraw()})}})}
const pinBox=()=>pin&&(E.im||[]).includes(pin)?'<div id="ntPin"><div></div><p><button class="lnk" type="button" data-pn="big">더 크게</button><button class="lnk" type="button" data-pn="next">다음 사진</button><button class="lnk" type="button" data-pn="del">지우기</button><button class="lnk" type="button" data-pn="x">닫기</button></p></div>':'';
function pinDraw(){const b=$('ntPin');if(!b)return;const d=b.querySelector('div'),p=PH[pin];d.innerHTML=p&&p.url?`<img src="${p.url}" alt="손글씨 노트 사진">`:'';b.querySelector('[data-pn=next]').classList.toggle('hide',E.im.length<2);
 b.querySelectorAll('[data-pn]').forEach(x=>x.onclick=()=>{const a=x.dataset.pn;if(a==='big'){x.textContent=d.classList.toggle('big')?'작게':'더 크게'}else if(a==='next'){pin=E.im[(E.im.indexOf(pin)+1)%E.im.length];pinDraw()}else if(a==='del')phDel(pin);else{pin='';redraw()}})}
window.noteClose=()=>{if($('note').classList.contains('hide'))seal()};
const stat=(t,b)=>{const e=$('ntSt');if(e){e.textContent=t;e.classList.toggle('bad',!!b)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&K)send()});window.addEventListener('online',()=>K&&send());
/* ---- 진도 ---- */
const today=()=>ymd(new Date()),eve=()=>new Date().getHours()>=18;
const jg=x=>P.books[x[0]-1]+' '+x[1]+(x[0]===19?'편':'장'),day1=d=>{const a=d.split('-');return +a[1]+'월 '+ +a[2]+'일'},dow=d=>'일월화수목금토'[new Date(d+'T00:00:00').getDay()];
const at=x=>seq().findIndex(y=>y[0]===x[0]&&y[1]===x[1]),near=(x,n)=>seq()[at(x)+n]||null;
const plan=()=>(N[PLAN]||{}).o;
const all=()=>Object.keys(N).filter(i=>i!==PLAN&&N[i].o).map(i=>Object.assign(N[i].o,{id:i})).sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:b.s-a.s);
const wrote=e=>!!(e.kw||e.line||e.body||e.pray||e.ans||e.thx||e.memo||e.pr.some(p=>p.t)||(e.im||[]).length);
const fresh=x=>({id:'m-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),x,d:today(),s:Date.now(),rd:{},pr:[{g:'A',t:''}]});
const shown=new Set();let renew=false,pv=[],E=null,old=false,slot=null,ask=false,moreR=false;
const save=()=>{const o=Object.assign({},E);delete o.id;put(E.id,o).catch(()=>{});Object.assign(E,{t:o.t});N[E.id].o=E;
 const p=plan();if(!old&&p&&p.e!==E.id)put(PLAN,Object.assign({},p,{x:E.x,e:E.id}))};
/* 장을 옮길 때는 바로 앞 자리를 b에 남겨 되돌아갈 수 있게 함 */
const move=(x,end)=>{const p=plan();put(PLAN,{x,e:'',b:p?{x:E?E.x:p.x,e:E&&N[E.id]?E.id:'',end:end||'',d:today()}:null});E=null;go('day')};
function goBack(){const b=plan().b;if(b.e&&N[b.e]&&N[b.e].o){const e=N[b.e].o;if(b.end)e.end=b.end;else delete e.end;put(b.e,e)}put(PLAN,{x:b.x,e:b.e});E=null;go('day')}
function current(){const p=plan();if(!p)return null;const e=p.e&&N[p.e]&&N[p.e].o?Object.assign(N[p.e].o,{id:p.e}):null;ask=false;
 const neu=x=>E&&!old&&at(E.x)===at(x)&&!N[E.id]&&E.d===today()?E:fresh(x);
 if(!e)return neu(p.x);
 if(e.end&&e.end<today()){const n=near(e.x,1);return neu(n||[1,1])}
 if(!e.end&&e.d<today()&&e.on!==today()&&wrote(e))ask=true;
 return e}
/* ---- 화면 ---- */
const box=()=>$('ntB');let here='';
function go(v,top=true){here=v;VIEW[v]();document.querySelectorAll('#ntB textarea').forEach(grow);if(top)window.scrollTo(0,0)}
function grow(t){t.style.height='auto';t.style.height=Math.max(t.dataset.n*40,t.scrollHeight)+'px'}
const ta=(f,n,ph='',max=3000,v)=>`<textarea data-f="${f}" data-n="${n}" rows="${n}" maxlength="${max}" id="nt-${f}"${ph?` placeholder="${ph}"`:''}>${esc(v!==undefined?v:E[f]||'')}</textarea>`;
const fld=(f,l,n,ph,max)=>`<div class="f"><label for="nt-${f}">${l}</label>${ta(f,n,ph,max)}</div>`;
const on=(s,f)=>box().querySelectorAll(s).forEach(b=>b.onclick=()=>f(b.dataset.a,b));
function slots(e){const a=near(e.x,-1),z=near(e.x,1),o=[];if(a)o.push(['p',a]);o.push(['m',e.x]);if(z)o.push(['n',z]);o.push(['r1',e.x,'다시 읽기'],['r2',e.x,'한 번 더 읽기']);if(e.rd.r2)o.push(['r3',e.x,'한 번 더 읽기']);return o}
const openA=e=>e.pr.map((p,i)=>[p,i]).filter(([p])=>p.t&&p.g==='A');
const BACK='<button class="lnk" type="button" data-b>';
const shared=()=>FAM.length>0,LATER=()=>key()+'_note_later';
const safe=()=>offer()?'':'<p class="t">이 묵상 노트는 본인에게만 열립니다. 마음 편히 적으세요.</p>'+(shared()&&!L&&localStorage.getItem(LATER())?'<p class="t">이 휴대폰을 함께 쓰는 가족은 이름을 누르면 볼 수 있습니다.</p>':'');
const offer=()=>shared()&&!L&&!localStorage.getItem(LATER())?`<div class="nt-box"><h2>가족과 함께 쓰는 휴대폰입니다</h2><p>지금은 가족이 내 이름을 누르면 이 노트를 볼 수 있습니다. 잠금번호를 정하시면 나만 엽니다.</p><div class="nt-g two"><button type="button" data-a="lk" style="background:var(--br2);color:#fff;font-weight:700">잠금번호 정하기</button><button type="button" data-a="lt">나중에</button></div></div>`:'';
/* 저녁 점검 칸(오늘 것과 어제 것이 같은 모양) */
function eveBox(e,title){const l=openA(e);if(!l.length)return '';
 return `<div class="nt-box" data-eve="${e.id}"><h2>${title}</h2><p class="t">오늘(A) 할 일을 하셨는지 표시해 주세요.</p>`+l.map(([p,i])=>`<div class="nt-p"><p>${esc(p.t)}</p><div class="nt-g two"><button type="button" data-d="1" data-i="${i}" aria-pressed="${p.k===1}">했어요</button><button type="button" data-d="0" data-i="${i}" aria-pressed="${p.k===0}">못 했어요</button></div></div>`).join('')+
 (l.some(([p])=>p.k===0)?e===E?'<p style="margin-top:12px"><button class="lnk" type="button" data-wy>못 한 이유 적기</button></p>':`<div class="f"><label for="nt-why-${e.id}">A를 다 마치지 못한 이유</label><textarea id="nt-why-${e.id}" data-why rows="2" data-n="2" maxlength="1000">${esc(e.why||'')}</textarea></div>`:'')+'</div>'}
function bindEve(){box().querySelectorAll('[data-eve]').forEach(w=>{const e=w.dataset.eve===E.id?E:N[w.dataset.eve].o,sv=()=>e===E?save():put(w.dataset.eve,e);
 w.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const p=e.pr[b.dataset.i],v=+b.dataset.d;p.k=p.k===v?undefined:v;if(p.k===undefined)delete p.k;sv();redraw()});
 const g=w.querySelector('[data-wy]');if(g)g.onclick=()=>{$('nt-why').focus();$('nt-why').scrollIntoView({block:'center'})};
 const y=w.querySelector('[data-why]');if(y)y.oninput=()=>{e.why=y.value;grow(y);sv()}})}
/* 한 줄 정리와 키워드: 누를 때만 '주신 말씀' 칸을 보냄. 빈칸은 바로 채우고, 적으신 칸은 여쭌 뒤에 바꿈. got=마지막으로 받은 것 */
let got=null;const FN={line:'한 줄 정리',kw:'키워드'};
function sumDraw(m,bad){const b=$('ntSm');if(!b)return;if(m){b.innerHTML=`<p class="${bad?'pf-err':'t'}" style="margin-top:10px">${esc(m)}</p>`;return}
 if(!got||got.id!==E.id){b.innerHTML='';return}
 const ask=['line','kw'].filter(k=>got.ask[k]),row=k=>`<p style="margin-top:8px"><b>${FN[k]}</b><br>${esc(got[k])}</p>`;
 b.innerHTML=`<div class="nt-box"><h2>${ask.length?'이렇게 정리했습니다':'노트에 넣었습니다'}</h2>${row('line')}${row('kw')}${ask.length?`<p class="t" style="margin-top:12px">${ask.length===2?'두 칸 모두':'‘'+FN[ask[0]]+'’ 칸에'} 이미 적으신 글이 있습니다.</p><div class="nt-g two"><button type="button" data-z="1">바꿔 넣기</button><button type="button" data-z="0">그대로 두기</button></div>`:'<p style="margin-top:12px"><button class="lnk" type="button" data-z="2">위로 가서 고치기</button></p>'}</div>`;
 b.querySelectorAll('[data-z]').forEach(x=>x.onclick=()=>{if(x.dataset.z==='2'){$('nt-line').focus();$('ntW').scrollIntoView();return}
  if(x.dataset.z==='1'){ask.forEach(sumPut);got.ask={};save();sumDraw()}else{got=null;sumDraw()}})}
const sumPut=k=>{E[k]=got[k];const t=$('nt-'+k);if(t){t.value=got[k];grow(t)}};
function sumGo(){const b=$('ntSum'),e=E,text=(E.body||'').trim();got=null;if(text.length<20)return sumDraw('‘하나님께서 주신 말씀’을 조금 더 적으신 뒤에 눌러 주세요.',1);
 b.disabled=true;sumDraw('정리하고 있습니다…');
 api({action:'noteSum',t:T,text}).catch(()=>({error:'인터넷 연결을 확인해 주세요.'})).then(x=>{if($('ntSum'))$('ntSum').disabled=false;if(!E||E.id!==e.id||!$('ntSm'))return;if(!x.ok)return sumDraw(x.error,1);
  got={id:E.id,line:x.line,kw:x.kw,ask:{}};['line','kw'].forEach(k=>{if((E[k]||'').trim()&&E[k].trim()!==x[k])got.ask[k]=1;else sumPut(k)});save();sumDraw()})}
const redraw=()=>{const y=scrollY;go(here,false);scrollTo(0,y)};
/* 이어서 할 일: 마치지 않은 B·C와, 지난번에 못 한 A */
function carry(){const o=[];let first=true;all().forEach(e=>{if(e.id===E.id)return;e.pr.forEach((p,i)=>{if(p.t&&!p.x&&(p.g==='A'?first&&p.k===0:p.k!==1))o.push({e,p,i})});if(openA(e).length)first=false});return o.reverse().sort((a,b)=>a.p.g<b.p.g?-1:a.p.g>b.p.g?1:0)}
function carryBox(){const l=carry();return l.length?`<div class="nt-box"><h2>이어서 할 일</h2>`+l.map(({e,p},n)=>`<div class="nt-p"><p><b>${p.g} ${p.g==='A'?'못 한 일':G[p.g]}</b> · ${day1(e.d)}</p><p>${esc(p.t)}</p><div class="nt-g two">${p.g==='A'?`<button type="button" data-c="mv" data-n="${n}">오늘 다시 하기</button>`:`<button type="button" data-c="ok" data-n="${n}">했어요</button>`}<button type="button" data-c="x" data-n="${n}">그만 접어 두기</button></div></div>`).join('')+'</div>':''}
const PIN=(id,l,d)=>`<div class="f"><label for="${id}">${l}</label><input class="pf-in nt-pin" id="${id}" type="text" inputmode="numeric" maxlength="4" autocomplete="off"${d?` aria-describedby="${d}"`:''}></div>`,ERR='<p class="pf-err" id="ntE" role="alert"></p>';
const fail=t=>{$('ntE').textContent=t||''},ASKS=['어릴 때 가장 친했던 친구 이름은?','처음 다닌 학교 이름은?','어릴 때 살던 동네 이름은?'];
/* 번호나 답이 맞았을 때. renew=새 번호를 꼭 정해야 함(잊으셨던 경우) */
function opened(x){setT(x.t);opening=null;if(x.renew){renew=true;go('set');return}openNote()}
const VIEW={
 pin(){box().innerHTML=`<p>${BACK}← 나의 필사로</button></p><h1 tabindex="-1">잠긴 노트입니다</h1><form novalidate>${PIN('ntP','잠금번호 네 자리','ntE')}${ERR}<button class="btn w">열기</button></form><p style="margin-top:18px"><button class="lnk" type="button" data-a="fg">번호를 잊으셨나요?</button></p>`;
  const i=$('ntP'),f=box().querySelector('form'),b=f.querySelector('button');i.oninput=()=>{i.value=i.value.replace(/\D/g,'');if(i.value.length===4)f.onsubmit()};
  f.onsubmit=e=>{if(e)e.preventDefault();if(b.disabled)return;if(i.value.length!==4)return fail('숫자 네 자리를 넣어 주세요.');b.disabled=true;b.textContent='여는 중입니다…';fail('');lapi({op:'open',pin:i.value}).then(x=>{if(here!=='pin')return;if(x.ok)return opened(x);b.disabled=false;b.textContent='열기';i.value='';fail(x.error);i.focus()})};
  on('[data-b]',out);on('[data-a]',()=>go('forgot'));i.focus({preventScroll:true})},
 forgot(){box().innerHTML=`<p>${BACK}← 번호 넣기로</button></p><h1 tabindex="-1">번호를 잊으셨나요?</h1><p class="t">번호를 정하실 때 적으신 물음입니다. 답이 맞으면 새 번호를 정합니다.</p><form novalidate><div class="f"><label for="ntA" id="ntQ">물음을 불러오는 중입니다…</label><input class="pf-in" id="ntA" maxlength="40" autocomplete="off" style="margin-top:8px"></div>${ERR}<button class="btn w">확인</button></form><div class="s"><h2>답도 잊으셨으면</h2><p class="t">교회에 말씀해 주세요. 하루 동안 쓰실 임시 번호를 드립니다. 받으신 번호를 앞 화면에 넣으시면 됩니다. 적으신 글은 그대로 있습니다.</p></div>`;
  lapi({}).then(x=>{if($('ntQ'))$('ntQ').textContent=x.ok?x.q:x.error});
  const f=box().querySelector('form'),b=f.querySelector('button');f.onsubmit=e=>{e.preventDefault();if(b.disabled||!$('ntA').value.trim())return;b.disabled=true;fail('');lapi({op:'answer',a:$('ntA').value}).then(x=>{if(here!=='forgot')return;if(x.ok)return opened(x);b.disabled=false;fail(x.error)})};
  on('[data-b]',()=>go('pin'))},
 set(){box().innerHTML=`<p>${BACK}← ${renew?'나의 필사로':'묵상 노트로'}</button></p><h1 tabindex="-1">${renew?'새 잠금번호를 정해 주세요':'잠금번호 정하기'}</h1><p class="t">노트를 열 때마다 이 번호를 넣습니다.</p><form novalidate>${PIN('ntP','번호 네 자리')}${PIN('ntP2','한 번 더')}
  <div class="s"><h2>번호를 잊었을 때를 위한 물음</h2><p class="t">가족도 모르는 답으로 정해 주세요.</p><select id="ntS" aria-label="물음" style="margin-top:12px">${ASKS.map(q=>`<option>${q}</option>`).join('')}<option value="">직접 쓰기</option></select><div class="f hide" id="ntCq"><label for="ntC">내가 정한 물음</label><input class="pf-in" id="ntC" maxlength="60" autocomplete="off"></div><div class="f"><label for="ntA">답</label><input class="pf-in" id="ntA" maxlength="40" autocomplete="off"></div></div>${ERR}<button class="btn w">이 번호로 잠그기</button></form>`;
  ['ntP','ntP2'].forEach(k=>$(k).oninput=()=>{$(k).value=$(k).value.replace(/\D/g,'')});$('ntS').onchange=()=>$('ntCq').classList.toggle('hide',!!$('ntS').value);
  const f=box().querySelector('form'),b=f.querySelector('button');f.onsubmit=e=>{e.preventDefault();if(b.disabled)return;const p=$('ntP').value,q=$('ntS').value||$('ntC').value.trim();
   if(p.length!==4)return fail('숫자 네 자리를 넣어 주세요.');if(p!==$('ntP2').value)return fail('두 번호가 서로 다릅니다. 다시 넣어 주세요.');if(!q)return fail('물음을 적어 주세요.');
   b.disabled=true;fail('');lapi({op:'set',pin:p,q,a:$('ntA').value}).then(x=>{if(here!=='set')return;b.disabled=false;if(!x.ok)return fail(x.error);L=true;renew=false;setT(x.t);opening?go('day'):openNote()})};
  on('[data-b]',()=>renew?out():go('day'))},
 wait(){box().innerHTML='<p class="t" style="padding:40px 0;text-align:center">묵상 노트를 여는 중입니다…</p>'},
 start(){const p=plan();box().innerHTML=`<h1 tabindex="-1">어디서부터 묵상할까요?</h1><p class="t">하루에 성경 한 장씩 묵상합니다. 적으신 노트는 그대로 남습니다.</p>
  ${p?'':'<button class="btn w" type="button" data-a="one" style="margin-top:26px">창세기 1장부터 시작할게요</button>'}
  <div class="s"><h2>${p?'묵상할 장을 골라 주세요':'하던 곳부터 이어갈게요'}</h2><div class="row"><div class="f"><label for="ntBk">책</label><select id="ntBk">${P.books.map((n,i)=>`<option value="${i+1}">${n}</option>`).join('')}</select></div><div class="f"><label for="ntCh">장</label><select id="ntCh"></select></div></div>
  <p class="t" id="ntPv" aria-live="polite" style="margin-top:14px"></p><button class="btn ln w" type="button" data-a="here"></button></div>${p?'<p style="margin-top:18px">'+BACK+'← 묵상 노트로</button></p>':''}`;
  const b=$('ntBk'),c=$('ntCh'),pv=()=>{const x=[+b.value,+c.value];$('ntPv').textContent='첫날은 '+[near(x,-1),x,near(x,1)].filter(Boolean).map(jg).join(', ')+'을 읽습니다.';box().querySelector('[data-a=here]').textContent=jg(x)+'부터 시작하기'},
   fill=()=>{c.innerHTML=P.vc[b.value-1].map((_,i)=>`<option value="${i+1}">${i+1}${b.value==='19'?'편':'장'}</option>`).join('');pv()};
  if(p)b.value=p.x[0];b.onchange=fill;c.onchange=pv;fill();if(p){c.value=p.x[1];pv()}
  const set=x=>{old=false;
   if(p&&E&&at(E.x)===at(x))return go('day');
   if(!p||!E||E.end||!wrote(E))return move(x,E&&E.end);
   /* 적으신 글이 있으면 새 장으로 옮길지 여쭘 */
   const o=E.x;box().innerHTML=`<p>${BACK}← 장 다시 고르기</button></p><h1 tabindex="-1">적으신 글은 어떻게 할까요?</h1><p class="t">${jg(o)}에 적으신 글이 있습니다.</p><button class="btn w" type="button" data-a="t" style="margin-top:24px">글을 ${jg(x)}으로 옮길게요</button><button class="btn ln w" type="button" data-a="n">글은 ${jg(o)}에 두고 새로 적을게요</button>`;
   on('[data-b]',()=>go('start'));on('[data-a]',a=>{if(a==='n')return move(x);E.x=x;E.rd={};save();go('day')});window.scrollTo(0,0)};
  on('[data-a]',a=>set(a==='one'?[1,1]:[+b.value,+c.value]));on('[data-b]',()=>go('day'))},
 day(){old=false;E=current();if(!E)return VIEW.start();sheet()},
 old(){sheet()},
 read(){const [k,x,t]=slot,ck=tr+x.join('-');box().innerHTML=`<p>${BACK}← 묵상 노트로</button></p><div class="dayh"><h1 tabindex="-1">${jg(x)}${t?' <small style="font-size:20px">'+t+'</small>':''}</h1><div class="seg"><button type="button" data-t="krv" class="${tr==='krv'?'on':''}">개역개정</button><button type="button" data-t="new" class="${tr==='new'?'on':''}">새번역</button></div></div><div class="nt-v" id="ntV">본문을 불러오는 중입니다…</div><button class="btn w hide" type="button" data-a="ok">다 읽었어요</button>`;
  box().querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{const c=document.querySelector(`#work .seg [data-t=${b.dataset.t}]`);cur=null;c.click();go('read')});
  const s=slot;chap(...x).then(v=>{if(slot!==s||here!=='read'||ck!==tr+x.join('-'))return;$('ntV').innerHTML=v.map((l,i)=>`<div><i>${i+1}</i><span>${esc(l)}</span></div>`).join('');const b=box().querySelector('[data-a=ok]');b.classList.remove('hide');
   b.onclick=()=>{E.rd[k]=1;save();const n=k==='r3'?null:slots(E).find(q=>q[0]!=='r3'&&!E.rd[q[0]]);if(n){slot=n;go('read')}else{slot=null;go(old?'old':'day');$('ntW').scrollIntoView()}}}).catch(e=>{if($('ntV'))$('ntV').textContent=String(e)});
  on('[data-b]',()=>{slot=null;go(old?'old':'day')})},
 /* 지난 묵상: 연도 → 달 → 날짜를 눌러 그날 묵상을 엶. pv=지금 고른 곳 [연도, 달, 날] */
 past(){const l=all().filter(e=>wrote(e)||e.end),cut=n=>l.filter(e=>e.d.startsWith(pv.slice(0,n).join('-'))),two=n=>String(n).padStart(2,'0');
  while(pv.length&&!cut(pv.length).length)pv.pop();
  const k=pv.length,w=cut(k),has=new Set(w.map(e=>e.d.split('-')[k])),back=['오늘 묵상으로','연도 고르기',pv[0]+'년 달 고르기',+pv[1]+'월 달력으로'][k],T=['지난 묵상',pv[0]+'년',pv[0]+'년 '+ +pv[1]+'월',pv[0]+'년 '+ +pv[1]+'월 '+ +pv[2]+'일'][k];
  const cell=(v,t)=>has.has(v)?`<button type="button" data-p="${v}">${t}</button>`:`<span>${t}</span>`;let h='';
  if(!l.length)h='<p class="t">아직 적으신 묵상이 없습니다.</p>';
  else if(k===0)h='<p class="t">연도를 눌러 주세요.</p><div class="nt-y">'+[...has].sort().reverse().map(y=>cell(y,y+'년')).join('')+'</div>';
  else if(k===1)h='<p class="t">묵상하신 달은 진하게 보입니다. 달을 눌러 주세요.</p><div class="nt-m">'+Array.from({length:12},(_,i)=>cell(two(i+1),i+1+'월')).join('')+'</div>';
  else if(k===2){const f=new Date(+pv[0],pv[1]-1,1).getDay(),n=new Date(+pv[0],+pv[1],0).getDate();
   h='<p class="t">묵상하신 날은 진하게 보입니다. 날짜를 눌러 주세요.</p><div class="nt-c">'+[...'일월화수목금토'].map(x=>`<em>${x}</em>`).join('')+'<span></span>'.repeat(f)+Array.from({length:n},(_,i)=>cell(two(i+1),i+1)).join('')+'</div>'}
  else h=w.map(e=>`<button class="nt-l" type="button" data-a="${e.id}"><b>${jg(e.x)}</b>${e.line?'<span>'+esc(e.line)+'</span>':(e.im||[]).length?'<span>손글씨 사진 '+e.im.length+'장</span>':''}</button>`).join('');
  box().innerHTML=`<p>${BACK}← ${back}</button></p><h1 tabindex="-1">${T}</h1>${h}`;
  const see=e=>{old=true;E=Object.assign(N[e].o,{id:e});go('old')};
  on('[data-b]',()=>{if(!k)return go('day');pv.pop();go('past')});on('[data-a]',see);
  box().querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pv.push(b.dataset.p);const d=cut(3);if(pv.length===3&&d.length===1){pv.pop();return see(d[0].id)}go('past')})}
};
function sheet(){const bk=!old&&plan().b&&plan().b.d===today()&&at(plan().b.x)!==at(E.x)?plan().b:null,sl=slots(E),must=sl.filter(q=>q[0]!=='r3'),dn=must.filter(q=>E.rd[q[0]]).length,rOpen=!old&&!E.end&&dn<must.length||moreR,ev=!old&&eve(),prev=old?null:all().find(e=>e.id!==E.id&&openA(e).length),
  yes=prev&&prev.d<today()&&(shown.has(prev.id)||openA(prev).some(([p])=>p.k===undefined))?prev:null;if(yes)shown.add(yes.id);
 const top=old?'':(yes?eveBox(yes,day1(yes.d)+' 점검'):'')+(ev?eveBox(E,'저녁 점검'):'');
 box().innerHTML=`${pinBox()}<p>${BACK}${old?'← 달력으로':'← 나의 필사로'}</button></p>
 <h1 tabindex="-1">${jg(E.x)}</h1>${old?'':`<p class="nt-un">${bk?`<button class="lnk" type="button" data-a="bk">↩ ${jg(bk.x)}으로 되돌아가기</button>`:''}<button class="lnk" type="button" data-a="chg">장 다시 고르기</button></p>`}<p class="t">${E.d.slice(0,4)}년 ${day1(E.d)} ${dow(E.d)}요일${!old&&E.d<today()?'에 펴신 묵상입니다':''}</p>${old?'':safe()}
 ${old?'':offer()}${ask?`<div class="nt-box"><h2>${jg(E.x)} 묵상을 마치셨나요?</h2><button class="btn w" type="button" data-a="nx">네, ${jg(near(E.x,1)||[1,1])}으로 넘어갈게요</button><button class="btn ln w" type="button" data-a="st">${jg(E.x)}을 이어서 할게요</button></div>`:''}${top}${old?'':carryBox()}
 <div class="s"><h2>읽을 말씀</h2>${rOpen?`<p class="t">앞뒤 장과 함께 읽고, ${jg(E.x)}을 두세 번 더 읽습니다.</p>`+sl.map((q,i)=>`<button class="nt-r${E.rd[q[0]]?' on':''}" type="button" data-s="${i}"><i>${E.rd[q[0]]?'✓':''}</i><span>${jg(q[1])}${q[2]?' '+q[2]:''}</span><em>${E.rd[q[0]]?'읽음':'읽기'}</em></button>`).join('')
  :`<button class="nt-r${dn===must.length?' on':''}" type="button" data-a="rs"><i>${dn===must.length?'✓':''}</i><span>${dn===must.length?'다 읽으셨습니다':must.length+'번 가운데 '+dn+'번 읽음'}</span><em>펴 보기</em></button>`}</div>
 ${IMG?`<div class="s"><h2>손글씨로 쓰셨으면</h2><p class="t">${SUM?'사진을 찍으시면 AI가 사진 전체를 읽어 아래 칸에 옮겨 적습니다. 사진도 함께 남습니다.':'사진으로 찍어 이 노트에 붙여 두실 수 있습니다.'}</p><div class="nt-g two" style="margin-top:12px"><button type="button" data-pc="ntC1">사진 찍기</button><button type="button" data-pc="ntC2">앨범에서 고르기</button></div><input class="hide" id="ntC1" type="file" accept="image/*" capture="environment"><input class="hide" id="ntC2" type="file" accept="image/*" multiple><div id="ntPh" role="status"></div></div>`:''}
 <div class="s" id="ntW">${fld('kw','키워드',1,'',200).replace('class="f"','')}${fld('line','한 줄 정리',1,'',500)}</div>
 <div class="nt-pr"><h2>우선순위</h2><p class="t">A 오늘 / B 이번 주 / C 이번 달. 마치신 일은 앞의 네모를 눌러 표시하세요.</p>${E.pr.map((p,i)=>`<div class="nt-p"><label for="nt-pr${i}" class="t" style="font-weight:400">할 일 ${i+1}${p.k===1?' · 했어요':p.k===0?' · 못 했어요':''}</label><div class="nt-k${p.k===1?' on':''}"><button type="button" role="checkbox" aria-checked="${p.k===1}" aria-label="할 일 ${i+1} 했어요" data-k="${i}"><i>${p.k===1?'✓':''}</i></button>${ta('pr'+i,1,'',300,p.t)}</div><div class="nt-g" role="group" aria-label="할 일 ${i+1} 언제까지">${Object.keys(G).map(g=>`<button type="button" data-g="${g}" data-i="${i}" aria-pressed="${p.g===g}">${g} ${G[g]}</button>`).join('')}</div></div>`).join('')}
  ${E.pr.length<8?'<button class="btn ghost w" type="button" data-a="add">할 일 더 적기</button>':''}<div class="nt-y2">${fld('why','오늘 할 일(A)을 다 마치지 못한 이유',2,'',1000)}</div></div>
 <div class="s">${fld('body','하나님께서 주신 말씀',6).replace('class="f"','')}${SUM?'<button class="btn ln w" type="button" id="ntSum">한 줄 정리와 키워드 뽑기</button><p class="t" style="margin-top:8px">누르면 AI가 ‘주신 말씀’을 읽고 정리해 드립니다.</p><div id="ntSm" role="status"></div>':''}</div>
 <div class="s">${fld('pray','기도 제목',3).replace('class="f"','')}${fld('ans','응답',3)}${fld('thx','감사',3)}<div class="nt-memo">${fld('memo','자유 메모',4).replace('class="f"','')}</div></div>
 <p class="t" style="margin-top:20px;text-align:center">적으시면 저절로 저장됩니다.</p>
 <p id="ntSt" role="status"></p>
 ${old?'<p style="margin-top:20px"><button class="lnk" type="button" data-a="rm">이 묵상 지우기</button></p>'
  :E.end?`<div class="nt-box"><h2>오늘 묵상을 마치셨습니다.</h2><p class="t">${openA(E).some(([p])=>p.k===undefined)?'저녁에 다시 오셔서 A를 점검해 주세요. ':''}내일은 ${jg(near(E.x,1)||[1,1])}입니다.</p><p style="margin-top:8px"><button class="lnk" type="button" data-a="nx">지금 ${jg(near(E.x,1)||[1,1])}도 묵상하기</button></p><p><button class="lnk" type="button" data-a="un">↩ 마치기 취소</button></p></div>`
  :'<button class="btn w" type="button" data-a="end">오늘 묵상 마치기</button><p class="t hide" id="ntNo" role="alert">아직 읽거나 적으신 것이 없습니다.</p>'}
 ${old?'':'<div class="s"><button class="btn ghost w" type="button" data-a="past" style="margin-top:0">지난 묵상 보기</button><p class="nt-un" style="justify-content:center;margin-top:14px">'+(L?'<button class="lnk" type="button" data-a="lk">잠금번호 바꾸기</button><button class="lnk" type="button" data-a="lo">잠금 풀기</button>':'<button class="lnk" type="button" data-a="lk">잠금번호 정하기</button>')+'</p></div>'}`;
 if(lastBad)stat(lastBad,1);moreR=false;bindEve();if(IMG){box().querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>$(b.dataset.pc).click());['ntC1','ntC2'].forEach(k=>$(k).onchange=()=>{const f=[...$(k).files];$(k).value='';phAdd(f)});phDraw();pinDraw()}if($('ntSum')){$('ntSum').onclick=sumGo;sumDraw()}
 box().querySelectorAll('textarea[data-f]').forEach(t=>t.oninput=()=>{const f=t.dataset.f,m=/^pr(\d)$/.exec(f);if(m)E.pr[m[1]].t=t.value;else E[f]=t.value;grow(t);save()});
 /* 할 일을 적고 나오시면 점검 칸에도 바로 보이게 */
 box().querySelectorAll('textarea[data-f^=pr]').forEach(t=>t.onchange=()=>{if(/^pr\d$/.test(t.dataset.f))setTimeout(()=>{const a=document.activeElement,id=a&&a.tagName==='TEXTAREA'?a.id:'';if(here!=='day'&&here!=='old')return;redraw();if(id&&$(id)){const z=$(id);z.focus({preventScroll:true});z.setSelectionRange(z.value.length,z.value.length)}},250)});
 box().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const p=E.pr[b.dataset.k];if(!p.t.trim())return $('nt-pr'+b.dataset.k).focus();if(p.k===1)delete p.k;else p.k=1;save();redraw()});
 box().querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const p=E.pr[b.dataset.i];p.g=b.dataset.g;if(p.g!=='A'&&p.k===0)delete p.k;save();redraw()});
 box().querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{slot=sl[b.dataset.s];go('read')});
 const cl=carry();box().querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const {e,p}=cl[b.dataset.n],c=b.dataset.c;
  if(c==='ok')p.k=1;else p.x=1;if(c==='mv'){const z=E.pr.find(q=>!q.t);if(z)Object.assign(z,{t:p.t,g:'A'});else if(E.pr.length<8)E.pr.push({g:'A',t:p.t});else{delete p.x;alert('오늘 할 일 여덟 칸이 모두 찼습니다.');return}save()}
  put(e.id,e);redraw()});
 on('[data-b]',()=>old?go('past'):out());
 on('[data-a]',a=>{
  if(a==='add'){E.pr.push({g:'A',t:''});redraw();$('nt-pr'+(E.pr.length-1)).focus()}
  else if(a==='rs'){moreR=true;redraw()}
  else if(a==='end'){if(!wrote(E)&&!Object.keys(E.rd).length){$('ntNo').classList.remove('hide');return}E.end=today();save();send();go('day',false);scrollTo(0,document.body.scrollHeight)}
  else if(a==='nx'){const was=E.end;if(!was){E.end=E.d;save()}move(near(E.x,1)||[1,1],was)}
  else if(a==='bk')goBack();
  else if(a==='lk'){renew=false;go('set')}
  else if(a==='lt'){localStorage.setItem(LATER(),'1');redraw()}
  else if(a==='lo'&&confirm('잠금을 풀까요?\n이 휴대폰에서 내 이름을 누르면 누구나 노트를 볼 수 있게 됩니다.'))lapi({op:'off'}).then(x=>{if(!x.ok)return stat(x.error,1);L=false;setT('');localStorage.setItem(LATER(),'1');redraw()})
  else if(a==='un'){delete E.end;save();go('day',false)}
  else if(a==='st'){E.on=today();save();redraw()}
  else if(a==='past'||a==='chg'){pv=[];go(a==='chg'?'start':'past')}
  else if(a==='rm'&&confirm(jg(E.x)+' 묵상을 지울까요?\n지운 묵상은 되살릴 수 없습니다.')){if((E.im||[]).length)phForget(E.im);del(E.id);go('past')}})}
/* ---- 드나들기 ---- */
const SK2=()=>key()+'_note_at';
function goBtn(){const b=$('ntGo');if(!b)return;if(L&&!K){b.querySelector('span span').textContent='잠금번호로 여는 나만의 노트';return}const p=plan();let t='하루 한 장, 말씀을 읽고 적는 노트';if(p){const k=E;E=null;const e=current();E=k;const n=e?openA(e).filter(([q])=>q.k===undefined).length:0;t=e.end?(eve()&&n?'저녁 점검할 일이 '+n+'개 있습니다':jg(e.x)+' 묵상을 마치셨습니다'):'오늘은 '+jg(e.x)}b.querySelector('span span').textContent=t}
async function openNote(){if(rec)stopRec();hideNext();show('note');go('wait');sessionStorage.setItem(SK2(),Date.now());if(closing)await closing;if($('note').classList.contains('hide'))return;
 load().then(()=>{if($('note').classList.contains('hide'))return;go('day');const h=box().querySelector('h1');if(h)h.focus({preventScroll:true})}).catch(e=>{if(e===LOCK){setT('');if(!$('note').classList.contains('hide'))go('pin');return}box().innerHTML=`<p class="t" style="padding:40px 0 10px;text-align:center">${esc(String(e))}</p><button class="btn w" type="button" data-a="re">다시 열기</button><p style="margin-top:14px">${BACK}← 나의 필사로</button></p>`;on('[data-a]',openNote);on('[data-b]',out)})}
function out(){if(K&&!L)send();sessionStorage.removeItem(SK2());show('me');goBtn();window.scrollTo(0,0)}
window.noteEnter=()=>{if(!$('ntGo')){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
  document.querySelector('#me .hero').insertAdjacentHTML('afterend','<button id="ntGo" type="button"><span><b>묵상 노트</b><span>하루 한 장, 말씀을 읽고 적는 노트</span></span><i aria-hidden="true">›</i></button>');
  $('ntGo').onclick=openNote;$('ntGo').classList.toggle('hide',!$('work').classList.contains('hide'))}
 const a=+sessionStorage.getItem(SK2());
 try{const z=JSON.parse(sessionStorage.getItem(TK()));if(z&&a&&Date.now()-z[1]<IDLE)T=z[0];else sessionStorage.removeItem(TK())}catch(e){}
if(a&&Date.now()-a<3*36e5)openNote();else load().then(goBtn).catch(goBtn)};
/* 날이 바뀐 채 펴 두었으면 새로 그림 */
/* 잠근 노트는 다른 앱에 5분 넘게 다녀오면 다시 잠김 */
let away=0;document.addEventListener('visibilitychange',()=>{if(!L||!T)return;if(document.hidden){away=Date.now();setT(T);return}if(away&&Date.now()-away>IDLE&&!$('note').classList.contains('hide')){seal();openNote()}});
/* 관리 화면: 번호를 잊으신 분께 임시 번호. 글은 나오지 않음 */
window.noteAdmin=()=>{if(!$('ntAd')){document.querySelector('#admin .card').insertAdjacentHTML('afterend','<div class="card" id="ntAd"><h2>묵상 노트 번호를 잊으신 분</h2><p class="pf-help">‘임시 번호’를 누르시면 네 자리 번호가 나옵니다. 그분께만 알려 주세요. 하루 동안 쓸 수 있고, 들어오시면 새 번호를 정하시게 됩니다. 묵상 글은 여기에 나오지 않습니다.</p><p class="pf-err" id="ntAe" role="alert"></p><div id="ntAl"></div></div>')}
 const go=b=>LilyAuth.api(Object.assign({action:'noteLocks',token:ME().token},b)).then(r=>{if(!r.ok){$('ntAe').textContent=/알 수 없는/.test(r.error||'')?'':r.error;return}$('ntAe').textContent='';
  $('ntAl').innerHTML=r.list.map(p=>`<div class="fi" data-id="${esc(p.id)}"><b>${esc(p.name)}${r.temp&&r.temp.id===p.id?` <i>${esc(r.temp.code)}</i>`:''}<small>${p.of?esc(p.of)+'님 휴대폰의 가족':'본인 휴대폰'}</small></b><span><button class="btn ghost">임시 번호</button></span></div>`).join('')||'<p class="pf-help" style="margin:0">잠금번호를 쓰시는 분이 아직 없습니다.</p>';
  document.querySelectorAll('#ntAl .fi button').forEach(x=>x.onclick=()=>{const id=x.closest('.fi').dataset.id;if(confirm(r.list.find(p=>p.id===id).name+'님께 드릴 임시 번호를 만들까요?'))go({op:'temp',id})})}).catch(()=>{$('ntAe').textContent='인터넷 연결을 확인해 주세요.'});go({})};
let seen='';document.addEventListener('visibilitychange',()=>{const t=today();if(document.hidden)seen=t;else if(seen&&seen!==t&&$('note')&&!$('note').classList.contains('hide')&&here==='day')go('day')});
})();
