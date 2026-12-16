/* ── Component: AdminSidebar ────────────────────────────────────────────── */
"use client";

/* ────────── imports ────────── */
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect,useState,type MouseEvent} from "react";
import { useAdminContext } from "@/context/AdminContext";
import {
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  PanelLeftClose,
  PanelLeftOpen,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { canAccessPath } from "@/config/access";
import { LogOut } from "lucide-react";
import { sidebarNavigation,type NavigationItem } from "@/config/admin";
import './sidebar.css';

export default function AdminSidebar() {
  const router=useRouter();
  const { user, logout } = useAuth();
  /* ────────── workspace state ────────── */
  const { page, drawer, active, navigate, sidebarCollapsed, toggleSidebar } = useAdminContext();
  const sidebarAction = sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar";
  const sectionForPage=sidebarNavigation.find(n=>'children'in n&&n.children.some(child=>child.name===page||(child.name==='Sales Reports'&&page==='Order history')))?.name;
  const [open,setOpen]=useState<Record<string,boolean>>(()=>sectionForPage?{[sectionForPage]:true}:{});
  useEffect(()=>{if(sectionForPage)setOpen(current=>current[sectionForPage]?current:{...current,[sectionForPage]:true});},[sectionForPage]);

  // Leave modified clicks to the browser so new tabs preserve native link behavior.
  function follow(event: MouseEvent<HTMLAnchorElement>, name: string) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(name);
  }
  function link(n:NavigationItem){
    const selected=page===n.name||(n.name==='Sales Reports'&&page==='Order history');
    return <Link href={n.href} prefetch={false} onMouseEnter={()=>router.prefetch(n.href)} onFocus={()=>router.prefetch(n.href)} key={n.name} title={n.name} aria-label={n.name} className={selected?'selected':''} aria-current={selected?'page':undefined} onClick={event=>follow(event,n.name)}><n.icon size={19}/><span className="nav-item-label">{n.name}</span>{n.name==='Sales Reports'&&<span className="nav-count" aria-label={active.length+' active orders'}>{active.length}</span>}</Link>;
  }

  return (
    <aside id="workspace-sidebar" className={`sidebar ${drawer ? "open" : ""}`}>
      <a className="brand" href="/" aria-label="Alpine home">
        <img className="admin-brand-image" src="/alpine-brand.png" alt="Alpine Restaurant" width={44} height={44} />
        <span>
          ALPINE<small>RESTAURANT</small>
        </span>
      </a>
      <button type="button" className="sidebar-nav-toggle" aria-label={sidebarAction}
        title={sidebarAction} aria-expanded={!sidebarCollapsed} aria-controls="workspace-sidebar" onClick={toggleSidebar}>
        {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        <span>{sidebarAction}</span>
      </button>
      <div className="location">
        <span className="location-icon">
          <UtensilsCrossed size={17} />
        </span>
        <div>
          Chowhatta, Sylhet<small>Main branch</small>
        </div>
        <ChevronDown size={14} />
      </div>
      <p className="nav-label">WORKSPACE</p>
      <nav aria-label="Workspace navigation">
        {sidebarNavigation.map(n=>{
          if(!('children'in n))return canAccessPath(user,n.href)?link(n):null;
          const children=n.children.filter(child=>canAccessPath(user,child.href));
          if(!children.length)return null;
          const expanded=!!open[n.name],id='sidebar-section-'+n.name.toLowerCase().replaceAll(' ','-');
          return <div className="sidebar-nav-group" key={n.name}><button type="button" className={'sidebar-group-toggle'+(sectionForPage===n.name?' selected':'')} aria-label={n.name} title={n.name} aria-expanded={expanded} aria-controls={id} onClick={()=>{if(sidebarCollapsed)toggleSidebar();setOpen(current=>({...current,[n.name]:sidebarCollapsed||!expanded}));}}><n.icon size={19}/><span className="nav-item-label">{n.name}</span><ChevronDown className="sidebar-group-chevron" size={14}/></button><div id={id} className="sidebar-submenu" hidden={!expanded}>{children.map(link)}</div></div>;
        })}
      </nav>
      <div className="sidebar-note">
        <span className="signal" /> ALPINE SIMPLE · LOCAL
        <p>
          Simple order and cash accounting.
          <br />
          Separate local database.
        </p>
        <Link href="/guide/quick-start" onClick={event=>follow(event,"User guide")}>Quick start <ArrowUpRight size={15}/></Link>
      </div>
      <Link
        href="/guide"
        className="help-link"
        onClick={event => follow(event,"Guides")}
      >
        <CircleHelp size={18} /> User guide
      </Link>
      <div className="profile">
        <span className="avatar">A</span>
        <div>
          {user.name}
          <small>{user.role}</small>
        </div>
        <button className="icon-button" aria-label="Sign out" onClick={logout}>
          <LogOut size={17} />
        </button>
      </div>
    </aside>
  );
}
