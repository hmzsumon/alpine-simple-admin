import type {ReportingStation} from '@/types';
import type {StockView} from '@/types/simpleStock';

// Stock groups are ingredients shared by several recipes, not duplicate stock rows.
export function stockStations(data:Pick<StockView,'menu'|'pools'|'recipes'>,stations:ReportingStation[]){
 const known=new Set(stations.map(station=>station.id)),groups=new Map<string,Set<string>>();
 const menu=new Map(data.menu.map(item=>[item.id,item.reportingStationId&&known.has(item.reportingStationId)?item.reportingStationId:'unassigned']));
 for(const pool of data.pools.filter(pool=>!pool.deleted))groups.set(pool.id,new Set());
 for(const [id,station] of menu)groups.get(id)?.add(station);
 for(const recipe of data.recipes){const station=menu.get(recipe.menuId);if(station)for(const line of recipe.components)groups.get(line.stockId)?.add(station);}
 for(const group of groups.values())if(!group.size)group.add('unassigned');
 return {groups,options:[...stations].sort((a,b)=>a.name.localeCompare(b.name)).map(station=>({value:station.id,label:station.name})).concat({value:'unassigned',label:'Unassigned'})};
}
export type StockStations=ReturnType<typeof stockStations>;
export const stockStationMatches=(index:StockStations,id:string,station:string)=>!station||!!index.groups.get(id)?.has(station);
