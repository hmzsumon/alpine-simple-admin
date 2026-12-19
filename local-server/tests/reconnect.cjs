/* Cold boot and forced recovery with a large saved queue and an unresponsive fake cloud. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{spawn,execFileSync}=require('node:child_process');
const api=path.resolve(__dirname,'../../../alpine-api'),root=fs.mkdtempSync(path.join(os.tmpdir(),'alpine-reconnect-qa-'));
const {SqliteStore}=require(api+'/dist/storage/sqlite/store'),{localResponse}=require('../src/localHttp.cjs');
const name='alpine_hub_reconnect_'+crypto.randomUUID().replaceAll('-',''),filename=path.join(root,'restaurant.sqlite');
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));let child,cloud,store;const log=[];
async function listen(handler){const server=http.createServer(handler);await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));return server;}
async function stopChild(){if(!child)return;const active=child;child=null;if(active.exitCode===null&&!active.signalCode){const done=new Promise(resolve=>active.once('exit',resolve));active.kill();await done;}}
async function main(){
 cloud=await listen(()=>{});let cloudRequests=0;cloud.on('request',()=>cloudRequests++);
 const portCheck=await listen((_q,r)=>r.end());const port=portCheck.address().port;await new Promise(resolve=>portCheck.close(resolve));
 const env={...process.env,NODE_ENV:'test',JWT_SECRET:crypto.randomBytes(48).toString('hex'),ALPINE_LOCAL_HUB:'1',ALPINE_SQLITE_FILE:filename,MONGODB_URI:'',DB_URI:'',MONGODB_DB:name,PORT:String(port),ALPINE_HUB_BIND:'127.0.0.1',ALPINE_HUB_CLOUD:'http://127.0.0.1:'+cloud.address().port,ALPINE_HUB_INTERNAL:crypto.randomBytes(32).toString('hex'),ALPINE_HUB_STORAGE_KEY:crypto.randomBytes(32).toString('base64'),ALPINE_HUB_ID:'isolated-reconnect-qa',ALPINE_HUB_DEVICE_KEY:'qa-only',ALPINE_HUB_PRIVATE_KEY:'qa-only'};
 const seed="require('./dist/storage/sqlite/driver').installSqliteDriver();const m=require('mongoose');require('./dist/app');m.connect('sqlite:'+process.env.ALPINE_SQLITE_FILE,{dbName:process.env.MONGODB_DB}).then(async()=>{await require('./dist/services/simple-seed.service').initializeSimple();await m.disconnect();process.exit(0);}).catch(e=>{console.error(e.message);process.exit(1)});";
 execFileSync(process.execPath,['-e',seed],{cwd:api,env,windowsHide:true,stdio:['ignore','pipe','pipe'],timeout:30000});
 store=new SqliteStore(filename,name);const state=await store.collection('hub_state').findOne({_id:'capture'}),baseline=state.seq,queued=20000;
 await store.atomic(()=>{for(let i=1;i<=queued;i++)store.put('hub_outbox',{_id:'retained-'+i,seq:baseline+i,collection:'admin_workspace',key:{_id:'main'}},false);store.put('hub_state',{_id:'capture',seq:baseline+queued},false);},true);
 const boots=[];let paidOrder,cashToken;
 async function request(route,token,body,expected=200){const response=await fetch('http://127.0.0.1:'+port+route,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});const value=await response.json();assert.equal(response.status,expected,JSON.stringify(value));return value;}
 for(let attempt=0;attempt<3;attempt++){
  const started=Date.now();child=spawn(process.execPath,['dist/local-sqlite-server.js'],{cwd:api,env,windowsHide:true,stdio:['ignore','pipe','pipe']});child.stdout.on('data',b=>log.push(b.toString()));child.stderr.on('data',b=>log.push(b.toString()));
  let ready=false;while(Date.now()-started<15000){assert.equal(child.exitCode,null,'QA API exited during startup');try{const response=await localResponse('http://127.0.0.1:'+port+'/health',{timeout:500});ready=response.ok&&response.json().status==='ok';if(ready)break;}catch{}await pause(100);}assert(ready,'LAN must start while fake cloud never replies');
  const elapsed=Date.now()-started;boots.push(elapsed);console.log('Isolated LAN boot '+(attempt+1)+': '+elapsed+' ms; fake cloud still unresponsive.');
  if(attempt===0){
   const users=await store.collection('admin_users').find({}).toArray(),cashier=users.find(u=>u.name==='Helal Ahmed'),waiter=users.find(u=>u.name==='Suyeb');assert(cashier&&waiter);
   cashToken=(await request('/api/auth/login',null,{email:cashier.email,password:'123456'})).token;const waiterToken=(await request('/api/auth/login',null,{email:waiter.email,password:'123456'})).token;
   const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());await request('/api/simple/command',cashToken,{requestId:crypto.randomUUID(),action:'open',counterId:'main',date,amount:1000});
   const workspace=await store.collection('admin_workspace').findOne({_id:'main'}),item=workspace.state.menu.find(m=>m.active&&m.price!==null),body={requestId:crypto.randomUUID(),counterId:'main',table:'T-01',orderType:'dine_in',salesChannel:'dine_in',booking:true,finalize:true,orderEpoch:workspace.orderEpoch,items:[{menuId:item.id,quantity:2,expectedPrice:item.price}]};
   const saved=await request('/api/waiter/orders',waiterToken,body,201),retry=await request('/api/waiter/orders',waiterToken,body,201);assert.equal(retry.duplicate,true);assert.equal(retry.order.id,saved.order.id);
   const payment={requestId:crypto.randomUUID(),action:'pay',counterId:'main',orderId:saved.order.id,allocations:[{methodId:'cash',amount:Number(item.price)*2}]};await request('/api/simple/command',cashToken,payment);await request('/api/simple/command',cashToken,payment);paidOrder=saved.order.id;
  }else assert.equal((await request('/api/auth/me',cashToken)).user.name,'Helal Ahmed');
  for(let probe=0;probe<6;probe++){const status=await localResponse('http://127.0.0.1:'+port+'/local-server/status',{timeout:1000,headers:{'x-alpine-local-key':env.ALPINE_HUB_INTERNAL}});assert.equal(status.json().capture,'ready');assert(status.json().queued>=queued);await pause(200);}
  await stopChild();assert.equal(await store.collection('hub_outbox').countDocuments({_id:/^retained-/}),queued,'Every pre-existing unacknowledged pointer survives');assert((await store.collection('hub_state').findOne({_id:'capture'})).seq>=baseline+queued);
  const saved=(await store.collection('admin_workspace').findOne({_id:'main'})).state.orders.filter(o=>o.id===paidOrder);assert.equal(saved.length,1);assert.equal(saved[0].paymentStatus,'paid');assert.equal(saved[0].payments.length,1);
  assert((await store.collection('hub_outbox').countDocuments())<baseline+queued+100,'Restart must not duplicate the entire historical queue');
 }
 assert(cloudRequests>0,'Cloud workers begin only after the listener opens');
 const result={ok:true,isolated:true,queueRetained:queued,restartBootMs:boots,cloudNeverReplied:true,healthyPrivateProbes:18,offlineLogin:true,offlineOrderAndPayment:true,retryExactlyOnce:true,paidOrderAndSessionSurviveRestart:true,realRestaurantRecordsTouched:0,physicalPrints:0};
 if(process.env.ALPINE_QA_PROOF){const proof=path.resolve(process.env.ALPINE_QA_PROOF),workspace=path.resolve(__dirname,'../../../../');assert(proof.toLowerCase().startsWith((workspace+path.sep).toLowerCase()));fs.mkdirSync(path.dirname(proof),{recursive:true});fs.writeFileSync(proof,JSON.stringify(result,null,2)+'\n');}console.log(JSON.stringify(result));
}
main().catch(error=>{console.error(error.stack);console.error(log.join('').slice(-4000));process.exitCode=1;}).finally(async()=>{await stopChild();if(store)await store.close();if(cloud){cloud.closeAllConnections();await new Promise(resolve=>cloud.close(resolve));}if(path.dirname(path.resolve(root))===path.resolve(os.tmpdir())&&path.basename(root).startsWith('alpine-reconnect-qa-'))fs.rmSync(root,{recursive:true,force:true});});
