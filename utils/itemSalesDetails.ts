import type {SalesFilters,SalesItem} from '@/types/salesAnalysis';
import type {ItemSalesScope} from '@/types/itemSalesDetails';
import {salesQuery} from './salesReportFilters';
type Params=Pick<URLSearchParams,'get'>;
const fields=['from','to','fromTime','toTime','waiterId','hallId'] as const;
export function reportFiltersFromParams(params:Params,fallback:SalesFilters):SalesFilters{
 const next={...fallback};
 for(const field of fields){const value=params.get(field);if(value!==null)next[field]=value;}
 return next;
}
export function itemSalesScope(params:Params,fallback:SalesFilters):ItemSalesScope{
 return {...reportFiltersFromParams(params,fallback),menuId:params.get('menuId')||'',name:params.get('name')||'',...(params.get('itemCategory')?{itemCategory:params.get('itemCategory')!}:{}),...(params.get('stationId')?{stationId:params.get('stationId')!}:{})};
}
export function itemSalesQuery(scope:ItemSalesScope){
 const query=new URLSearchParams(salesQuery(scope));query.set('menuId',scope.menuId);query.set('name',scope.name);
 if(scope.itemCategory!==undefined)query.set('itemCategory',scope.itemCategory);if(scope.stationId)query.set('stationId',scope.stationId);
 return query.toString();
}
export function itemSalesHref(filters:SalesFilters,item:SalesItem,context:{view:'items'|'stations';stationId?:string;returnCategory?:string;returnStationId?:string}){
 const query=new URLSearchParams(itemSalesQuery({...filters,menuId:item.id,name:item.name,...(context.view==='items'?{itemCategory:item.category}:{stationId:context.stationId})}));
 query.set('view',context.view);query.set('returnCategory',context.returnCategory||'');query.set('returnStationId',context.returnStationId||'');
 return '/reports/items?'+query.toString();
}
export function itemSalesBackHref(params:Params){
 const query=new URLSearchParams();for(const field of fields){const value=params.get(field);if(value!==null)query.set(field,value);}
 const view=params.get('view')==='stations'?'stations':'items';query.set('view',view);
 if(view==='stations')query.set('stationId',params.get('returnStationId')||'');else query.set('category',params.get('returnCategory')||'');
 return '/reports?'+query.toString();
}
