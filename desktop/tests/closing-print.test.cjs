const test=require('node:test'),assert=require('node:assert/strict'),{Worker}=require('node:worker_threads'),fs=require('node:fs'),{join,resolve}=require('node:path'),{tmpdir}=require('node:os');const fixture=require('./fixture.cjs'),{receipt}=require('../dist/receipt.cjs');
function database(file){const worker=new Worker(resolve(__dirname,'../dist/database.cjs'),{workerData:{file}}),waiting=new Map();let id=0;worker.on('message',m=>{const p=waiting.get(m.id);waiting.delete(m.id);m.ok?p.resolve(m.value):p.reject(Error(m.error));});return {call:(method,value)=>new Promise((resolve,reject)=>{waiting.set(++id,{resolve,reject});worker.postMessage({id,method,value});}),stop:()=>worker.terminate()};}
test('offline close commits one signed report with optional cash counts, survives restart and supports deliberate history reprint',async()=>{
 const file=join(fs.mkdtempSync(join(tmpdir(),'alpine-closing-qa-')),'counter.sqlite');let db=database(file);try{await db.call('setup',{snapshot:fixture(),server:'http://127.0.0.1:5200'});await db.call('command',{action:'open',data:{amount:'1000'}});const before=await db.call('state');await assert.rejects(db.call('command',{action:'close',data:{amount:'1000',closingDenominations:[{valueCents:50000,count:1}]}}),/যোগফল/);assert.equal((await db.call('state')).pending,before.pending);
 await db.call('command',{action:'close',data:{amount:'1000',closingDenominations:[{valueCents:50000,count:2}],closingIncludeBreakdown:true,closingNote:'<night close>'}});let state=await db.call('state');assert.equal(state.prints.length,1);assert.equal(state.prints[0].part,'closing');assert.equal(state.snapshot.orders.length,0);assert.equal(state.report.sales,0);const pending=state.pending,historyId=state.history[0].id;await db.stop();db=database(file);state=await db.call('state');assert.equal(state.prints.length,1);assert.equal(state.pending,pending);
 const job=await db.call('printTake');const html=receipt(job.order,job.part);assert(html.includes('ক্যাশিয়ারের স্বাক্ষর'));assert(html.includes('গ্রহণকারী / পর্যবেক্ষকের স্বাক্ষর'));assert(html.includes('নোটের হিসাব'));assert(html.includes('&lt;night close&gt;'));assert(!html.includes('<night close>'));assert.equal(job.order.closingReport.day.closingDenominations[0].count,2);await db.call('printResult',{id:job.id,success:true});assert.equal(await db.call('printTake'),null);
 await db.call('printClosing',{id:historyId});const manual=await db.call('printTake');assert.equal(manual.part,'closing');assert(receipt(manual.order,'closing').includes('পুনরায় প্রিন্ট'));assert.notEqual(manual.id,job.id);assert.equal((await db.call('state')).pending,pending);manual.order.closingReport.day.closingIncludeBreakdown=false;assert(!receipt(manual.order,'closing').includes('নোটের হিসাব'));await db.call('printResult',{id:manual.id,success:false,error:'fake disconnected printer'});assert.equal((await db.call('clearPrintQueue',{by:'QA'})).cleared,1);assert.equal((await db.call('state')).snapshot.day.closingNote,'<night close>');
 }finally{await db.stop();}
});

test('Admin off preserves offline closing and counts without creating receipts, including manual history reprints',async()=>{
 const file=join(fs.mkdtempSync(join(tmpdir(),'alpine-closing-off-qa-')),'counter.sqlite');let db=database(file);
 try{
  const snapshot=fixture();snapshot.catalog.counter.closingReceiptPrint=false;
  await db.call('setup',{snapshot,server:'http://127.0.0.1:5200'});await db.call('command',{action:'open',data:{amount:'1000'}});
  await db.call('command',{action:'close',data:{amount:'1000',closingDenominations:[{valueCents:50000,count:2}],closingIncludeBreakdown:true,closingNote:'Saved with printing off'}});
  let state=await db.call('state');assert.ok(state.snapshot.day.closedAt);assert.equal(state.snapshot.day.closingNote,'Saved with printing off');assert.equal(state.snapshot.day.closingDenominations[0].count,2);assert.equal(state.prints.length,0);assert.equal(state.pending,2);assert.ok(state.history.length);
  await assert.rejects(db.call('printClosing',{}),/Admin/);await assert.rejects(db.call('printClosing',{id:state.history[0].id}),/Admin/);
  await db.stop();db=database(file);state=await db.call('state');assert.equal(state.prints.length,0);assert.equal(await db.call('printTake'),null);assert.equal(await db.call('previewTake'),false);
 }finally{await db.stop();}
});

test('synced Admin off cancels only waiting closing slips; enabling uses current permission for historical reports',async()=>{
 const db=database(join(fs.mkdtempSync(join(tmpdir(),'alpine-closing-sync-qa-')),'counter.sqlite'));
 try{
  await db.call('setup',{snapshot:fixture(),server:'http://127.0.0.1:5200'});
  await db.call('command',{action:'open',data:{amount:'1000'}});await db.call('command',{action:'close',data:{amount:'1000'}});
  let state=await db.call('state');const history=state.history[0].id,closed=state.snapshot;
  // A saved test bill is unrelated to the closing preference and remains queued.
  await db.call('testPrint');
  while(true){const next=await db.call('next');if(!next)break;await db.call('acknowledge',{sequence:next.event.sequence,hash:require('../dist/core.cjs').fingerprint(next.event)});}
  closed.catalog.counter.closingReceiptPrint=false;await db.call('ingest',closed);state=await db.call('state');
  assert.equal(state.prints.length,1);assert.equal(state.prints[0].part,'bill');await assert.rejects(db.call('printClosing',{id:history}),/Admin/);
  const bill=await db.call('printTake');assert.equal(bill.part,'bill');await db.call('printResult',{id:bill.id,success:true});assert.equal(await db.call('printTake'),null);
  // Archive the disabled snapshot, then allow printing again: history cannot override current Admin settings.
  await db.call('ingest',closed);closed.catalog.counter.closingReceiptPrint=true;await db.call('ingest',closed);await db.call('printClosing',{id:history});const reprint=await db.call('printTake');assert.equal(reprint.part,'closing');assert.equal(reprint.order.closingReport.reprint,true);
  await db.call('printResult',{id:reprint.id,success:false,error:'QA printer not connected'});closed.catalog.counter.closingReceiptPrint=false;await db.call('ingest',closed);assert.equal((await db.call('state')).prints.length,0);assert.equal((await db.call('state')).snapshot.day.countedCents,100000);
 }finally{await db.stop();}
});
