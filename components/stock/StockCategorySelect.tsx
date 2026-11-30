'use client';
import type {StockCategories} from '@/utils/stockCategories';
export default function StockCategorySelect({index,value,onChange,label='ক্যাটাগরি'}:{index:StockCategories;value:string;onChange:(value:string)=>void;label?:string}){
 return <label>{label}<select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}><option value="">সব ক্যাটাগরি</option>{index.options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}
