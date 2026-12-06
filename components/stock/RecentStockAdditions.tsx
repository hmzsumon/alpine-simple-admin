import type {StockView} from '@/types/simpleStock';
import {stockCategories,stockCodes} from '@/utils/stockCategories';
import {stockEntryName,stockUnitLabel} from '@/utils/stockEntry';

export default function RecentStockAdditions({data}:{data:StockView}){
 const index=stockCategories(data),events=data.history.filter(event=>event.kind==='receive'),entries=events.flatMap(event=>event.entries.map((entry,i)=>({event,entry,key:event._id+'-'+i,row:data.rows.find(row=>row.menuId===entry.menuId),pool:data.pools.find(pool=>pool.id===entry.menuId)})));
 return <section className="stock-recent-additions" aria-label="New stock added"><div className="stock-cart-heading"><h4>New stock added</h4><span>Saved entries · {data.date}</span></div><div className="stock-entry-table"><table><thead><tr><th>Time</th><th>Code</th><th>Name</th><th>Quantity</th><th>Added by</th></tr></thead><tbody>{entries.map(({event,entry,key,row,pool})=><tr key={key}><td>{new Date(event.at).toLocaleTimeString('en-GB',{timeZone:'Asia/Dhaka',hour:'2-digit',minute:'2-digit'})}</td><td>{stockCodes(index,{menuId:entry.menuId,code:row?.code})||'—'}</td><td><strong>{row?stockEntryName(row):pool?.name||'Removed stock item'}</strong>{event.note&&<small>{event.note}</small>}</td><td>{entry.quantity} {stockUnitLabel(entry.unit||pool?.sourceUnit||row?.unit||pool?.unit||'')}</td><td>{event.actor}</td></tr>)}</tbody></table>{!entries.length&&<p className="stock-empty">No new stock has been saved today.</p>}</div></section>;
}
