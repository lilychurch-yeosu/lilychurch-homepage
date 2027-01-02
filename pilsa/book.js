/* 성경책으로 읽은 장 체크(2027-01-02): 종이 성경책으로 읽은 분이 권마다 장 번호를 눌러 표시합니다.
   D.bk[책 번호]=[바뀐 시각, '0110…'] 장마다 한 글자(1=읽음). 다른 기기와는 책마다 나중에 바뀐 쪽을 따릅니다.
   필사 기록(saveProgress)에 함께 실려 가므로 서버는 고치지 않았습니다.
   index.html의 $ esc P D kv doneV save show panel 을 함께 씁니다. 함께 달리기 걸음은 race.js가 bookSteps()로 셉니다(체크한 장 모두, 목사님 2027-01-02). */
(()=>{
const CSS=`
#bkGo{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:18px 0 0;padding:18px 20px;border:1.5px solid var(--br2);border-radius:16px;background:#fff;color:var(--br2);font:inherit;text-align:left;cursor:pointer;word-break:keep-all}
#bkGo.hide{display:none}#bkGo b{display:block;font-size:22px}#bkGo span span{display:block;font-size:18px;color:#5d4f45}#bkGo i{font-style:normal;font-size:24px}
#book{max-width:720px;margin:0 auto;padding:22px 0 40px;word-break:keep-all}
#book h1{margin:0;font-size:28px;line-height:1.4;color:var(--br2)}#book h1:focus{outline:none}
#book .bt{margin:4px 0 0;font-size:19px;color:#5d4f45}
#book .bar{margin-top:12px}#book .bar i{transition:width .25s}
#book .bq{min-height:48px;padding:0;margin:0 0 6px;font-size:18px}
#book .bl{margin:20px 0 0}#book .bl .btn{width:100%;min-height:56px;padding:12px 16px}
#book .bh{margin:28px 0 10px;font-size:21px;color:var(--br2)}
.bks{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bks button{position:relative;overflow:hidden;min-height:76px;padding:10px 12px 14px;border:1.5px solid var(--line);border-radius:14px;background:#fff;color:#222;font:inherit;text-align:left;cursor:pointer}
.bks b{display:block;font-size:19px;line-height:1.35;letter-spacing:-.03em}.bks span{font-size:18px;color:#6b5a4e}
.bks i{position:absolute;left:0;bottom:0;height:5px;background:var(--br)}
.bks .all{border-color:var(--br2);background:var(--soft)}.bks .all span{color:var(--br2);font-weight:700}
.bcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:8px;margin-top:20px}
.bcs button{height:56px;padding:0;border:1.5px solid #cbbcaf;border-radius:12px;background:#fff;color:#222;font:inherit;font-size:20px;font-weight:500;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.bcs .web{border-color:var(--br);background:var(--soft);color:var(--br2);font-weight:700}
.bcs .on{border-color:var(--br2);background:var(--br2);color:#fff;font-weight:700}
#book .bf{position:sticky;bottom:0;margin:6px -4px 0;padding:10px 4px calc(10px + env(safe-area-inset-bottom));background:#fff}#book .bf:has(.hide){display:none}#book .bf .btn{width:100%;min-height:56px;padding:12px 16px;font-size:19px}
#book .bk2{display:inline-block;width:20px;height:20px;border:1.5px solid var(--br);border-radius:5px;background:var(--soft);vertical-align:-4px;margin-right:6px}
#book .bn{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px;padding-top:22px;border-top:1px solid var(--line)}
#book .bn .btn{min-height:56px;padding:10px 8px;font-size:18px}
#book button:focus-visible,#bkGo:focus-visible{outline:3px solid var(--br2);outline-offset:3px}
@media(min-width:641px){.bks{grid-template-columns:repeat(4,1fr)}}`;
let at=0,last=0,old=null;
const N=b=>P.vc[b-1].length,U=b=>b===19?'편':'장',
 bits=b=>{const x=(D.bk||{})[b];return ((x&&x[1])||'').padEnd(N(b),'0').slice(0,N(b))},
 put=(b,s)=>{D.bk=D.bk||{};D.bk[b]=[Math.max(Date.now(),((D.bk[b]||[0])[0]||0)+1),s];WEB=null;save();stats()};
/* 홈페이지에서 끝까지 쓰거나 읽은 장. 여러 날에 나뉜 장은 절이 모두 채워져야 한 장 */
let WEB=null;const RO={};
/* 책-장마다 홈페이지에서 쓰거나 읽은 절들 */
function cover(D){const V={};new Set([D.r,D.f,D.vt,D.rt].flatMap(o=>Object.keys(o||{}))).forEach(k=>{const r=k in RO?RO[k]:RO[k]=rOf(k);if(!r)return;let d=doneV(r);
  for(const x of r.s){if(d<=0)break;const a=x[2]||1,n=P.vc[x[0]-1][x[1]-1],z=Math.min(n,x[3]||n),m=Math.min(d,z-a+1),q=x[0]+'-'+x[1],c=V[q]=V[q]||new Set();for(let i=0;i<m;i++)c.add(a+i);d-=z-a+1}});return V}
function web(){if(WEB)return WEB;const V=cover(D),W=new Set();Object.keys(V).forEach(k=>{const [b,c]=k.split('-');if(V[k].size>=P.vc[b-1][c-1])W.add(k)});return WEB=W}
const isOn=(b,c)=>bits(b)[c-1]==='1',
 cnt=b=>{const s=bits(b),W=web();let n=0;for(let c=1;c<=N(b);c++)if(s[c-1]==='1'||W.has(b+'-'+c))n++;return n},
 total=()=>P.books.reduce((t,_,i)=>t+cnt(i+1),0),paper=()=>P.books.reduce((t,_,i)=>t+bits(i+1).split('1').length-1,0);
const bar=(n,m)=>`<div class="bar"><i style="width:${n?Math.max(n/m*100,.6):0}%"></i></div>`;
function list(){at=0;const t=total(),l=+Object.keys(D.bk||{}).filter(b=>{const s=bits(b);return s.includes('1')&&s.includes('0')}).sort((a,b)=>D.bk[b][0]-D.bk[a][0])[0]||0,g=(a,z)=>'<div class="bks">'+P.books.slice(a,z).map((n,i)=>{const b=a+i+1,k=cnt(b),m=N(b);
  return `<button type="button" data-b="${b}" class="${k===m?'all':''}"><b>${n}</b><span>${k===m?'다 읽음':k?k+' / '+m+U(b):m+U(b)}</span>${k&&k<m?`<i style="width:${k/m*100}%"></i>`:''}</button>`}).join('')+'</div>';
 $('book').innerHTML=`<button class="lnk bq" type="button" data-a="out">← 나의 필사로</button><h1 tabindex="-1">성경책으로 읽은 장</h1><p class="bt">1,189장 중 <b>${t.toLocaleString()}장</b> 읽으셨습니다.</p>${bar(t,1189)}${l?`<p class="bl"><button class="btn" type="button" data-b="${l}">${P.books[l-1]} 이어서 체크</button></p>`:''}<h2 class="bh">구약</h2>${g(0,39)}<h2 class="bh">신약</h2>${g(39,66)}`;
 $('book').querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{last=scrollY;one(+e.dataset.b,1)});$('book').querySelector('[data-a]').onclick=out}
function one(b,top){if(at!==b){old=null;tip=0}at=b;const m=N(b),u=U(b),W=web();
 $('book').innerHTML=`<button class="lnk bq" type="button" data-a="list">← 성경 목록</button><h1 tabindex="-1">${P.books[b-1]}</h1><p class="bt" id="bkN" aria-live="polite"></p><div class="bar"><i id="bkI"></i></div>
 <div class="bcs">${P.vc[b-1].map((_,i)=>`<button type="button" data-c="${i+1}" aria-label="${i+1}${u}">${i+1}</button>`).join('')}</div>
 <p class="bf"><button class="btn ghost" type="button" id="bkA"></button></p>
 ${P.vc[b-1].some((_,i)=>W.has(b+'-'+(i+1)))?'<p class="bt"><span class="bk2"></span>홈페이지에서 읽거나 쓰신 '+u+'</p>':''}
 <div class="bn">${b>1?`<button class="btn ghost" type="button" data-g="${b-1}">◀ ${P.books[b-2]}</button>`:'<span></span>'}${b<66?`<button class="btn ghost" type="button" data-g="${b+1}">${P.books[b]} ▶</button>`:''}</div>`;
 const q=s=>$('book').querySelectorAll(s);q('[data-a]')[0].onclick=()=>{list();scrollTo(0,last)};q('[data-g]').forEach(e=>e.onclick=()=>one(+e.dataset.g,1));
 q('[data-c]').forEach(e=>e.onclick=()=>{const c=+e.dataset.c,s=bits(b),on=s[c-1]!=='1';old=null;put(b,s.slice(0,c-1)+(on?'1':'0')+s.slice(c));tip=on?c:0;paint()});
 $('bkA').onclick=()=>{const s=bits(b);if(old!=null){put(b,old);old=null}else{old=s;const z=gap();put(b,z?s.slice(0,z-1)+'1'.repeat(tip-z+1)+s.slice(tip):'1'.repeat(m))}tip=0;paint()};
 paint();if(top){scrollTo(0,0);q('h1')[0].focus({preventScroll:true})}}
/* 방금 누른 장 바로 앞이 비어 있으면, 그 앞에 체크한 장 다음부터 여기까지를 한 번에. 시작할 장 번호를 돌려줌 */
let tip=0;const gap=()=>{if(tip<2)return 0;const a=bits(at).lastIndexOf('1',tip-2)+2;return a<tip?a:0};
function paint(){const b=at,m=N(b),u=U(b),W=web(),n=cnt(b),s=bits(b),z=gap();
 $('bkN').innerHTML=n===m?'<b>'+m+u+'</b>을 다 읽으셨습니다.':`읽으신 ${u} 번호를 눌러 주세요. <b>${n} / ${m}${u}</b>`;$('bkI').style.width=n/m*100+'%';
 $('book').querySelectorAll('[data-c]').forEach(e=>{const c=+e.dataset.c,on=s[c-1]==='1';e.classList.toggle('on',on);e.classList.toggle('web',!on&&W.has(b+'-'+c));e.setAttribute('aria-pressed',on)});
 const A=$('bkA');A.classList.toggle('hide',old==null&&!s.includes('0'));A.textContent=old!=null?'되돌리기':z?`${z}${u}부터 ${tip}${u}까지 모두 체크`:`${P.books[b-1]} 모두 체크`}
function out(){show('me');goBtn();stats();scrollTo(0,0)}
function goBtn(){const b=$('bkGo');if(!b||!P)return;const n=paper();b.querySelector('span span').textContent=n?'지금까지 '+n.toLocaleString()+'장 체크하셨습니다':'읽으신 장을 눌러 체크합니다'}
window.bookEnter=()=>{WEB=null;if(!$('bkGo')){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
  document.querySelector('#me .hero').insertAdjacentHTML('afterend','<button id="bkGo" type="button"><span><b>성경책으로 읽은 장 체크</b><span></span></span><i aria-hidden="true">›</i></button>');
  $('bkGo').onclick=()=>{if(rec)stopRec();hideNext();WEB=null;show('book');list();scrollTo(0,0);$('book').querySelector('h1').focus({preventScroll:true})};$('bkGo').classList.toggle('hide',!$('work').classList.contains('hide'))}goBtn()};
/* 서버 기록과 이 기기 기록을 책마다 나중 것으로 합침. 바뀐 것이 있으면 true */
window.bookJoin=o=>{let y=false;D.bk=D.bk||{};Object.keys((o&&o.bk)||{}).forEach(b=>{if(!D.bk[b]||o.bk[b][0]>D.bk[b][0]){D.bk[b]=o.bk[b];y=true}});return y};
window.bookDraw=()=>{WEB=null;goBtn();if($('book').classList.contains('hide'))return;at?one(at):list()};
window.bookCount=()=>P?paper():0;
/* 함께 달리기 걸음: 체크한 장의 절 수. 코스나 자유 필사로 이미 센 절은 빼고 더함 */
window.bookSteps=d=>{const B=Object.keys(d.bk||{});if(!B.some(b=>d.bk[b][1].includes('1')))return 0;const V=cover(d);let t=0;
 B.forEach(b=>P.vc[b-1].forEach((n,i)=>{if(d.bk[b][1][i]==='1')t+=n-((V[b+'-'+(i+1)]||{}).size||0)}));return t};
})();
