'use client';
/* ── Matching data remains mounted during refresh; a changed scope cannot reuse it. ── */
import {useEffect,useRef,useState} from 'react';
import {useAuth} from '@/providers/AuthProvider';import {adminFetch} from '@/lib/adminFetch';import {reconcileCollections} from '@/utils/readQueue';import {overviewDetailQuery} from '@/utils/overviewDetails';
import type {OverviewDetailScope,OverviewDetailsData} from '@/types/overviewDetails';
export function useOverviewDetails(scope:OverviewDetailScope,offset:number){
 const {user,can}=useAuth(),allowed=['owner','admin'].includes(user.role)&&can('cash:read')&&can('orders:read');
 const query=overviewDetailQuery(scope)+'&offset='+offset+'&limit=50',key=user.id+'|'+user.role+'|'+[...user.permissions].sort().join(',')+'|'+query;
 const [result,setResult]=useState<{key:string;data:OverviewDetailsData}>(),[error,setError]=useState(''),[busy,setBusy]=useState(false),refresh=useRef<()=>void>(()=>{});
 useEffect(()=>{
  if(!allowed)return;
  let stopped=false,running=false,again=false,lastStarted=0,timer:ReturnType<typeof setTimeout>|undefined;const control=new AbortController();setError('');
  function schedule(){if(stopped)return;if(running){again=true;return;}if(!timer)timer=setTimeout(()=>{timer=undefined;void load();},Math.max(200,1500-(Date.now()-lastStarted)));}
  async function load(){
   if(stopped)return;if(running){again=true;return;}running=true;lastStarted=Date.now();setBusy(true);
   try{const response=await adminFetch('/api/simple/overview-details?'+query,{cache:'no-store',signal:control.signal});const data=await response.json();if(!response.ok){if(!stopped&&(response.status===401||response.status===403))setResult(undefined);throw Error(data.error||'Could not load these orders.');}if(!stopped){setResult(previous=>({key,data:previous?.key===key?reconcileCollections(previous.data,data):data}));setError('');}}
   catch(cause){if(!stopped&&!(cause instanceof Error&&cause.name==='AbortError'))setError(cause instanceof Error?cause.message:'Could not load these orders.');}
   finally{running=false;if(!stopped){setBusy(false);if(again){again=false;schedule();}}}
  }
  const changed=()=>{if(document.visibilityState!=='hidden')schedule();};refresh.current=()=>void load();void load();const poll=setInterval(changed,30000);
  window.addEventListener('alpine:data-changed',changed);window.addEventListener('simple-cash-updated',changed);
  return()=>{stopped=true;control.abort();if(timer)clearTimeout(timer);clearInterval(poll);window.removeEventListener('alpine:data-changed',changed);window.removeEventListener('simple-cash-updated',changed);refresh.current=()=>{};};
 },[allowed,key,query]);
 return {data:allowed&&result?.key===key?result.data:undefined,error,busy,allowed,refresh:()=>refresh.current()};
}
