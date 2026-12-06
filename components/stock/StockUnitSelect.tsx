'use client';
import {stockUnitLabel} from '@/utils/stockEntry';
/* ── Production units; serving sizes are chosen separately in each sale rule. ── */
export const STOCK_UNITS=['হাফ পিস','পিস','বাটি','কাপ','গ্লাস','বোতল','বক্স','প্যাকেট','কেজি','গ্রাম','লিটার','মিলিলিটার'];
export default function StockUnitSelect({value,onChange,label='স্টকের ইউনিট',disabled=false,english=false}:{value:string;onChange:(unit:string)=>void;label?:string;disabled?:boolean;english?:boolean}){return <select aria-label={english?'Stock unit':label} required disabled={disabled} value={value} onChange={e=>onChange(e.target.value)}>{!STOCK_UNITS.includes(value)&&value&&<option value={value}>{english?stockUnitLabel(value)+' (existing unit)':value+' (আগের একক)'}</option>}{STOCK_UNITS.map(unit=><option key={unit} value={unit}>{english?stockUnitLabel(unit):unit}</option>)}</select>;}
