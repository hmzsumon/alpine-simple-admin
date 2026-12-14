'use client';
import StockServingSelect from './StockServingSelect';
export default function RecipeConsumptionFields({half,dish,quantity,pricePerHalf,onChange}:{half:boolean;dish:boolean;quantity:string;pricePerHalf?:string;onChange:(value:{quantity?:string;pricePerHalf?:string})=>void}){
 if(half&&dish)return <><label>Price per half (BDT)<input aria-label="Price per half (BDT)" required type="number" min="0.01" max="1000000" step="0.01" value={pricePerHalf||''} onChange={e=>onChange({pricePerHalf:e.target.value})}/></label><p>Dish selling price ÷ price per half × quantity sold. BDT 100 ÷ 50 = 2 halves.</p></>;
 return <>{half&&<StockServingSelect quantity={quantity} onChange={quantity=>onChange({quantity})}/>}<label>প্রতি আইটেমে কত কমবে<input required type="number" min="0.001" max="1000000" step="0.001" value={quantity} onChange={e=>onChange({quantity:e.target.value})}/></label></>;
}
