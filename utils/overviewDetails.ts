import type {OverviewDetailScope} from '@/types/overviewDetails';
export function overviewDetailQuery(scope:OverviewDetailScope){
 const query=new URLSearchParams({kind:scope.kind,id:scope.id,mode:scope.mode||'all'});
 for(const field of ['date','from','to','fromTime','toTime','waiterId'] as const)if(scope[field])query.set(field,scope[field]!);
 return query.toString();
}
export const overviewDetailHref=(scope:OverviewDetailScope)=>'/dashboard/details?'+overviewDetailQuery(scope);
