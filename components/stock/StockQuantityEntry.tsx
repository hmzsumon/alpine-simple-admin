'use client';
import {useEffect,useId,useRef,useState} from 'react';
import type {StockRow} from '@/types/simpleStock';
import {stockCodes,type StockCategories} from '@/utils/stockCategories';
import {combineStockQuantity,findStockEntries,stockEntryName,stockEntryQuantity,stockUnitLabel} from '@/utils/stockEntry';
import StockCategorySelect from './StockCategorySelect';

type Props={rows:StockRow[];index:StockCategories;category:string;changeCategory:(value:string)=>void;search:string;setSearch:(value:string)=>void;values:Record<string,string>;change:(id:string,value:string)=>void;remove:(id:string)=>void;opening:boolean;focusId:string;onDraftChange:(dirty:boolean)=>void};
export default function StockQuantityEntry({rows,index,category,changeCategory,search,setSearch,values,change,remove,opening,focusId,onDraftChange}:Props){
 const [selected,setSelected]=useState(focusId),[quantity,setQuantity]=useState('1'),[showChoices,setShowChoices]=useState(false),[active,setActive]=useState(0),[message,setMessage]=useState('');
 const searchInput=useRef<HTMLInputElement>(null),quantityInput=useRef<HTMLInputElement>(null),listId=useId();
 const choices=findStockEntries(rows,index,category,search).slice(0,30),row=rows.find(r=>r.menuId===selected),amount=stockEntryQuantity(quantity),cart=rows.filter(r=>Object.hasOwn(values,r.menuId));
 useEffect(()=>{onDraftChange(!!selected);},[selected,onDraftChange]);
 useEffect(()=>{(focusId?quantityInput:searchInput).current?.focus();},[focusId]);
 function choose(item:StockRow){setSelected(item.menuId);setSearch(stockEntryName(item));setShowChoices(false);setMessage('');quantityInput.current?.focus();quantityInput.current?.select();}
 function add(){
  if(!row||amount===null){setMessage('Choose a stock item and enter a valid quantity.');return;}
  const value=combineStockQuantity(values[row.menuId],amount,opening);
  if(value===null){setMessage('The total quantity cannot exceed 1,000,000.');return;}
  change(row.menuId,value);setMessage(stockEntryName(row)+(opening?' updated in the list.':' added to the list.'));setSelected('');setSearch('');setQuantity('1');setShowChoices(false);searchInput.current?.focus();
 }
 return <div className="stock-order-entry">
  <p>{opening?'Enter the stock available at the start of the day. Sales are deducted automatically.':'Find an item by code or name, enter its quantity and click Add to list. Click Save stock to confirm the additions.'}</p>
  <StockCategorySelect index={index} value={category} onChange={value=>{changeCategory(value);setSelected('');setSearch('');setShowChoices(false);setActive(0);}} label="Category"/>
  <div className="stock-order-fields">
   <label className="stock-item-picker">Code / name<input ref={searchInput} role="combobox" aria-label="Search stock by code or name" aria-expanded={showChoices} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={showChoices&&choices.length?listId+'-'+Math.min(active,choices.length-1):undefined} autoComplete="off" placeholder="Enter item code or name" value={search} onFocus={()=>{setShowChoices(!!search.trim());setActive(0);}} onChange={e=>{setSearch(e.target.value);setSelected('');setShowChoices(true);setActive(0);setMessage('');}} onKeyDown={e=>{
    if(e.nativeEvent.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setShowChoices(true);setActive(current=>Math.max(0,Math.min(choices.length-1,current+(e.key==='ArrowDown'?1:-1))));}
    else if(e.key==='Enter'){e.preventDefault();if(choices.length)choose(choices[Math.min(active,choices.length-1)]);}
    else if(e.key==='Escape'){e.preventDefault();setShowChoices(false);}
   }}/>
    {showChoices&&<div className="stock-picker-results" id={listId} role="listbox" aria-label="Matching stock items">{choices.length?choices.map((item,i)=><button type="button" role="option" id={listId+'-'+i} key={item.menuId} aria-selected={i===Math.min(active,choices.length-1)} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(item)}><span className="stock-result-code">{stockCodes(index,item)||'—'}</span><span><strong>{stockEntryName(item)}</strong><small>Available: {item.balance} {stockUnitLabel(item.unit)}</small></span></button>):<p>No matching stock items. Try another code, name or category.</p>}</div>}
   </label>
   <label>Name<input aria-label="Selected stock item" readOnly value={row?stockEntryName(row):''} placeholder="Choose an item"/></label>
   <label>Quantity{row&&<small>{stockUnitLabel(row.unit)}</small>}<input ref={quantityInput} aria-label="New stock quantity" type="number" inputMode="decimal" min="0.001" max="1000000" step="0.001" value={quantity} onFocus={()=>setShowChoices(false)} onChange={e=>{setQuantity(e.target.value);setMessage('');}} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();add();}}}/></label>
   <button type="button" className="primary stock-entry-add" disabled={!row||amount===null} onClick={add}>{opening&&selected&&Object.hasOwn(values,selected)?'Update list':'Add to list'}</button>
  </div>
  <p className="stock-entry-summary" role="status">{message||'A menu code can belong to several stock groups. Choose the group you are adding stock to.'}</p>
  <div className="stock-cart-heading"><h4>{opening?'Opening stock to save':'Stock to add'}</h4><span>{cart.length} item{cart.length===1?'':'s'}</span></div>
  <div className="stock-entry-table"><table><thead><tr><th>Code</th><th>Name</th><th>Available</th><th>{opening?'Opening quantity':'New quantity'}</th><th>Unit</th><th/></tr></thead><tbody>{cart.map(item=><tr key={item.menuId}><td>{stockCodes(index,item)||'—'}</td><td><strong>{stockEntryName(item)}</strong></td><td className={item.balance<0?'stock-negative':''}>{item.balance}</td><td><input aria-label={'Quantity for '+stockEntryName(item)} type="number" inputMode="decimal" min={opening?'0':'0.001'} max="1000000" step="0.001" value={values[item.menuId]} onChange={e=>change(item.menuId,e.target.value)}/></td><td>{stockUnitLabel(item.unit)}</td><td><button type="button" className="secondary" onClick={()=>remove(item.menuId)} aria-label={'Remove '+stockEntryName(item)}>Remove</button></td></tr>)}</tbody></table>{!cart.length&&<p className="stock-empty">No items in the list. Use the fields above to add stock.</p>}</div>
 </div>;
}
