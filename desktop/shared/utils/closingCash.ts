import {ApiError} from './ApiError';
import type {ClosingCashDetails} from '../types/simpleCash';
export const CASH_DENOMINATIONS=[1000,500,200,100,50,20,10,5,2,1];
// QX: cash counting is optional; the signed closing total remains whole paisa.
export function closingCash(input:Record<string,unknown>,countedCents:number):ClosingCashDetails{
 const note=input.closingNote===undefined?'':input.closingNote;
 if(typeof note!=='string'||note.trim().length>500)throw new ApiError(400,'ক্লোজিং নোট সর্বোচ্চ ৫০০ অক্ষর হবে।');
 const result:ClosingCashDetails={closingNote:note.trim(),closingIncludeBreakdown:input.closingIncludeBreakdown===true};
 if(input.closingDenominations===undefined){result.closingDenominations=undefined;result.closingLooseCents=undefined;if(input.closingIncludeBreakdown===true)throw new ApiError(400,'আগে নোটের হিসাব দিন।');return result;}
 if(!Array.isArray(input.closingDenominations)||input.closingDenominations.length>CASH_DENOMINATIONS.length)throw new ApiError(400,'নোটের হিসাব সঠিক নয়।');
 const rows=input.closingDenominations.map(row=>{if(!row||!CASH_DENOMINATIONS.some(n=>n*100===row.valueCents)||!Number.isSafeInteger(row.count)||row.count<0||row.count>1000000)throw new ApiError(400,'নোটের সংখ্যা সঠিক দিন।');return {valueCents:Number(row.valueCents),count:Number(row.count)};});
 if(new Set(rows.map(r=>r.valueCents)).size!==rows.length)throw new ApiError(400,'একই নোট একবার দিন।');
 const loose=input.closingLooseCents??0;if(typeof loose!=='number'||!Number.isSafeInteger(loose)||loose<0||loose>10000000000)throw new ApiError(400,'খুচরা টাকার পরিমাণ সঠিক নয়।');
 if(rows.reduce((n,r)=>n+r.valueCents*r.count,loose)!==countedCents)throw new ApiError(400,'নোট ও খুচরা টাকার যোগফল গণনা করা ক্যাশের সমান হতে হবে।');
 return {...result,closingDenominations:rows.sort((a,b)=>b.valueCents-a.valueCents),closingLooseCents:loose};
}
