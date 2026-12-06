/* ── Component: AdminHeader ────────────────────────────────────────────── */
"use client";

/* ────────── imports ────────── */
import { useAdminContext } from "@/context/AdminContext";
import { Bell, ChevronRight, Menu,PanelLeftClose,PanelLeftOpen } from "lucide-react";
import BackButton from './BackButton';
import './back-button.css';

export default function AdminHeader() {
  /* ────────── workspace state ────────── */
  const { page, data, setNotice, setDrawer, active,sidebarCollapsed,toggleSidebar } = useAdminContext();

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <BackButton/>
        <button type="button" className="desktop-sidebar-toggle icon-button" aria-label={sidebarCollapsed?"Expand sidebar":"Collapse sidebar"} title={sidebarCollapsed?"Expand sidebar":"Collapse sidebar"} aria-controls="workspace-sidebar" aria-expanded={!sidebarCollapsed} onClick={toggleSidebar}>{sidebarCollapsed?<PanelLeftOpen size={20}/>:<PanelLeftClose size={20}/>}</button>
        <button
          className="mobile-toggle icon-button"
          aria-label="Open navigation"
          onClick={() => setDrawer(true)}
        >
          <Menu size={20} />
        </button>
        <span>Workspace</span>
        <ChevronRight size={13} />
        <strong>{page}</strong>
      </div>
      <div className="top-actions">
        <span className="branch-status">
          <span className="signal" /> Main branch
        </span>
        <span className="top-divider" />
        <button
          className="icon-button"
          aria-label="Notifications"
          onClick={() =>
            setNotice(
              `${active.length} active orders. ${
                data.menu.filter((i) => i.price === null).length
              } items need prices.`
            )
          }
        >
          <Bell size={19} />
          <i />
        </button>
        <span className="avatar small">A</span>
      </div>
    </header>
  );
}
