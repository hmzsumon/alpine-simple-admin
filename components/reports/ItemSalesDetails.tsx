'use client';
import {useState} from 'react';import {useSearchParams} from 'next/navigation';import Link from 'next/link';
import {ArrowLeft,ArrowUpRight,ChevronDown,RefreshCw} from 'lucide-react';
import {useItemSalesDetails} from '@/hooks/useItemSalesDetails';
import {itemSalesScope,itemSalesBackHref} from '@/utils/itemSalesDetails';
import {salesPreset} from '@/utils/salesReportFilters';import {dayToday,taka} from '@/utils/cashFormat';
import type {ItemSalesScope,ItemSalesBill} from '@/types/itemSalesDetails';
import './sales-reports.css';import './item-sales-details.css';

const at=(value:string)=>new Date(value).toLocaleString('en-GB',{timeZone:'Asia/Dhaka'});
export default function ItemSalesDetails(){
 const params=useSearchParams(),scope=itemSalesScope(params,{...salesPreset('today',dayToday()),waiterId:'',hallId:''});
 return <ItemDetailContent key={JSON.stringify(scope)} scope={scope} back={itemSalesBackHref(params)}/>;
}
function ItemDetailContent({scope,back}:{scope:ItemSalesScope;back:string}){
 const [offset,setOffset]=useState(0),[expanded,setExpanded]=useState<Record<string,boolean>>({}),report=useItemSalesDetails(scope,offset),{data,busy,error}=report;
 if(!report.allowed)return <section className="panel sales-empty">You do not have permission to view item bill records.</section>;
 return <div className="sales-reports-page item-sales-details">
  <Link className="secondary item-sales-back" href={back}><ArrowLeft size={16}/>Back to Sales Reports</Link>
  <header className="item-sales-heading"><div><span>ITEM SALES · BILL RECORDS</span><h1>{data?.title||scope.name||'Item sales details'}</h1><p>{data?.code?'Code '+data.code+' · ':''}{data?.stationName||scope.itemCategory||'Item sales'} · {scope.from} {scope.fromTime} — {scope.to} {scope.toTime} · Bangladesh time</p><p>{data?data.filters.waiterName+' · '+data.filters.hallName:''}</p></div><button className="secondary" disabled={busy} onClick={report.refresh}><RefreshCw size={16}/>Refresh</button></header>
  <div className="sales-status-slot" aria-live="polite">{error&&<p className="simple-error" role="alert" title={error}>{error} <button className="text-button" disabled={busy} onClick={report.refresh}>Retry</button></p>}</div>
  {!data?<section className="panel sales-empty" role="status">{error?'Item bill records are unavailable. Please retry.':'Loading item bill records…'}</section>:<div aria-busy={busy}>
   <div className="item-sales-summary">{[{label:'Bills',value:String(data.totals.orders)},{label:'Quantity sold',value:String(data.totals.quantity)},{label:'Item gross',value:taka(data.totals.gross)},{label:'Item discount',value:taka(data.totals.discount)},{label:'Net item sales',value:taka(data.totals.net)}].map(metric=><article className="panel" key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong></article>)}</div>
   <p className="sales-report-note">Item amounts match the selected report row, excluding packing and including its allocated invoice discount. Bill records show the whole bill. Cancelled bills and unfinished bookings are excluded.</p>
   <section className="panel item-sales-bills"><div className="table-scroll"><table className="sales-report-table"><thead><tr><th>Bill / time</th><th>Waiter / bill staff</th><th>Counter / hall</th><th className="num">Item qty</th><th className="num">Item gross</th><th className="num">Item discount</th><th className="num">Net item sales</th><th>Bill record</th></tr></thead><tbody>{data.rows.map(row=><ItemBillRows key={row.id} row={row} expanded={!!expanded[row.id]} toggle={()=>setExpanded(current=>({...current,[row.id]:!current[row.id]}))}/>)}</tbody></table></div>
    {!data.rows.length&&<p className="sales-empty">No bills contain this item in the selected period and filters.</p>}
    <footer className="sales-pagination"><span>{data.totalRecords?`${offset+1}–${Math.min(offset+data.rows.length,data.totalRecords)} of ${data.totalRecords} bills`:'0 bills'}</span><div><button className="secondary" disabled={busy||offset===0} onClick={()=>setOffset(Math.max(0,offset-50))}>Previous</button><button className="secondary" disabled={busy||offset+50>=data.totalRecords} onClick={()=>setOffset(offset+50)}>Next</button></div></footer>
   </section>
  </div>}
 </div>;
}
function ItemBillRows({row,expanded,toggle}:{row:ItemSalesBill;expanded:boolean;toggle:()=>void}){
 return <><tr><td><strong>{row.bill}</strong><small className="item-note">{at(row.at)}</small><small className="item-note">{row.status}</small></td><td><strong>Waiter: {row.waiter||'Not recorded'}</strong><small className="item-note">Entered by: {row.enteredBy||'Not recorded'}</small><small className="item-note">Collected by: {row.collectedBy.join(', ')||'Not collected'}</small></td><td>{row.counter}<small className="item-note">{row.hall} · {row.table||'No table'}</small></td><td className="num strong">{row.itemQuantity}</td><td className="num">{taka(row.itemGross)}</td><td className="num">{taka(row.itemDiscount)}</td><td className="num strong">{taka(row.itemNet)}</td><td><button type="button" className="sales-drilldown" aria-expanded={expanded} aria-controls={'item-bill-'+row.id} onClick={toggle}>View bill <ChevronDown size={14}/></button></td></tr>
  {expanded&&<tr id={'item-bill-'+row.id} className="item-sales-bill-expanded"><td colSpan={8}><div className="item-sales-bill-totals"><strong>Bill total: {taka(row.billSales)}</strong><span>Collected: {taka(row.billCollected)}</span><span>Due: {taka(row.billDue)}</span><Link href={'/orders/'+encodeURIComponent(row.id)} className="sales-drilldown">Open order record <ArrowUpRight size={14}/></Link></div><table aria-label={'Bill record '+row.bill}><thead><tr><th>Bill item</th><th className="num">Qty</th><th className="num">Unit price</th><th className="num">Gross amount</th></tr></thead><tbody>{row.items.map((line,index)=><tr key={index} className={line.selected?'item-sales-selected-line':''}><td>{line.name}{line.nameBn&&<small className="item-note">{line.nameBn}</small>}{line.selected&&<small className="item-note">Selected report item</small>}</td><td className="num">{line.quantity}</td><td className="num">{taka(line.price)}</td><td className="num">{taka(line.amount)}</td></tr>)}</tbody></table><p>Line amounts are before bill-level discount and packing. This bill record is read-only.</p></td></tr>}
 </>;
}
