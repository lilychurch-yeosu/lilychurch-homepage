/* 들은 말을 본문과 맞춰 지금 읽는 자리(글자 번호)를 찾음 */
(function(g){
const J=c=>{c=c.charCodeAt(0)-44032;return [c/588|0,(c%588)/28|0,c%28]};
const diff=(a,b)=>{let n=0;for(let i=0;i<3;i++)if(a[i]!==b[i])n++;return n===0?0:n===1?.35:1};
g.makeTrack=function(text,from){
 const T=Array.from(text,J);let pos=from||0,last=null,miss=0,cand=-1,ct=0,back=null,q=null;
 /* H 전체를 본문의 한 토막에 맞춤. 앞뒤가 잘린 말은 조금 봐줌 */
 function align(H,a,b){const n=H.length,m=b-a;let p=new Float32Array(m+1),ps=new Int32Array(m+1);for(let j=0;j<=m;j++)ps[j]=j;
  for(let i=1;i<=n;i++){const q=new Float32Array(m+1),qs=new Int32Array(m+1);q[0]=p[0]+.8;
   for(let j=1;j<=m;j++){const s=p[j-1]+diff(H[i-1],T[a+j-1]),d=p[j]+.8,e=q[j-1]+.8;
    if(s<=d&&s<=e){q[j]=s;qs[j]=ps[j-1]}else if(d<=e){q[j]=d;qs[j]=ps[j]}else{q[j]=e;qs[j]=qs[j-1]}}
   p=q;ps=qs}
  return {p,ps}}
 return {get pos(){return pos},/* 방금 말이 본문과 얼마나 맞았는지(안 맞았으면 null) */get fit(){return q},go(p,t){pos=p;last=t;miss=0;cand=-1;back=null},
  /* s: 들은 말, t: 그때 시각(초) → 자리를 옮겼으면 true */
  hear(s,t){q=null;if(s.length<4)return false;const H=Array.from(s,J),n=H.length,dt=last==null?Math.max(2,Math.min(90,t)):Math.max(0,t-last),gone=dt>15,exp=pos+dt*(last==null?3.5:4.5);
   const far=miss>=3||gone,a=Math.max(0,pos-(far?120:n+12)),b=Math.min(T.length,Math.ceil(pos+Math.max(far?160:0,25+Math.min(dt,240)*9+n)));if(b<=a)return false;
   const r=align(H,a,b);let best=1e9,end=-1,raw=1;
   for(let j=1;j<=b-a;j++){const e=a+j,c=r.p[j]/n,w=c+Math.min(.25,Math.abs(e-exp)*(gone?.0002:far?.0008:.004));if(w<best){best=w;end=e;raw=c}}
   /* 짧게 들린 말은 더 꼭 맞아야 함 */
   q={raw,n};if(raw>(n<8?.25:.45)){q=null;miss++;return false}
   const jump=end-pos;
   if(jump<-14){/* 같은 말이 앞에도 나오면 뒤로 튈 수 있으므로, 앞 절을 정말 다시 읽어 나가실 때만 돌아감 */
    const on=n>=10&&raw<=.25&&back&&end>=back.e+3&&end<back.e+(t-back.t)*10+12;
    back=n>=10&&raw<=.25?{e:end,t,k:on?back.k+1:1,s:on?back.s:end}:null;miss++;
    if(!back||back.k<4||end-back.s<15)return false}
   else if(gone&&last!=null&&jump>40||jump>dt*9+10){/* 멀리 건너뛴 것은 그 자리에서 이어서 나아갈 때만 */
    const ok=cand>=0&&end>=cand+2&&end<cand+(t-ct)*9+20;back=null;
    if(!ok){if(cand<0||end!==cand){cand=end;ct=t}miss++;return false}}
   else if(end<=pos){back=null;cand=-1;miss=0;last=t;return false}
   back=null;cand=-1;
   pos=end;last=t;miss=0;return true}}};
})(typeof self!=='undefined'?self:globalThis);
