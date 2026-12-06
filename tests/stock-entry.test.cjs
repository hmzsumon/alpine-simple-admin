const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function load(name){const exports={};const context={exports,require:p=>{if(p==='./stockCategories')return load('stockCategories');throw Error('Unexpected import '+p);}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../utils/'+name+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context);return exports;}
const {stockCategories}=load('stockCategories'),{findStockEntries,stockEntryQuantity,combineStockQuantity,stockUnitLabel}=load('stockEntry');
test('stock search keeps code-linked ingredients distinct and supports names, categories and Bengali digits',()=>{
 const index=stockCategories({menu:[{id:'half',code:'88',category:'Grill'},{id:'full',code:'89',category:'Grill'},{id:'biryani',code:'43',category:'Biryani'}],pools:[{id:'chicken',kind:'food'},{id:'egg',kind:'food'},{id:'box',kind:'packaging'}],recipes:[{menuId:'half',components:[{stockId:'chicken'}]},{menuId:'full',components:[{stockId:'chicken'}]},{menuId:'biryani',components:[{stockId:'chicken'},{stockId:'egg'}]}]});
 const rows=[{menuId:'chicken',name:'Chicken',nameBn:'চিকেন'},{menuId:'egg',name:'Egg'},{menuId:'box',name:'Foil box'}];
 assert.equal(findStockEntries(rows,index,'','৮৯')[0].menuId,'chicken');
 assert.deepEqual(Array.from(findStockEntries(rows,index,'','43'),r=>r.menuId).sort(),['chicken','egg']);
 assert.equal(findStockEntries(rows,index,'menu:Grill','egg').length,0);
 assert.equal(findStockEntries(rows,index,'other:packaging','foil box')[0].menuId,'box');
 assert.equal(findStockEntries(rows,index,'','চিকেন')[0].menuId,'chicken');
});
test('stock list quantities accumulate exact thousandths; opening stock replaces rather than adds',()=>{
 assert.equal(combineStockQuantity('0.1',0.2,false),'0.3');
 assert.equal(combineStockQuantity('10',5,false),'15');
 assert.equal(combineStockQuantity('10',5,true),'5');
 assert.equal(combineStockQuantity('1000000',0.001,false),null);
 assert.equal(combineStockQuantity('not a quantity',1,false),null);
 for(const value of ['', '-1','0','0.0001','1.2345','Infinity','1000000.001'])assert.equal(stockEntryQuantity(value),null,value);
 assert.equal(stockEntryQuantity('0',true),0);assert.equal(stockEntryQuantity('1.234'),1.234);
 assert.equal(stockEntryQuantity('1000000'),1000000);
 assert.equal(stockUnitLabel('হাফ পিস'),'Half piece');assert.equal(stockUnitLabel('বক্স'),'Box');
});
