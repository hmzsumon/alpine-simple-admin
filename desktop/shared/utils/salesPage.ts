/* A daily sales page is a view. Cash, stock, bills and reporting history are never reset here. */
export interface SalesPageOrder {createdAt:string;finalizedAt?:string;status:string;bookingState?:string;items:{price:number;quantity:number}[];packingCharge?:number;discountCents?:number;payments?:{totalCents:number}[];}
export function salesPageBoundary(now=Date.now()){
 const local=new Date(now+6*3600000),midnight=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate())-6*3600000;
 return new Date(midnight+3600000-(local.getUTCHours()<1?86400000:0)).toISOString();
}
export function unpaidSalesOrder(order:SalesPageOrder){
 if(order.status==='Cancelled'||order.bookingState==='booking')return false;
 const total=Math.max(0,Math.round((order.items.reduce((n,line)=>n+line.price*line.quantity,order.packingCharge||0))*100)-(order.discountCents||0));
 return total>(order.payments||[]).reduce((n,payment)=>n+payment.totalCents,0);
}
export function salesPageOrders<T extends SalesPageOrder>(orders:T[],policy:{salesPageAutoReset?:boolean;salesPageSince?:string},pending=0){
 if(!policy.salesPageAutoReset||!policy.salesPageSince||pending>0)return orders;
 const boundary=Date.parse(policy.salesPageSince);if(!Number.isFinite(boundary))return orders;
 return orders.filter(order=>!Number.isFinite(Date.parse(order.finalizedAt||order.createdAt))||Date.parse(order.finalizedAt||order.createdAt)>=boundary||unpaidSalesOrder(order));
}
export function canAdvanceSalesPage(policy:{salesPageAutoReset?:boolean;salesPageSince?:string},orders:SalesPageOrder[],ready:boolean,now=Date.now()){
 return ready&&policy.salesPageAutoReset===true&&Date.parse(policy.salesPageSince||'1970-01-01')<Date.parse(salesPageBoundary(now))&&!orders.some(unpaidSalesOrder);
}
