import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
const html=await readFile(new URL('./src/index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function harness(){
 const nodes=new Map(),prompts=[],calls=[],deferred=[];let active=0,peak=0,hold=false;
 function node(){return {value:'',textContent:'',hidden:false,children:[],files:[],classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return node()},append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},focus(){},select(){}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
 $('profile').value='2';$('result').hidden=true;$('batchResult').hidden=true;
 class Worker{postMessage(message,transfer=[]){const m=structuredClone(message,{transfer});calls.push(m);if(m.op==='ready'){queueMicrotask(()=>this.onmessage?.({data:{id:m.id,ok:true}}));return;}active++;peak=Math.max(active,peak);const complete=()=>{active--;const failure=m.op==='seal'&&m.data?.at(-1)===255;this.onmessage?.({data:failure?{id:m.id,ok:false,error:'mock failure'}:{id:m.id,ok:true,result:m.data}})};if(hold)deferred.push(complete);else queueMicrotask(complete)}terminate(){}}
 const context=vm.createContext({document:{getElementById:$,createElement:node,addEventListener(){},hidden:false},window:{confirm(s){prompts.push(s);return true},addEventListener(){}},navigator:{userAgent:'test'},location:{protocol:'file:',hostname:''},matchMedia:()=>({matches:false,addEventListener(){}}),Worker,crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,DataView,Blob,URL,setTimeout,atob,btoa});
 vm.runInContext(script,context);
 return {$,calls,prompts,context,set:(src)=>vm.runInContext(src,context),get peak(){return peak},hold(){hold=true},release(){deferred.splice(0).forEach(f=>f())}};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const file=(name,bytes)=>({name,size:bytes.length,arrayBuffer:async()=>Uint8Array.from(bytes).buffer});
function setup(h,mode='encrypt',type='file'){h.set(`mode='${mode}';type='${type}';ui()`);h.$('profile').value='4';h.$('password').value='a sufficiently long password';h.$('confirm').value=h.$('password').value;}
test('512 MiB UI: encryption, two files, sequential worker, no confirmation',async()=>{const h=harness();await tick();setup(h);h.$('file').files=[file('one.txt',[1,2]),file('two.txt',[3,4])];await h.$('run').onclick();assert.equal(h.prompts.length,0);assert.equal(h.peak,1);assert.equal(h.$('batchItems').children.length,2);assert.equal(h.$('batchSummary').textContent,'完成 2 個 · 未完成 0 個');assert.equal(h.calls.filter(x=>x.op==='seal'&&x.profile===4).length,2);assert.equal(h.$('run').disabled,false)});
test('batch decrypt reads results without 512 MiB confirmation (mock worker)',async()=>{const h=harness();await tick();setup(h,'decrypt');const packed=h.set(`(()=>{const meta=enc.encode(JSON.stringify({name:'original.txt',kind:'file'}));const a=new Uint8Array(4+meta.length+1);new DataView(a.buffer).setUint32(0,meta.length);a.set(meta,4);a[a.length-1]=1;return a})()`);h.$('file').files=[file('one.aegis',packed)];await h.$('run').onclick();assert.equal(h.prompts.length,0);assert.equal(h.$('batchSummary').textContent,'完成 1 個 · 未完成 0 個');assert.match(h.$('batchItems').children[0].children[1].textContent,/original.txt/)});
test('batch retains successful files and marks failure without parallel processing',async()=>{const h=harness();await tick();setup(h);h.$('file').files=[file('bad',[255]),file('good',[2])];await h.$('run').onclick();assert.equal(h.$('batchSummary').textContent,'完成 1 個 · 未完成 1 個');assert.equal(h.peak,1);assert.equal(h.$('batchItems').children[0].children[1].textContent,'mock failure')});
test('batch rejects over-limit count and sizes before worker call',async()=>{const h=harness();await tick();setup(h);h.$('file').files=Array.from({length:11},()=>file('x',[1]));await h.$('run').onclick();assert.match(h.$('message').textContent,/最多 10/);h.$('file').files=[{name:'too big',size:51*1048576}];await h.$('run').onclick();assert.match(h.$('message').textContent,/50 MiB/);h.$('file').files=Array.from({length:3},()=>({name:'x',size:40*1048576}));await h.$('run').onclick();assert.match(h.$('message').textContent,/100 MiB/);assert.equal(h.calls.filter(x=>x.op==='seal').length,0)});
test('clear cancels an in-flight batch and does not publish stale results',async()=>{const h=harness();await tick();setup(h);h.hold();h.$('file').files=[file('one',[1])];const task=h.$('run').onclick();await tick();h.$('clear').onclick();await task;h.release();await tick();assert.equal(h.$('batchResult').hidden,true);assert.equal(h.$('batchItems').children.length,0);assert.equal(h.$('run').disabled,false)});
test('512 MiB no experiment label or high-memory confirmation',()=>{assert.match(html,/極限強度 · 512 MiB \/ 8 次/);assert.doesNotMatch(html,/實驗|此模式需要大量記憶體|此密文宣告使用大量記憶體/)});
