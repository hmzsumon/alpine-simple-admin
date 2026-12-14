interface MenuPrice {id:string;name?:string;nameBn?:string;price?:number|null;}
interface Recipe {menuId:string;kind:string;components:{stockId:string;quantity:number}[];}
export const validHalfPrice=(price:unknown):price is number=>typeof price==='number'&&Number.isFinite(price)&&price>0&&price<=1000000&&Math.abs(price*100-Math.round(price*100))<0.000001;
export function suggestHalfPrice(menu:MenuPrice[],recipes:Recipe[],stockId:string){
 const prices=new Set<number>();
 for(const item of menu){if(!validHalfPrice(item.price)||!/(?:\bhalf\b|হাফ)/iu.test((item.name||'')+' '+(item.nameBn||'')))continue;
  const rule=recipes.find(rule=>rule.menuId===item.id&&rule.kind==='food');
  if(rule?.components.length===1&&rule.components[0].stockId===stockId&&Math.abs(rule.components[0].quantity-1)<0.000001)prices.add(item.price);
 }
 return prices.size===1?[...prices][0]:undefined;
}
