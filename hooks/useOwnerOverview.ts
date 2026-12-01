"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import type {OwnerOverviewData} from "@/types/ownerOverview";
export function useOwnerOverview(ownerId:string,date:string,counterId:string){
 const key=ownerId+"|"+date+"|"+counterId,[saved,setSaved]=useState<{key:string;value:OwnerOverviewData}>(),[options,setOptions]=useState<{ownerId:string;rows:OwnerOverviewData["counters"]}>(),[status,setStatus]=useState({key:"",busy:false,error:"",denied:false}),reader=useRef<()=>Promise<void>>(async()=>{});
 useEffect(()=>{
  let alive=true,flight=false,denied=false,controller:AbortController|undefined;
  const read=async()=>{
   if(flight||denied||!alive)return;flight=true;let timedOut=false;controller=new AbortController();const current=controller;
   const timeout=setTimeout(()=>{timedOut=true;current.abort();},25000);
   setStatus({key,busy:true,error:"",denied:false});
   try{
    const query=new URLSearchParams({date,...(counterId?{counterId}:{})}),response=await fetch("/api/owner-overview?"+query,{cache:"no-store",signal:current.signal}),value=await response.json();
    if(response.status===401||response.status===403){denied=true;if(alive){setSaved(undefined);setOptions(undefined);setStatus({key,busy:false,error:"Owner অ্যাকাউন্ট দিয়ে আবার লগইন করুন।",denied:true});}return;}
    if(!response.ok)throw Error(typeof value.error==="string"?value.error:"হিসাব আপডেট হয়নি। আবার চেষ্টা করুন।");
    if(value.date!==date||value.counterId!==counterId||!Array.isArray(value.items)||!Array.isArray(value.counters))throw Error("সঠিক তারিখের হিসাব পাওয়া যায়নি। আবার চেষ্টা করুন।");
    if(alive){setSaved({key,value});setOptions({ownerId,rows:value.counters});setStatus({key,busy:false,error:"",denied:false});}
   }catch(error){if(alive&&(!current.signal.aborted||timedOut))setStatus({key,busy:false,error:timedOut?"সার্ভারের উত্তর পেতে দেরি হচ্ছে। আবার চেষ্টা করুন।":error instanceof Error?error.message:"সংযোগ পাওয়া যায়নি। আবার চেষ্টা করুন।",denied:false});}
   finally{clearTimeout(timeout);flight=false;}
  };
  reader.current=read;void read();
  const quietRead=()=>{if(document.visibilityState==="visible")void read();},timer=setInterval(quietRead,60000);
  window.addEventListener("online",quietRead);document.addEventListener("visibilitychange",quietRead);
  return()=>{alive=false;controller?.abort();clearInterval(timer);window.removeEventListener("online",quietRead);document.removeEventListener("visibilitychange",quietRead);};
 },[key,ownerId,date,counterId]);
 const refresh=useCallback(()=>reader.current(),[]);
 return {data:saved?.key===key?saved.value:undefined,counters:options?.ownerId===ownerId?options.rows:[],busy:status.key===key?status.busy:true,error:status.key===key?status.error:"",denied:status.key===key&&status.denied,refresh};
}
