const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript'),path=require('node:path');
const compile=name=>ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
/* Run the actual hook through controlled effects/fetches to exercise late replies and quiet refresh. */
function harness(){const slots=[],effects=[],requests=[],timers=new Map(),listeners=new Map();let cursor=0,output,args,unmounted=false;const react={
 useState(initial){const i=cursor++;if(!slots[i])slots[i]={value:initial};return [slots[i].value,value=>{slots[i].value=typeof value==='function'?value(slots[i].value):value;}];},
 useRef(initial){const i=cursor++;return slots[i]||(slots[i]={current:initial});},
 useEffect(effect,deps){const i=cursor++,old=slots[i];if(!old||deps.some((v,j)=>v!==old.deps[j])){effects.push(()=>{old?.cleanup?.();slots[i]={deps,cleanup:effect()};});}},
 useCallback(fn,deps){const i=cursor++,old=slots[i];if(!old||deps.some((v,j)=>v!==old.deps[j]))slots[i]={deps,fn};return slots[i].fn;}
 };let timerId=0;const events={addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name);}},document={...events,visibilityState:'visible'},box={exports:{},require:name=>{if(name==='react')return react;throw Error(name);},URLSearchParams,AbortController,Error,document,window:events,fetch:(url,options)=>new Promise((resolve,reject)=>requests.push({url,options,resolve,reject})),setTimeout:()=>++timerId,clearTimeout:()=>{},setInterval:(fn,ms)=>{timers.set(++timerId,{fn,ms});return timerId;},clearInterval:id=>timers.delete(id)};
 vm.runInNewContext(compile('hooks/useOwnerOverview.ts'),box);const hook=box.exports.useOwnerOverview;
 const render=(...next)=>{if(unmounted)throw Error('Unmounted');if(next.length)args=next;cursor=0;output=hook(...args);while(effects.length)effects.shift()();return output;};
 return {render,requests,timers,document,resolve(i,data,status=200){requests[i].resolve({status,ok:status===200,json:async()=>data});},reject(i){requests[i].reject(Error('offline'));},unmount(){unmounted=true;slots.forEach(s=>s?.cleanup?.());},get result(){return output;}};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve)),data=(date,counterId='',sales=100)=>({date,counterId,totals:{sales},counters:[{id:'main',name:'Main'}],items:[]});
test('matching data stays mounted during overlapping refreshes and network failures; hidden pages do not poll',async()=>{
 const h=harness();h.render('owner','2026-12-01','');h.resolve(0,data('2026-12-01'));await settle();const first=h.render().data;assert.equal(first.totals.sales,100);assert.equal([...h.timers.values()][0].ms,60000);
 const a=h.result.refresh();void h.result.refresh();assert.equal(h.requests.length,2);assert.equal(h.render().data,first);assert.equal(h.result.busy,true);h.reject(1);await a;assert.equal(h.render().data,first);assert.match(h.result.error,/offline/);
 h.document.visibilityState='hidden';[...h.timers.values()][0].fn();assert.equal(h.requests.length,2);h.document.visibilityState='visible';[...h.timers.values()][0].fn();assert.equal(h.requests.length,3);h.resolve(2,data('2026-12-01','',200));await settle();assert.equal(h.render().data.totals.sales,200);h.unmount();assert.equal(h.timers.size,0);
});
test('late responses cannot leak figures across date, counter or account; permission loss clears figures',async()=>{
 const h=harness();h.render('owner','2026-12-01','');h.resolve(0,data('2026-12-01'));await settle();h.render();void h.result.refresh();assert.equal(h.requests.length,2);
 assert.equal(h.render('owner','2026-11-30','main').data,undefined);h.resolve(2,data('2026-11-30','main',300));await settle();assert.equal(h.render().data.totals.sales,300);h.resolve(1,data('2026-12-01','',999));await settle();assert.equal(h.render().data.totals.sales,300);
 assert.equal(h.render('other-owner','2026-11-30','main').data,undefined);assert.equal(h.result.counters.length,0);h.resolve(3,{error:'Forbidden'},403);await settle();assert.equal(h.render().data,undefined);assert.equal(h.result.denied,true);await h.result.refresh();assert.equal(h.requests.length,4);h.unmount();
});
test('default dates follow Bangladesh midnight and money retains paisa',()=>{const box={exports:{},Intl,Date};vm.runInNewContext(compile('utils/ownerMobile.ts'),box);const u=box.exports;assert.equal(u.ownerToday(Date.parse('2026-11-30T18:01:00Z')),'2026-12-01');assert.equal(u.ownerToday(Date.parse('2026-11-30T17:59:00Z')),'2026-11-30');assert.equal(u.ownerYesterday('2026-12-01'),'2026-11-30');assert.match(u.ownerMoney(34999),/349\.99/);});
