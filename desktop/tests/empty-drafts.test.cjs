const test=require('node:test'),assert=require('node:assert/strict'),{Worker}=require('node:worker_threads'),{DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),fixture=require('./fixture.cjs'),{logoutStatus}=require('../dist/logout-status.cjs');
function database(file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'alpine-empty-draft-qa-')),'counter.sqlite')){const worker=new Worker(path.resolve(__dirname,'../dist/database.cjs'),{workerData:{file}}),waiting=new Map();let id=0;worker.on('message',m=>{const p=waiting.get(m.id);waiting.delete(m.id);m.ok?p.resolve(m.value):p.reject(Error(m.error));});return {file,call:(method,value)=>new Promise((resolve,reject)=>{waiting.set(++id,{resolve,reject});worker.postMessage({id,method,value});}),stop:()=>worker.terminate()};}
const empty={kind:'order-tabs',activeChannel:'dine_in',channels:{dine_in:{items:[]},takeaway:{items:[]}}},real={kind:'order-tabs',activeChannel:'dine_in',channels:{takeaway:{salesChannel:'takeaway',items:[{menuId:'tea',quantity:2}]}}};
test('legacy empty drafts survive inspection but cannot falsely block release after restart',async()=>{
 let db=database();const file=db.file;try{
  const snapshot=fixture();await db.call('setup',{snapshot,server:'http://127.0.0.1:5200'});const window=await db.call('newWorkspace');await db.stop();
  // Reproduce a previous version's persisted empty containers using only this isolated QA database.
  const sql=new DatabaseSync(file);sql.prepare('INSERT INTO meta VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('draft',JSON.stringify(empty));sql.prepare('UPDATE drafts SET json=? WHERE id=?').run(JSON.stringify({number:window.number,draft:empty}),window.id);sql.close();
  db=database(file);let state=await db.call('state');assert.equal(state.draft,null);assert.deepEqual(state.workspaces,[]);assert.equal(await db.call('workspaceDraft',{id:window.id}),null);assert.equal(logoutStatus(state,{online:true,hasCounter:true}).blocked,false);
  await db.call('release');await db.call('setup',{snapshot,server:'http://127.0.0.1:5200'});state=await db.call('state');assert.equal(state.draft,null);assert.equal(state.pending,0);assert.equal(state.snapshot.orders.length,0);assert.equal(state.prints.length,0);
 }finally{await db.stop();}
});
test('main and inactive child drafts remain independently visible and protected; clearing one cannot erase the other',async()=>{
 const db=database();try{
  await db.call('setup',{snapshot:fixture(),server:'http://127.0.0.1:5200'});const window=await db.call('newWorkspace');
  await db.call('draft',empty);await db.call('saveWorkspaceDraft',{id:window.id,draft:real});let state=await db.call('state');assert.equal(state.draft,null);assert.equal(state.workspaces.length,1);assert.equal(state.workspaces[0].items,2);await assert.rejects(db.call('release'),/ড্রাফট/);
  await db.call('draft',real);await db.call('saveWorkspaceDraft',{id:window.id,draft:empty});state=await db.call('state');assert.deepEqual(state.draft,real);assert.deepEqual(state.workspaces,[]);await assert.rejects(db.call('release'),/ড্রাফট/);
  await db.call('draft',empty);await db.call('release');assert.equal((await db.call('state')).snapshot,undefined);
 }finally{await db.stop();}
});
