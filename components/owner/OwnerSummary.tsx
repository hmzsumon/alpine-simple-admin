import {ArrowDownLeft,Clock3,ReceiptText,ShoppingBag} from "lucide-react";import type {OwnerOverviewData} from "@/types/ownerOverview";import {ownerMoney,ownerNumber} from "@/utils/ownerMobile";
export default function OwnerSummary({data}:{data?:OwnerOverviewData}){
 const totals=data?.totals;
 return <section aria-label="বিক্রি ও পেমেন্ট" className="om-summary">
  <article className="om-sales"><div className="om-card-label"><span>মোট বিক্রি</span><ReceiptText size={19} aria-hidden="true"/></div><strong>{totals?ownerMoney(totals.sales):<span className="om-placeholder">—</span>}</strong><p>ডিসকাউন্টের পর · প্যাকিংসহ</p><div className="om-sales-facts"><span><ReceiptText size={14}/>{totals?ownerNumber(totals.orders):"—"}টি বিল</span><span><ShoppingBag size={14}/>{totals?ownerNumber(totals.quantity):"—"}টি আইটেম</span></div></article>
  <article className="om-mini om-collected"><div className="om-card-label"><span>পেমেন্ট সংগ্রহ</span><ArrowDownLeft size={17}/></div><strong>{totals?ownerMoney(totals.collected):"—"}</strong><p>ক্যাশ ও ডিজিটাল</p></article>
  <article className="om-mini om-due"><div className="om-card-label"><span>বকেয়া বিল</span><Clock3 size={17}/></div><strong>{totals?ownerMoney(totals.due):"—"}</strong><p>এখনও সংগ্রহ বাকি</p></article>
 </section>;
}
