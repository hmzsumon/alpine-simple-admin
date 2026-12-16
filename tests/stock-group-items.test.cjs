const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const cache={};function load(name){if(cache[name])return cache[name];const box={exports:{},require:id=>load(id.replace('./',''))};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../utils',name+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,box);return cache[name]=box.exports;}
const {stockGroupItems}=load('stockGroupItems');
test('group lists show direct legacy links, explicit removals, codes, orphan recipes and distinct packaging',()=>{
 const pool={id:'rice',unit:'হাফ পিস',sourceUnit:'ফুল',kind:'food',enabled:true},data={menu:[{id:'rice',name:'Rice Full',code:'7'},{id:'half',name:'Rice Half',code:'3'}],recipes:[{menuId:'half',kind:'food',components:[{stockId:'rice',quantity:1}]},{menuId:'gone',kind:'food',components:[{stockId:'rice',quantity:3}]},{menuId:'half',kind:'packaging',components:[{stockId:'box',quantity:1}]}]};
 const members=stockGroupItems(data,pool);assert.equal(members.length,3);assert.equal(members.find(r=>r.item.id==='rice').component.quantity,2);assert.equal(members.find(r=>r.item.id==='half').item.code,'3');assert.equal(members.find(r=>r.item.id==='gone').unavailable,true);
 data.recipes.push({menuId:'rice',kind:'food',components:[]});assert.equal(stockGroupItems(data,pool).length,2);
 assert.equal(stockGroupItems(data,{id:'box',kind:'packaging',enabled:true}).length,1);
});
