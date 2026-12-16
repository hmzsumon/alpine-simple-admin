'use client';
import Link from 'next/link';import type {ReactNode} from 'react';
import {itemSalesBackHref} from '@/utils/itemSalesDetails';
export default function ItemSalesLink({href,children,className='item-sales-link',label}:{href:string;children:ReactNode;className?:string;label?:string}){
 return <Link href={href} prefetch={false} className={className+' item-sales-action'} aria-label={label} onClick={event=>{
  if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const query=new URL(href,window.location.origin).searchParams;
  window.history.replaceState(window.history.state,'',itemSalesBackHref(query));
 }}>{children}</Link>;
}
