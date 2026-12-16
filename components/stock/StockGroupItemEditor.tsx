'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {StockPool,StockRecipe,StockView} from '@/types/simpleStock';
import {isDishItem} from '@/utils/orderPricing';
import {stockUnitLabel} from '@/utils/stockEntry';
import StockGroupItemFields from './StockGroupItemFields';

export type GroupItemEdit={item:StockView['menu'][number];component:StockRecipe['components'][number];suggestedPrice?:number};
type Props={pool:StockPool;editing:GroupItemEdit;disabled:boolean;busy:boolean;pending:boolean;error:string;command:(input:Record<string,unknown>)=>Promise<boolean>;retry:()=>Promise<boolean>;close:(saved?:boolean)=>void};
export default function StockGroupItemEditor({pool,editing,disabled,busy,pending,error,command,retry,close}:Props){
 const {item,component}=editing,[quantity,setQuantity]=useState(String(component.quantity)),[price,setPrice]=useState(String(component.pricePerHalf??editing.suggestedPrice??''));
 const dialog=useRef<HTMLElement>(null),half=pool.kind==='food'&&pool.unit==='হাফ পিস',dish=half&&isDishItem(item);
 useEffect(()=>{dialog.current?.querySelector<HTMLElement>('input,select')?.focus({preventScroll:true});},[]);
 return createPortal(<div className="simple-stock stock-backdrop stock-group-item-backdrop" onKeyDown={e=>{
  e.stopPropagation();
  if(e.key==='Escape'&&!busy){e.preventDefault();close();}
  if(e.key==='Tab'){
   const controls=[...e.currentTarget.querySelectorAll<HTMLElement>('button,input,select')].filter(node=>!node.matches(':disabled')&&node.getClientRects().length),first=controls[0],last=controls.at(-1);
   if(!controls.length){e.preventDefault();return;}
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  }
 }}><section ref={dialog} className="stock-dialog stock-group-item-editor" role="dialog" aria-modal="true" aria-labelledby="stock-group-edit-heading">
  <div className="stock-dialog-heading"><h3 id="stock-group-edit-heading">Edit stock used per sale</h3><button type="button" className="secondary" disabled={busy} onClick={()=>close()}>Close</button></div>
  <p><strong>{item.code?item.code+' · ':''}{item.name}</strong>{item.nameBn&&<small>{item.nameBn}</small>}</p>
  <p>{pool.name} · {stockUnitLabel(pool.unit)}</p>
  {error&&<p className="stock-error" role="alert">{error}</p>}
  {pending&&<button type="button" className="primary" disabled={busy} onClick={async()=>{if(await retry())close(true);}}>Retry saved request</button>}
  <form onSubmit={async e=>{
   e.preventDefault();
   if(await command({action:'group-item',operation:'update',poolId:pool.id,menuId:item.id,entries:[],quantity:Number(quantity),...(dish?{pricePerHalf:Number(price)}:{}),expectedComponent:{quantity:component.quantity,...(component.pricePerHalf===undefined?{}:{pricePerHalf:component.pricePerHalf})},note:'Edited item stock rule: '+pool.name}))close(true);
  }}><fieldset disabled={disabled}>
   <StockGroupItemFields half={half} dish={dish} unit={pool.unit} quantity={quantity} price={price} onQuantity={setQuantity} onPrice={setPrice}/>
   <p>Changes apply to today’s stock deductions. Other ingredient and packaging rules stay in place.</p>
   <div className="stock-tools stock-editor-actions"><button type="button" className="secondary" onClick={()=>close()}>Cancel</button><button className="primary">Save changes</button></div>
  </fieldset></form>
 </section></div>,document.body);
}
