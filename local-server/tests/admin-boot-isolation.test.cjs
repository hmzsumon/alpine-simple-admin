/* A failing Admin cold start must not tear down an already listening order API. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {Controller}=require('../src/controller.cjs');
test('Admin startup failure and later retry keep the same local sales process',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'alpine-admin-boot-qa-'));const c=new Controller({root,runtime:path.resolve(__dirname,'../runtime'),nodeExe:process.execPath,safeStorage:{isEncryptionAvailable:()=>true,encryptString:v=>Buffer.from(v),decryptString:v=>v.toString()}});
 c.config={phase:'active'};c.mongo=async()=>{};let apiStarts=0,stops=0,adminStarts=0,fail=true;
 c.stopApps=async()=>{stops++;c.children=[];};c.startApi=async()=>{apiStarts++;c.apiReady=true;c.children.push({serverRole:'api',exitCode:null,killed:false});};
 c.restartAdmin=async()=>{adminStarts++;if(fail)throw Error('Slow Admin fixture');c.children.push({serverRole:'admin',exitCode:null,killed:false});};
 await assert.rejects(c.start(),/Local order service is running/);const retained=c.children[0];assert.equal(c.apiReady,true);assert.equal(stops,1);
 fail=false;await c.start();assert.equal(c.children[0],retained);assert.equal(apiStarts,1);assert.equal(adminStarts,2);assert.equal(stops,1);assert.equal(c.error,'');
});
