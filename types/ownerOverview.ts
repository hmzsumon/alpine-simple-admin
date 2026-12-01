export interface OwnerTotals {sales:number;collected:number;cash:number;digital:number;platform:number;due:number;orders:number;quantity:number;discount:number}
export interface OwnerOverviewData {
 date:string;today:string;generatedAt:string;counterId:string;counterName:string;totals:OwnerTotals;
 counters:(OwnerTotals&{id:string;code:string;name:string;active:boolean;combined:boolean})[];
 items:{id:string;code:string;name:string;nameBn:string;category:string;quantity:number;sales:number}[];
 payments:{id:string;name:string;kind:string;amount:number}[];halls:{id:string;name:string;sales:number;orders:number}[];hasCombined:boolean;
 source:{kind:"cloud"|"server";lastContactAt:string|null;online:boolean;resetting:boolean};
}
