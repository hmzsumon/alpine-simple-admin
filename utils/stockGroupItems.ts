import type {StockPool,StockRecipe,StockView} from '@/types/simpleStock';
import {servingForName} from './stockServing';

export function stockGroupItems(data:Pick<StockView,'menu'|'recipes'>,pool:StockPool){
 const ids=new Set([...data.menu.map(item=>item.id),...data.recipes.filter(r=>r.kind===pool.kind&&r.components.some(c=>c.stockId===pool.id)).map(r=>r.menuId)]);
 return [...ids].flatMap(id=>{
  const item=data.menu.find(m=>m.id===id),rule=data.recipes.find(r=>r.menuId===id&&r.kind===pool.kind);
  const component:StockRecipe['components'][number]|undefined=rule?.components.find(c=>c.stockId===pool.id)||(!rule&&pool.enabled&&pool.kind==='food'&&pool.id===id?{stockId:pool.id,quantity:servingForName(pool.sourceUnit||pool.unit),unit:pool.unit}:undefined);
  return component?[{item:item||{id,name:'Unavailable menu item'},component,unavailable:!item}]:[];
 }).sort((a,b)=>(a.item.code||'').localeCompare(b.item.code||'',undefined,{numeric:true})||a.item.name.localeCompare(b.item.name));
}
