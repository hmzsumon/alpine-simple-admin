'use client';
import {useState} from 'react';
import type {StockRow,StockView} from '@/types/simpleStock';
import {stockCategories,stockCategoryMatches,stockCodes} from '@/utils/stockCategories';
import {stockEntryName,stockEntryQuantity,stockUnitLabel} from '@/utils/stockEntry';
import SearchableSelect from '@/components/ui/SearchableSelect';
import StockUnitSelect from './StockUnitSelect';
import StockCategorySelect from './StockCategorySelect';
import StockQuantityEntry from './StockQuantityEntry';
import RecentStockAdditions from './RecentStockAdditions';
const names:Record<string,string>={configure:'Track a stock item',opening:'Opening stock',receive:'Add stock',waste:'Record waste',close:'Daily stock closing',reset:'Reset all stock to zero'};
type Props={inline?:boolean;onClosingPrint?:()=>void;data:StockView;kind:string;row?:StockRow;initialCategory:string;busy:boolean;pending:boolean;error:string;close:()=>void;command:(input:Record<string,unknown>,retry?:boolean)=>Promise<boolean>};
export default function StockEditor({data:d,kind,row,initialCategory,busy,pending,error,close,command,onClosingPrint,inline=false}:Props){
 const index=stockCategories(d),[category,setCategory]=useState(initialCategory),[search,setSearch]=useState(row?stockEntryName(row):''),[selected,setSelected]=useState(row?.menuId||''),[quantity,setQuantity]=useState(''),[unit,setUnit]=useState('হাফ পিস'),[note,setNote]=useState('');
 const [values,setValues]=useState<Record<string,string>>(()=>kind==='opening'?Object.fromEntries(d.rows.filter(r=>r.opening>0).map(r=>[r.menuId,String(r.opening)])):{}),[validation,setValidation]=useState(''),[notice,setNotice]=useState(''),[composingDirty,setComposingDirty]=useState(false),[printAfter,setPrintAfter]=useState(false),[confirmReset,setConfirmReset]=useState(false),[resetPreview,setResetPreview]=useState(()=>({salesRevision:d.salesRevision,rows:d.rows.map(r=>({...r}))}));
 const batch=kind==='opening'||kind==='receive',entered=d.rows.filter(r=>Number(values[r.menuId])>0),invalid=Object.values(values).some(value=>stockEntryQuantity(value,kind==='opening')===null),choices=kind==='configure'?d.menu.filter(m=>stockCategoryMatches(index,m.id,category,true)):d.rows.filter(r=>stockCategoryMatches(index,r.menuId,category));
 function completed(){
  if(kind==='close'&&printAfter)onClosingPrint?.();
  if(kind==='receive'){setValues({});setNote('');setValidation('');setNotice('Stock added successfully. The saved entries are shown below.');return;}
  close();
 }
 async function submit(){
  if(busy||pending)return;
  if(batch&&composingDirty){setValidation('Click Add to list for the selected item before saving, or clear the item search.');return;}
  if(batch&&(invalid||kind==='receive'&&!entered.length)){setValidation('Add at least one valid quantity. Use no more than 3 decimal places.');return;}
  // Keep quantities from every selected category in the same durable request.
  const entries=kind==='opening'?d.rows.map(r=>({menuId:r.menuId,quantity:Number(values[r.menuId]||0)})):kind==='receive'?entered.map(r=>({menuId:r.menuId,quantity:Number(values[r.menuId])})):kind==='close'||kind==='reset'?[]:kind==='configure'?[{menuId:selected,enabled:true,unit}]:[{menuId:selected,quantity:Number(quantity)}];
  if(await command({action:kind,entries,note,...(kind==='reset'?{confirmReset,clearHistory:true,salesRevision:resetPreview.salesRevision,expectedBalances:resetPreview.rows.map(r=>({menuId:r.menuId,balance:r.balance,unit:r.unit}))}:{})}))completed();
 }
 return <div className={inline?'stock-page-editor':'stock-backdrop'} role={inline?undefined:'presentation'}><section className={inline?'panel stock-entry-page':'stock-dialog'+(batch?' stock-dialog-wide':'')} role={inline?'region':'dialog'} aria-modal={inline?undefined:true} aria-label={names[kind]}>
  <div className="stock-dialog-heading"><h3>{names[kind]}</h3><button type="button" className="secondary" disabled={busy} onClick={close}>{inline?'View Stock Reports':'Close'}</button></div>
  {(error||validation)&&<p role="alert" className="stock-error">{validation||error}</p>}{notice&&<p className="stock-success" role="status">{notice}</p>}
  {pending&&<p className="stock-notice">The previous save is not confirmed yet. Retry the same request to avoid adding stock twice. <button type="button" className="primary" disabled={busy} onClick={async()=>{if(await command({},true))completed();}}>Retry save</button></p>}
  <form onSubmit={e=>{e.preventDefault();void submit();}}><fieldset disabled={busy||pending}>
   {batch?<StockQuantityEntry rows={d.rows} index={index} category={category} changeCategory={setCategory} search={search} setSearch={setSearch} values={values} change={(id,value)=>{setValues(current=>({...current,[id]:value}));setValidation('');setNotice('');}} remove={id=>{setValues(current=>{const next={...current};delete next[id];return next;});setValidation('');setNotice('');}} opening={kind==='opening'} focusId={row?.menuId||''} onDraftChange={setComposingDirty}/>:kind==='reset'?<>
    <p>Opening stock, additions, sales, waste, adjustments and balances will all become zero. Previous stock history and closing snapshots will be cleared. Items, groups and recipes remain available. New sales will reduce stock again.</p>
    <div className="stock-reset-review"><table><thead><tr><th>Stock group</th><th>Current balance</th><th>Unit</th></tr></thead><tbody>{resetPreview.rows.map(r=><tr key={r.menuId}><td>{stockCodes(index,r)} · {stockEntryName(r)}</td><td>{r.balance}</td><td>{stockUnitLabel(r.unit)}</td></tr>)}</tbody></table></div>
    <button type="button" className="secondary" onClick={()=>{setResetPreview({salesRevision:d.salesRevision,rows:d.rows.map(r=>({...r}))});setConfirmReset(false);}}>Refresh quantities</button><label className="stock-check"><input type="checkbox" required checked={confirmReset} onChange={e=>setConfirmReset(e.target.checked)}/>Reset every stock quantity to zero and clear stock history</label>
   </>:kind==='close'?<p>Save a closing snapshot using the current sales and waste. Orders and sales will continue normally.</p>:<>
    <StockCategorySelect index={index} value={category} onChange={value=>{setCategory(value);setSelected('');}} label="Category"/>
    <label>Item<SearchableSelect required value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose a stock item</option>{choices.map(item=><option key={'menuId'in item?item.menuId:item.id} value={'menuId'in item?item.menuId:item.id}>{'menuId'in item?stockCodes(index,item):item.code} · {stockEntryName(item)}</option>)}</SearchableSelect></label>
    {kind==='configure'?<label>Unit<StockUnitSelect english value={unit} onChange={setUnit}/></label>:<label>Quantity<input required type="number" min="0.001" max="1000000" step="0.001" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>}
   </>}
   {batch&&invalid&&<p className="stock-error" role="alert">Enter a quantity between {kind==='opening'?'0':'0.001'} and 1,000,000 with no more than 3 decimal places.</p>}
   <label>{kind==='waste'?'Reason for waste':kind==='reset'?'Reason for reset':'Note (optional)'}<textarea required={kind==='waste'||kind==='reset'} maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/></label>
   {kind==='close'&&<label className="stock-check"><input type="checkbox" checked={printAfter} onChange={e=>setPrintAfter(e.target.checked)}/>Print an A4 report after saving the closing</label>}
   <div className="stock-tools stock-editor-actions"><button type="button" className="secondary" onClick={close}>{inline?'View Stock Reports':'Close'}</button><button data-stock-save="true" className="primary" type="submit" disabled={batch&&(invalid||kind==='receive'&&!entered.length)}>{busy?'Saving…':kind==='receive'?'Save stock ('+entered.length+' item'+(entered.length===1?'':'s')+')':kind==='opening'?'Save opening stock':'Save'}</button></div>
  </fieldset></form>
  {kind==='receive'&&<RecentStockAdditions data={d}/>}
 </section></div>;
}
