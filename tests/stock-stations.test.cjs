const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const box={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../utils/stockStations.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,box);
const {stockStations,stockStationMatches}=box.exports;

test('Station filters follow recipe ingredients once, including shared and direct stock',()=>{
 const stations=[{id:'grill',name:'Grill'},{id:'rice',name:'Rice'}],data={menu:[{id:'half',reportingStationId:'grill'},{id:'full',reportingStationId:'grill'},{id:'biryani',reportingStationId:'rice'},{id:'tea',reportingStationId:'grill'}],pools:[{id:'chicken'},{id:'egg'},{id:'tea'}],recipes:[{menuId:'half',components:[{stockId:'chicken'}]},{menuId:'full',components:[{stockId:'chicken'}]},{menuId:'biryani',components:[{stockId:'chicken'},{stockId:'egg'}]}]},index=stockStations(data,stations),rows=[{menuId:'chicken',balance:20},{menuId:'egg',balance:30},{menuId:'tea',balance:10}];
 assert.equal(rows.filter(row=>stockStationMatches(index,row.menuId,'grill')).length,2);
 assert.equal(rows.filter(row=>stockStationMatches(index,row.menuId,'rice')).length,2);
 assert.equal(rows.filter(row=>stockStationMatches(index,row.menuId,'')).length,3);
 assert.equal(index.groups.get('chicken').size,2);
 assert.equal(stockStationMatches(index,'egg','grill'),false);
 assert.equal(rows[0].balance,20);
});
test('unassigned, orphan recipes, removed stations and packaging remain discoverable',()=>{
 const index=stockStations({menu:[{id:'no-station'},{id:'removed',reportingStationId:'gone'}],pools:[{id:'loose'},{id:'box',kind:'packaging'},{id:'old'},{id:'deleted',deleted:true}],recipes:[{menuId:'no-station',components:[{stockId:'box'}]},{menuId:'removed',components:[{stockId:'old'}]},{menuId:'missing',components:[{stockId:'loose'}]}]},[]);
 for(const id of ['loose','box','old'])assert.equal(stockStationMatches(index,id,'unassigned'),true);
 assert.equal(index.groups.has('deleted'),false);
 assert.equal(stockStationMatches(index,'old','gone'),false);
});
