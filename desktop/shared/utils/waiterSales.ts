import type {Order} from '../types/workspace';
import type {CashDay} from '../types/simpleCash';
import {billCents,dueCents,grossBillCents} from './simpleCash';
export function waiterSales(day:CashDay|null|undefined,orders:Order[]){
 const rows=new Map<string,{id:string;name:string;orders:number;quantity:number;gross:number;discount:number;net:number;due:number}>(),seen=new Set<string>();
 for(const order of orders){if(!day||seen.has(order.id)||order.simpleDayId!==day.id||(order.simpleCounterId||'main')!==(day.counterId||'main')||order.status==='Cancelled'||order.bookingState==='booking')continue;seen.add(order.id);
  const id=order.createdBy||'name:'+order.waiter,name=order.waiter||'নাম দেওয়া হয়নি',old=rows.get(id)||{id,name,orders:0,quantity:0,gross:0,discount:0,net:0,due:0};old.orders++;old.quantity+=order.items.reduce((n,l)=>n+l.quantity,0);old.gross+=grossBillCents(order);old.discount+=order.discountCents||0;old.net+=billCents(order);old.due+=dueCents(order);rows.set(id,old);
 }
 return [...rows.values()].sort((a,b)=>b.net-a.net||a.name.localeCompare(b.name));
}
