'use client';
import {useEffect,useRef,useState} from 'react';
import type {StockView} from '@/types/simpleStock';
import {stockGroupItems} from '@/utils/stockGroupItems';
import {stockUnitLabel} from '@/utils/stockEntry';
import {servingForName} from '@/utils/stockServing';
import {isDishItem} from '@/utils/orderPricing';
import {suggestHalfPrice} from '@/utils/stockDishPrice';
import StockGroupItemFields from './StockGroupItemFields';
import StockGroupItemEditor,{type GroupItemEdit} from './StockGroupItemEditor';

type Props={data:StockView;poolId:string;disabled:boolean;busy:boolean;pending:boolean;error:string;retry:()=>Promise<boolean>;command:(input:Record<string,unknown>)=>Promise<boolean>;close:()=>void};
const normalize=(value:string)=>value.normalize('NFKC').replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d))).trim().toLowerCase();

export default function StockGroupItems({data,poolId,disabled,busy,pending,error,retry,command,close}:Props){
 const [category,setCategory]=useState(''),[search,setSearch]=useState(''),[selected,setSelected]=useState(''),[quantity,setQuantity]=useState('1'),[price,setPrice]=useState(''),[removing,setRemoving]=useState(''),[notice,setNotice]=useState('');
 const [editing,setEditing]=useState<GroupItemEdit|null>(null);
 const heading=useRef<HTMLHeadingElement>(null),backdrop=useRef<HTMLDivElement>(null),editButton=useRef<HTMLButtonElement|null>(null);
 useEffect(()=>{backdrop.current?.toggleAttribute('inert',!!editing);},[editing]);
 const closeEditing=(saved=false)=>{if(saved&&editing)setNotice(editing.item.name+' stock rule updated.');setEditing(null);requestAnimationFrame(()=>{if(editButton.current?.isConnected)editButton.current.focus({preventScroll:true});});};
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;heading.current?.focus();return()=>{if(previous?.isConnected)previous.focus();};},[]);
 const pool=data.pools.find(p=>p.id===poolId&&!p.deleted);
 if(!pool)return <div className="stock-backdrop"><section className="stock-dialog" role="dialog" aria-modal="true" aria-label="Manage stock group items"><p>This stock group is no longer available.</p><button className="secondary" onClick={close}>Close</button></section></div>;
 const members=stockGroupItems(data,pool),assigned=new Set(members.map(row=>row.item.id));
 const categories=[...new Set(data.menu.map(m=>m.category?.trim()||'Uncategorized'))].sort((a,b)=>a.localeCompare(b));
 const available=data.menu.filter(m=>!assigned.has(m.id)&&(!category||(m.category?.trim()||'Uncategorized')===category)&&normalize(search).split(/\s+/).every(word=>normalize([m.code,m.name,m.nameBn].join(' ')).includes(word))).sort((a,b)=>(a.code||'').localeCompare(b.code||'',undefined,{numeric:true})||a.name.localeCompare(b.name));
 const item=data.menu.find(m=>m.id===selected),half=pool.kind==='food'&&pool.unit==='হাফ পিস',dish=half&&isDishItem(item),canAdd=!!item&&available.some(m=>m.id===selected)&&pool.enabled;
 const choose=(id:string)=>{setSelected(id);const next=data.menu.find(m=>m.id===id);setQuantity(half?String(servingForName((next?.name||'')+' '+(next?.nameBn||''))):'1');setPrice(String(suggestHalfPrice(data.menu,data.recipes,pool.id)??''));setNotice('');};
 const fields={action:'group-item',poolId:pool.id,entries:[]};
 return <><div ref={backdrop} aria-hidden={editing?true:undefined} className="stock-backdrop" onKeyDown={e=>{if(e.key==='Escape'&&!busy){e.stopPropagation();close();}if(e.key==='Tab'){const controls=[...e.currentTarget.querySelectorAll<HTMLElement>('button,input,select,[tabindex="0"]')].filter(node=>!node.matches(':disabled')&&node.getClientRects().length),first=controls[0],last=controls.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===heading.current)){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}><section className="stock-dialog stock-dialog-wide stock-group-items" role="dialog" aria-modal="true" aria-label="Manage stock group items">
  <div className="stock-dialog-heading"><div><h3 ref={heading} tabIndex={-1}>Manage items · {pool.name}</h3><p>{pool.kind==='food'?'Food stock':'Packaging'} · {stockUnitLabel(pool.unit)} · {members.length} linked {members.length===1?'item':'items'}</p></div><button type="button" className="secondary" disabled={busy} onClick={close}>Close</button></div>
  <p>Add a menu item and set how much this group deducts per sale. {pool.kind==='packaging'?'Packaging is deducted only for parcel / Foodpanda items.':''} Changes apply to today’s sales; earlier stock reports keep their rules.</p>
  {error&&<p className="stock-error" role="alert">{error}</p>}
  {pending&&<button type="button" className="primary" disabled={busy} onClick={async()=>{if(await retry()){setNotice('Saved request confirmed. The item list is up to date.');setRemoving('');}}}>Retry saved request</button>}
  <p className="stock-group-result" role="status" aria-live="polite">{notice}</p>
  <fieldset disabled={disabled}>
   <form className="stock-group-add" onSubmit={async e=>{e.preventDefault();if(!canAdd)return;const name=item!.name;if(await command({...fields,operation:'add',menuId:selected,quantity:Number(quantity),...(dish?{pricePerHalf:Number(price)}:{}),note:'Added item to stock group: '+pool.name})){setSelected('');setNotice(name+' added to '+pool.name+'.');}}}>
    <h4>Add an item</h4>{!pool.enabled&&<p>Enable this stock group before adding items. Existing links can still be removed below.</p>}
    <fieldset disabled={!pool.enabled}>
     <div className="stock-entry-filters"><label>Item category<select aria-label="Item category" value={category} onChange={e=>{setCategory(e.target.value);setSelected('');}}><option value="">All categories</option>{categories.map(name=><option key={name} value={name}>{name}</option>)}</select></label><label>Find by code or name<input aria-label="Find group items by code or name" value={search} onChange={e=>{setSearch(e.target.value);setSelected('');}} placeholder="Item code or name"/></label></div>
     <label>Menu item<select aria-label="Menu item to add" required value={selected} onChange={e=>choose(e.target.value)}><option value="">{available.length?'Choose an item':'No unlinked items match'}</option>{selected&&!available.some(m=>m.id===selected)&&<option value={selected}>Item no longer available</option>}{available.map(m=><option key={m.id} value={m.id}>{m.code?m.code+' · ':''}{m.name}{m.nameBn?' · '+m.nameBn:''}</option>)}</select></label>
     {item&&<StockGroupItemFields half={half} dish={dish} unit={pool.unit} quantity={quantity} price={price} onQuantity={setQuantity} onPrice={setPrice}/>}
     <button className="primary" disabled={!canAdd}>Add item</button>
    </fieldset>
   </form>
   <h4>Items in this group ({members.length})</h4>
   <div className="stock-entry-table"><table><thead><tr><th>Code</th><th>Menu item</th><th>Stock used per sale</th><th>Action</th></tr></thead><tbody>{members.map(({item:member,component,unavailable})=><tr key={member.id} data-menu-id={member.id}><td>{member.code||'—'}</td><td><strong>{member.name}</strong>{member.nameBn&&<small>{member.nameBn}</small>}{unavailable&&<small>{member.id}</small>}</td><td>{component.pricePerHalf?'Dish value ÷ BDT '+component.pricePerHalf+' per half':component.quantity+' '+stockUnitLabel(pool.unit)}</td><td><div className="stock-group-row-actions"><button type="button" className="secondary" aria-label={'Edit '+member.name+' stock rule'} onClick={e=>{editButton.current=e.currentTarget;setEditing({item:{...member},component:{...component},suggestedPrice:suggestHalfPrice(data.menu,data.recipes,pool.id)});}}>Edit</button>{removing===member.id?<div className="stock-tools"><span>Remove this link?</span><button type="button" className="secondary stock-delete" onClick={async()=>{if(await command({...fields,operation:'remove',menuId:member.id,expectedComponent:{quantity:component.quantity,...(component.pricePerHalf===undefined?{}:{pricePerHalf:component.pricePerHalf})},note:'Removed item from stock group: '+pool.name})){setRemoving('');setNotice(member.name+' removed from '+pool.name+'.');}}}>Confirm remove</button><button type="button" className="secondary" onClick={()=>setRemoving('')}>Cancel</button></div>:<button type="button" className="secondary stock-delete" aria-label={'Remove '+member.name+' from group'} onClick={()=>setRemoving(member.id)}>Remove</button>}</div></td></tr>)}</tbody></table>{!members.length&&<p className="stock-empty">No items in this group yet. Choose an item above to add it.</p>}</div>
   <p>Removing a link keeps the menu item, stock group, other ingredient rules and packaging rules. This group will stop deducting stock for that item.</p>
  </fieldset>
 </section></div>{editing&&<StockGroupItemEditor key={editing.item.id} pool={pool} editing={editing} disabled={disabled} busy={busy} pending={pending} error={error} command={command} retry={retry} close={closeEditing}/>}</>;
}
