"use client";
import {useEffect,useState} from "react";import {adminFetch} from "@/lib/adminFetch";import {useAuth} from "@/providers/AuthProvider";import type {CashCounter} from "@/types/simpleCash";
import {salesPageOrders} from "@/utils/salesPage";import type {Order} from "@/types";
/* Keep the last policies during quiet refresh; never change financial source data. */
export function useSalesPage(orders:Order[]){
 const {user}=useAuth(),[scope,setScope]=useState<{userId:string;counters:CashCounter[]}>();const counters=scope?.userId===user.id?scope.counters:[];
 useEffect(()=>{let alive=true;const read=async()=>{try{const response=await adminFetch("/api/simple/counters",{cache:"no-store"});if(!response.ok)return;const result=await response.json();if(alive)setScope({userId:user.id,counters:result.counters||[]});}catch{}};void read();const timer=setInterval(()=>void read(),30000);window.addEventListener("simple-cash-updated",read);return()=>{alive=false;clearInterval(timer);window.removeEventListener("simple-cash-updated",read);};},[user.id]);
 const policies=new Map(counters.map(counter=>[counter.id,counter]));
 return {orders:orders.filter(order=>salesPageOrders([order],policies.get(order.simpleCounterId||"main")||{}).length>0),enabled:counters.some(counter=>counter.salesPageAutoReset)};
}
