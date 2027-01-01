/* 작은 한국어 음성 모델(Moonshine tiny-ko)을 기기 안에서 돌림. 소리는 밖으로 나가지 않음 */
(function(g){
/* 같은 말을 되풀이하는 헛인식이면 한 번만 남기고 멈춤 */
function loop(a){const n=a.length;for(let k=9;k*2<=n&&k<=60;k++){let i=0;while(i<k&&a[n-1-i]===a[n-1-i-k])i++;if(i===k){a.length=n-k;return true}}return false}
g.makeASR=async function(ort,enc,dec,vocab){
 const o={executionProviders:['wasm'],graphOptimizationLevel:'all'},E=await ort.InferenceSession.create(enc,o),D=await ort.InferenceSession.create(dec,o);
 const past=D.inputNames.filter(n=>n.startsWith('past_')),utf=new TextDecoder();
 const i64=(a,d)=>new ort.Tensor('int64',BigInt64Array.from(a.map(BigInt)),d);
 return async function(pcm){
  const h=(await E.run({input_values:new ort.Tensor('float32',pcm,[1,pcm.length])})).last_hidden_state;
  const max=Math.min(190,Math.ceil(pcm.length/16000*26)+4),ids=[];let kv={},tok=1;
  for(const n of past)kv[n]=new ort.Tensor('float32',new Float32Array(0),[1,8,0,36]);
  for(let s=0;s<max;s++){
   const r=await D.run(Object.assign({input_ids:i64([tok],[1,1]),encoder_hidden_states:h,use_cache_branch:new ort.Tensor('bool',[s>0],[1])},kv));
   const L=r.logits.data;let b=0;for(let i=1;i<L.length;i++)if(L[i]>L[b])b=i;
   if(b===2)break;ids.push(b);tok=b;
   if(loop(ids))break;
   for(const n of past){const p=r[n.replace('past_key_values','present')];if(s===0||n.includes('.decoder.'))kv[n]=p}
  }
  let out='',by=[];const fl=()=>{if(by.length){out+=utf.decode(Uint8Array.from(by));by=[]}};
  for(const t of ids){if(t>=3&&t<259)by.push(t-3);else{fl();out+=vocab[t]||''}}fl();
  return out.replace(/[^가-힣]/g,'');
 }};
})(typeof self!=='undefined'?self:globalThis);
