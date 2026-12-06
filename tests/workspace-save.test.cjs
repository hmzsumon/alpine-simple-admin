const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),ts=require('typescript');
test('workspace saves send original edited collection baselines without stale sales or unrelated changes',async()=>{
 const calls=[],box={exports:{},JSON,Error,require:name=>{if(name==='@/lib/adminFetch')return {adminFetch:async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>({data:{menu:[]},revision:12})};}};throw Error(name);}};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../lib/adminWorkspace.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,box);
 const previous={menu:[{id:'tea',price:10},{id:'rice',price:30}],orders:[{id:'unrelated-bill'}],categories:['Tea']},next={...previous,menu:previous.menu.map(item=>item.id==='tea'?{...item,price:12}:item)};
 await box.exports.persistWorkspace(next,previous,4);const body=JSON.parse(calls[0].options.body);assert.equal(body.revision,4);assert.deepEqual(Object.keys(body.changes),['menu']);assert.deepEqual(body.baseline,{menu:previous.menu});assert.equal(body.baseline.menu[0].price,10);assert.equal(body.changes.menu[0].price,12);assert.equal(body.changes.orders,undefined);
 await box.exports.persistWorkspace({...previous,categories:undefined},{...previous,categories:[]},4);assert.deepEqual(JSON.parse(calls[1].options.body).baseline,{categories:[]});
});
