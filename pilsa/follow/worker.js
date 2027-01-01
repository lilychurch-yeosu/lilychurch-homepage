/* 기기 안에서 도는 음성 인식 일꾼. 받은 소리는 여기서만 쓰고 어디로도 보내지 않음 */
importScripts('ort.wasm.min.js','asr.js');
ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
const BOX='pilsa-follow-1',FILES=['enc.onnx','dec.onnx','vocab.json','ort-wasm-simd-threaded.wasm'],SIZE=[8012610,20376762,96334,14848852],ALL=SIZE.reduce((a,b)=>a+b);
let asr=null,got=0;
/* 처음 한 번만 내려받고 다음부터는 기기에 둔 것을 씀 */
async function file(n){let c=null,r=null;try{c=await caches.open(BOX);r=await c.match(n)}catch(e){}
 if(r)return r.arrayBuffer();
 r=await fetch(n);if(!r.ok)throw Error(n+' '+r.status);const parts=[];
 if(r.body&&r.body.getReader){const d=r.body.getReader();for(;;){const x=await d.read();if(x.done)break;parts.push(x.value);got+=x.value.length;postMessage({t:'load',p:Math.min(99,Math.round(got/ALL*100))})}}else parts.push(await r.arrayBuffer());
 const b=await new Blob(parts).arrayBuffer();try{if(c)await c.put(n,new Response(b.slice(0)))}catch(e){}return b}
const ready=(async()=>{const [e,d,v,w]=await Promise.all(FILES.map(file));ort.env.wasm.wasmBinary=w;
 asr=await makeASR(ort,new Uint8Array(e),new Uint8Array(d),JSON.parse(new TextDecoder().decode(v)));postMessage({t:'ready'})})().catch(e=>postMessage({t:'fail',e:String(e)}));
onmessage=async m=>{await ready;if(!asr)return;let s='';try{s=await asr(m.data.pcm)}catch(e){postMessage({t:'fail',e:String(e)});return}postMessage({t:'said',id:m.data.id,s})};
