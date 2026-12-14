'use client';
import Link from 'next/link';
import {Plus,Tags,Pencil,Trash2} from 'lucide-react';
import {useAdminContext} from '@/context/AdminContext';
import {useAuth} from '@/providers/AuthProvider';
import {confirmAction} from '@/lib/feedback';
import {sameCategory,UNCATEGORIZED} from '@/utils/categoryItems';
import '@/components/stations/stations.css';

export default function CategoryLibrary(){
 const {data,categories,mode,busy,save,setNotice,setModal,setCategory,category}=useAdminContext(),{can}=useAuth();
 const names=categories.filter(name=>!sameCategory(name,UNCATEGORIZED)).sort((a,b)=>a.localeCompare(b,'bn'));
 const disabled=mode!=='database'||busy||!can('menu:manage'),uncategorized=data.menu.filter(item=>sameCategory(item.category,UNCATEGORIZED)).length;
 return <div className="station-workspace">
  <section className="panel station-library-header"><div><span className="station-eyebrow">MENU ORGANISATION</span><h2>Categories</h2><p>Create, edit and delete categories. Open a category to add, remove or transfer menu items.</p></div><div className="station-actions"><Link className="secondary" href={'/categories/'+UNCATEGORIZED}>Uncategorized items · {uncategorized}</Link>{can('menu:manage')&&<button className="primary" disabled={disabled} onClick={()=>setModal('category')}><Plus size={16}/>Create category</button>}</div></section>
  <section className="station-library" aria-label="Category list">{names.map(name=>{
   const count=data.menu.filter(item=>sameCategory(item.category,name)).length,href='/categories/'+encodeURIComponent(name);
   return <article className="panel station-card" key={name}><div className="station-card-heading"><Tags size={21}/><div><h3>{name}</h3><p>{count} assigned item{count===1?'':'s'}</p></div></div><div className="station-actions"><Link className="primary" href={href}>Open items</Link>{can('menu:manage')&&<><Link className="secondary" href={href} aria-label={'Edit '+name}><Pencil size={14}/>Edit</Link><button className="secondary" disabled={disabled} aria-label={'Delete '+name} onClick={async()=>{
    if(count){setNotice('Remove or transfer the assigned items before deleting this category.');return;}
    if(!await confirmAction('Delete '+name+' category?'))return;
    if(await save({...data,categories:categories.filter(value=>!sameCategory(value,name))})){if(sameCategory(category,name))setCategory('All categories');setNotice('Category deleted.');}
   }}><Trash2 size={14}/>Delete</button></>}</div></article>;
  })}</section>
  {!names.length&&<section className="panel station-empty">{mode==='loading'?'Loading categories…':'Create your first category, then open it to add menu items.'}</section>}
 </div>;
}
