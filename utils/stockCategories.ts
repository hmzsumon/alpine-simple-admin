/* ── Shared ingredient groups can belong to several menu categories without duplicating stock. ── */
import type {StockView} from '@/types/simpleStock';
export function stockCategories(data:Pick<StockView,'menu'|'pools'|'recipes'>){
 const labels=new Map<string,string>(),menu=new Map<string,string>(),groups=new Map<string,Set<string>>(),codes=new Map<string,Set<string>>();
 for(const item of data.menu){const name=item.category?.trim()||'Uncategorized',key='menu:'+name;labels.set(key,name==='Uncategorized'?'ক্যাটাগরি ছাড়া':name);menu.set(item.id,key);}
 for(const pool of data.pools.filter(p=>!p.deleted)){groups.set(pool.id,new Set());codes.set(pool.id,new Set());}
 for(const [id,key]of menu)groups.get(id)?.add(key);
 for(const item of data.menu)if(item.code)codes.get(item.id)?.add(item.code);
 for(const recipe of data.recipes){const key=menu.get(recipe.menuId),code=data.menu.find(item=>item.id===recipe.menuId)?.code;if(key)for(const line of recipe.components){groups.get(line.stockId)?.add(key);if(code)codes.get(line.stockId)?.add(code);}}
 for(const pool of data.pools.filter(p=>!p.deleted)){const categories=groups.get(pool.id)!;if(pool.kind==='packaging'){labels.set('other:packaging','প্যাকেজিং');categories.add('other:packaging');}else if(!categories.size){labels.set('other:groups','অন্যান্য স্টক গ্রুপ');categories.add('other:groups');}}
 return {menu,groups,codes,options:[...labels].map(([value,label])=>({value,label})).sort((a,b)=>a.label.localeCompare(b.label,'bn'))};
}
export type StockCategories=ReturnType<typeof stockCategories>;
export const stockCategoryMatches=(index:StockCategories,id:string,category:string,menu=false)=>!category||(menu?index.menu.get(id)===category:!!index.groups.get(id)?.has(category));
export const stockCodes=(index:StockCategories,row:{menuId:string;code?:string})=>[...new Set([...(index.codes.get(row.menuId)||[]),...(row.code?[row.code]:[])])].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).join(' / ');
