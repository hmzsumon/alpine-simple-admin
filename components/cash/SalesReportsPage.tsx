'use client';
import {useState} from 'react';
import {BarChart3,BookOpenCheck} from 'lucide-react';
import {useAuth} from '@/providers/AuthProvider';
import SalesAnalysis from './SalesAnalysis';
import CashClosingReports from './CashClosingReports';
import OrderManagement from '@/components/orders/OrderManagement';
import './simple-cash.css';
import '@/components/reports/sales-reports.css';

export default function SalesReportsPage(){
 const {user,can}=useAuth(),permitted=['owner','admin'].includes(user.role),[view,setView]=useState<'sales'|'closing'>('sales');
 return <div className="sales-reports-page">
  <header className="sales-workspace-heading"><span>RESTAURANT REPORTS</span><h1>{permitted?'Sales Reports':'Cash closing reports'}</h1><p>{permitted?'Employee sales, category performance and complete sales ledgers.':'Review your counter sales, collections and closing records.'}</p></header>
  {permitted&&<div className="sales-workspace-tabs" role="tablist" aria-label="Report sections"><button id="sales-section-tab" aria-controls="sales-report-section" role="tab" aria-selected={view==='sales'} onClick={()=>setView('sales')}><BarChart3 size={17}/>Sales Reports</button><button id="closing-section-tab" aria-controls="sales-report-section" role="tab" aria-selected={view==='closing'} onClick={()=>setView('closing')}><BookOpenCheck size={17}/>Cash closing</button></div>}
  <div id="sales-report-section" role="tabpanel" aria-labelledby={permitted?(view==='sales'?'sales-section-tab':'closing-section-tab'):undefined}>{permitted&&view==='sales'?<SalesAnalysis/>:<CashClosingReports/>}</div>
  {can('orders:read')&&<section className="sales-order-history" aria-labelledby="sales-order-history-heading"><header className="sales-workspace-heading"><h2 id="sales-order-history-heading">Order history</h2><p>View bills, order details and payment records.</p></header><OrderManagement/></section>}
 </div>;
}
