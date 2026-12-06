/* ── Read-only bill details use integer paisa, like the overview totals. ── */
export type OverviewDetailKind='method'|'hall'|'counter';
export type OverviewDetailMode='all'|'discount'|'due';
export interface OverviewDetailScope {kind:OverviewDetailKind;id:string;mode?:OverviewDetailMode;date?:string;from?:string;to?:string;fromTime?:string;toTime?:string;waiterId?:string;}
export interface OverviewDetailRow {id:string;bill:string;at:string;waiter:string;enteredBy:string;counter:string;hall:string;table:string;sales:number;discount:number;collected:number;due:number;methodAmount:number|null;items:{name:string;nameBn:string;quantity:number;price:number;amount:number}[];}
export interface OverviewDetailsData {kind:OverviewDetailKind;id:string;title:string;mode:OverviewDetailMode;methodKind?:string;period:{date?:string;from:string;to:string;fromTime:string;toTime:string;waiterId?:string;hallId?:string};totals:{orders:number;quantity:number;sales:number;discount:number;collected:number;due:number;methodAmount:number|null};rows:OverviewDetailRow[];totalRecords:number;offset:number;limit:number;updatedAt:string;}
