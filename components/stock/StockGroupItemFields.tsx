'use client';
import {stockUnitLabel} from '@/utils/stockEntry';

const servings=[['Half','1'],['Full','2'],['Portion','3'],['Plate','4'],['Quarter','0.5']];
type Props={half:boolean;dish:boolean;unit:string;quantity:string;price:string;onQuantity:(value:string)=>void;onPrice:(value:string)=>void};
export default function StockGroupItemFields({half,dish,unit,quantity,price,onQuantity,onPrice}:Props){
 return <div className="stock-group-quantity">{dish?<>
  <label>Price per half (BDT)<input aria-label="Group item price per half (BDT)" required type="number" min="0.01" max="1000000" step="0.01" value={price} onChange={e=>onPrice(e.target.value)}/></label>
  <p>Dish selling value ÷ price per half. BDT 100 ÷ 50 deducts 2 halves.</p>
 </>:<>
  {half&&<label>Serving size<select aria-label="Group item serving size" value={servings.some(([,value])=>Number(value)===Number(quantity))?String(Number(quantity)):'custom'} onChange={e=>onQuantity(e.target.value==='custom'?'':e.target.value)}>{servings.map(([label,value])=><option value={value} key={value}>{label} = {value} half pieces</option>)}<option value="custom">Custom quantity</option></select></label>}
  <label>Stock used per item ({stockUnitLabel(unit)})<input aria-label="Stock used per item" required type="number" min="0.001" max="1000000" step="0.001" value={quantity} onChange={e=>onQuantity(e.target.value)}/></label>
 </>}</div>;
}
