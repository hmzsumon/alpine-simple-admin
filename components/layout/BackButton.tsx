'use client';
/* ── Only navigate back through pages visited inside this signed-in workspace. ── */
import {useEffect,useRef,useState} from 'react';import {usePathname,useRouter,useSearchParams} from 'next/navigation';import {ArrowLeft} from 'lucide-react';
export default function BackButton(){
 const pathname=usePathname(),params=useSearchParams(),router=useRouter(),url=pathname+(params.toString()?'?'+params.toString():''),visits=useRef<string[]>([]),[hasPrevious,setHasPrevious]=useState(false);
 useEffect(()=>{const rows=visits.current;if(rows.at(-1)!==url){if(rows.at(-2)===url)rows.pop();else rows.push(url);if(rows.length>100)rows.shift();}setHasPrevious(rows.length>1);},[url]);
 const parent=pathname.split('/').filter(Boolean).length>1?'/'+pathname.split('/').filter(Boolean)[0]:'/dashboard';
 return <button type="button" className="workspace-back-button" aria-label="Go back" title="Go back" disabled={!hasPrevious&&pathname===parent} onClick={()=>hasPrevious?router.back():router.push(parent)}><ArrowLeft size={17}/><span>Back</span></button>;
}
