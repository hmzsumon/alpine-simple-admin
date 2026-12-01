/* A printed parcel handler never changes who recorded or collected the sale. */
export function parcelReceiptPerson(order:{orderType?:string;salesChannel?:string;parcelBoyName?:string;waiter?:string}){
 const parcel=order.orderType==='takeaway'||order.salesChannel==='takeaway'||order.salesChannel==='foodpanda',value=typeof order.parcelBoyName==='string'?order.parcelBoyName.trim():'';
 return {parcel,label:parcel?'Parcel boy':'Waiter',name:parcel?(value&&value.length<=80&&!/[\u0000-\u001f\u007f]/.test(value)?value:'Rohim'):order.waiter||''};
}
