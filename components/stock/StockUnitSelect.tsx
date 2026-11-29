'use client';
import SearchableSelect from '@/components/ui/SearchableSelect';
/* QX: changing the label never converts existing balances or recipe quantities. */
export const STOCK_UNITS=['হাফ','ফুল','কোয়ার্টার','পোরশন','পিস','প্লেট','বাটি','কাপ','গ্লাস','বোতল','বক্স','প্যাকেট','কেজি','গ্রাম','লিটার','মিলিলিটার'];
export default function StockUnitSelect({value,onChange,label='স্টকের ইউনিট'}:{value:string;onChange:(unit:string)=>void;label?:string}){return <SearchableSelect aria-label={label} required value={value} onChange={e=>onChange(e.target.value)}>{!STOCK_UNITS.includes(value)&&value&&<option value={value}>{value} (আগের একক)</option>}{STOCK_UNITS.map(unit=><option key={unit} value={unit}>{unit}</option>)}</SearchableSelect>;}
