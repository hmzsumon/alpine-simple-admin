import type {AppData,ReportingStation} from '@/types';
export const UNASSIGNED_STATION_ID='unassigned';
const key=(name:string)=>name.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase();
export function reportingStationId(){return 'station-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');}
function checkedName(data:AppData,name:string,id?:string){
 const value=name.trim();if(!value||value.length>80||['all stations','unassigned'].includes(key(value)))throw Error('Enter a Station name within 80 characters. All stations and Unassigned are reserved.');
 if((data.reportingStations||[]).some(station=>station.id!==id&&key(station.name)===key(value)))throw Error('A Station with this name already exists.');
 return value;
}
export function createReportingStation(data:AppData,name:string,id=reportingStationId()):AppData{
 if((data.reportingStations||[]).length>=500)throw Error('The Station limit has been reached.');
 return {...data,reportingStations:[...(data.reportingStations||[]),{id,name:checkedName(data,name)}]};
}
export function renameReportingStation(data:AppData,id:string,name:string):AppData{
 if(!data.reportingStations?.some(station=>station.id===id))throw Error('This Station no longer exists.');
 const value=checkedName(data,name,id);return {...data,reportingStations:data.reportingStations.map(station=>station.id===id?{...station,name:value}:station)};
}
export function deleteReportingStation(data:AppData,id:string):AppData{
 if(data.menu.some(item=>item.reportingStationId===id))throw Error('Remove or transfer the assigned items before deleting this Station.');
 return {...data,reportingStations:(data.reportingStations||[]).filter(station=>station.id!==id)};
}
export function assignReportingStation(data:AppData,target:string,ids:ReadonlySet<string>,source?:string):AppData{
 if(target&&!data.reportingStations?.some(station=>station.id===target))throw Error('Choose an existing Station.');
 const eligible=data.menu.filter(item=>ids.has(item.id)&&(source===undefined||(item.reportingStationId||UNASSIGNED_STATION_ID)===source));
 if(!eligible.length)throw Error('Select items from this list. They may have been moved by another user.');
 const selected=new Set(eligible.map(item=>item.id));return {...data,menu:data.menu.map(item=>selected.has(item.id)?{...item,reportingStationId:target}:item)};
}
export const stationForItem=(data:Pick<AppData,'reportingStations'>,id?:string)=>data.reportingStations?.find(station=>station.id===id)?.name||'Unassigned';
export const sortedReportingStations=(rows:ReportingStation[])=>[...rows].sort((a,b)=>a.name.localeCompare(b.name));
