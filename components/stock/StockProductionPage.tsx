'use client';
import {useRouter} from 'next/navigation';
import {useSimpleStock} from '@/hooks/useSimpleStock';
import StockEditor from './StockEditor';
import './stock.css';

export default function StockProductionPage(){
 const stock=useSimpleStock(),router=useRouter(),data=stock.data;
 return <div className="simple-stock">
  <section className="panel stock-header"><div><h1>Production</h1><p>Add stock by code or name. Enter the quantity, add it to the list and save.</p></div><button type="button" className="secondary" disabled={stock.busy} onClick={()=>void stock.refresh()}>Refresh stock</button></section>
  {!data?<section className="panel" role="status">{stock.error||'Loading production stock…'}</section>:<StockEditor inline key={data.date+'-'+data.measureVersion} kind="receive" data={data} initialCategory="" busy={stock.busy} pending={!!stock.pending} error={stock.error} command={stock.command} close={()=>router.push('/stock')}/>}
 </div>;
}
