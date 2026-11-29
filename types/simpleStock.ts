export type StockPool={id:string;name:string;unit:string;kind:'food'|'packaging';enabled:boolean;deleted?:boolean};
export type StockRecipe={menuId:string;kind:'food'|'packaging';components:{stockId:string;quantity:number}[]};
export type StockRow={menuId:string;name:string;nameBn?:string;code?:string;unit:string;opening:number;received:number;sold:number;waste:number;balance:number};
export type StockView={date:string;today:string;pools:StockPool[];recipes:StockRecipe[];rows:StockRow[];menu:{id:string;code?:string;name:string;nameBn?:string}[];opened:boolean;closedAt:string|null;closingRows:StockRow[];history:{_id:string;kind:string;at:string;actor:string;note:string;pool?:StockPool;entries:{menuId:string;quantity:number}[]}[];salesNeverBlocked:boolean;salesRevision:number};
