"use client";
import {useRef,useState} from "react";
import type {CashCounter} from "@/types/simpleCash";
import {adminFetch} from "@/lib/adminFetch";
import {notify} from "@/lib/feedback";

/* Print preference can change while the drawer remains open. */
export default function ClosingReceiptToggle({counter,saved,preference="closingReceiptPrint"}:{counter:CashCounter;saved:()=>Promise<void>;preference?:"closingReceiptPrint"|"salesPageAutoReset"}){
 const [busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState<CashCounter>(),flight=useRef(false);
 const current=confirmed&&confirmed.version>counter.version?confirmed:counter,enabled=preference==="closingReceiptPrint"?current.closingReceiptPrint!==false:current.salesPageAutoReset===true,label=preference==="closingReceiptPrint"?"ক্লোজিং রিসিপ্ট প্রিন্ট":"রাত ১টায় বিক্রির পেজ রিসেট";
 async function toggle(){
  if(flight.current)return;flight.current=true;setBusy(true);
  try{
   const response=await adminFetch("/api/simple/counters/"+(preference==="closingReceiptPrint"?"closing-print":"sales-reset"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:current.id,version:current.version,[preference]:!enabled})});
   const result=await response.json();if(!response.ok)throw Error(result.error||"সেটিংস সেভ হয়নি। আবার চেষ্টা করুন।");
   setConfirmed(result.counter);await saved();window.dispatchEvent(new Event("simple-cash-updated"));
   notify(label+(enabled?" বন্ধ করা হয়েছে।":" চালু করা হয়েছে।")+" Counter-এ Sync করুন।");
  }catch(error){notify(error instanceof Error?error.message:"সেটিংস সেভ হয়নি।","error");await saved();}
  finally{flight.current=false;setBusy(false);}
 }
 return <button type="button" role="switch" aria-checked={enabled} aria-label={counter.name+" "+label} disabled={busy} onClick={()=>void toggle()} className={"closing-receipt-toggle "+(enabled?"is-on":"is-off")}>{busy?"সেভ হচ্ছে…":enabled?"চালু":"বন্ধ"}</button>;
}
