import type {StockRow} from '@/types/simpleStock';
import {stockCategoryMatches,stockCodes,type StockCategories} from './stockCategories';

/* Display names change language without changing the stored unit or quantity. */
export function stockUnitLabel(unit:string){
 const labels:Record<string,string>={'হাফ':'Half','হাফ পিস':'Half piece','ফুল':'Full','কোয়ার্টার':'Quarter','কোয়ার্টার':'Quarter','পোরশন':'Portion','পরশন':'Portion','পর্সন':'Portion','প্লেট':'Plate','ডিশ':'Dish','পিস':'Piece','বাটি':'Bowl','কাপ':'Cup','গ্লাস':'Glass','বোতল':'Bottle','বক্স':'Box','প্যাকেট':'Packet','কেজি':'kg','গ্রাম':'g','লিটার':'Litre','মিলিলিটার':'ml'};
 return labels[unit]||unit;
}
export const stockEntryName=(row:Pick<StockRow,'name'|'nameBn'>)=>row.name||row.nameBn||'Unnamed stock item';
const normalized=(value:string)=>value.normalize('NFKC').replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d))).trim().toLocaleLowerCase();
export function findStockEntries(rows:StockRow[],index:StockCategories,category:string,search:string){
 const query=normalized(search),words=query.split(/\s+/).filter(Boolean);
 return rows.filter(row=>stockCategoryMatches(index,row.menuId,category)&&words.every(word=>normalized([stockCodes(index,row),row.name,row.nameBn].join(' ')).includes(word))).sort((a,b)=>{
  const exact=(row:StockRow)=>[...(index.codes.get(row.menuId)||[]),row.code||''].some(code=>normalized(code)===query);
  return Number(exact(b))-Number(exact(a))||stockEntryName(a).localeCompare(stockEntryName(b),'en',{numeric:true});
 });
}
export function stockEntryQuantity(text:string,allowZero=false){
 if(!text.trim())return null;
 const quantity=Number(text);
 return Number.isFinite(quantity)&&quantity>=(allowZero?0:0.001)&&quantity<=1000000&&Math.abs(quantity*1000-Math.round(quantity*1000))<0.000001?quantity:null;
}
export function combineStockQuantity(previous:string|undefined,next:number,opening:boolean){
 const quantity=opening?next:Math.round((Number(previous||0)+next)*1000)/1000;
 return Number.isFinite(quantity)&&quantity<=1000000?String(quantity):null;
}
