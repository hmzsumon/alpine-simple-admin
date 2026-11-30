/* ── Component: OrderManagement ────────────────────────────────────────────── */
"use client";

/* ────────── imports ────────── */
import { useAdminContext } from "@/context/AdminContext";
import { useState } from "react";
import { paidOrder, money } from "@/utils/format";
import { useAuth } from "@/providers/AuthProvider";
import { Download } from "lucide-react";
import Link from "next/link";

import SearchBox from "@/components/ui/SearchBox";
import DeletedOrderHistory from "./DeletedOrderHistory";
import AutoPrintSetup from "./AutoPrintSetup";
import {useSalesPage} from "@/hooks/useSalesPage";
import OrderTable from "@/components/orders/OrderTable";

export default function OrderManagement() {
  /* ────────── workspace state ────────── */
  const { user, can } = useAuth();
  const [kind, setKind] = useState("all");
  const { search, setSearch, busy, orders, exportOrders, status } =
    useAdminContext();

  const salesPage=useSalesPage(orders);
  const visible = salesPage.orders.filter((o) => kind === "all" || (kind === "parcel" ? o.items.some((l) => l.fulfillment === "parcel") : o.items.some((l) => l.fulfillment !== "parcel")));
  const paid = visible.filter((o) => paidOrder(o) && o.status !== "Cancelled");
  const parcelSales = paid.reduce((s, o) => s + o.items.filter((l) => l.fulfillment === "parcel").reduce((n, l) => n + l.price * l.quantity, 0), 0);
  const dineSales = paid.reduce((s, o) => s + o.items.filter((l) => l.fulfillment !== "parcel").reduce((n, l) => n + l.price * l.quantity, 0), 0);
  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h3>All orders</h3>
          <p>Order lifecycle and payment records</p>
        </div>
        <div className="resource-actions">{can("cash:operate")&&<AutoPrintSetup/>}{user.role==="cashier" && can("orders:create") && <Link href="/orders/new" prefetch={false} className="primary">New order</Link>}{can("orders:create") && <Link href="/orders/new?table=PARCEL" prefetch={false} className="primary">New Parcel</Link>}<button className="secondary" onClick={exportOrders}>
          <Download size={16} /> Export CSV
        </button></div>
      </div>
      <div className="parcel-report"><span>Discounts <strong>{money(paid.reduce((s,o)=>s+(o.discountCents||0)/100,0))}</strong></span><span>তালিকায় Paid: এখানে খাওয়া <strong>{money(dineSales)}</strong></span><span>Parcelের খাবার <strong>{money(parcelSales)}</strong></span><span>Packing charge <strong>{money(paid.reduce((s, o) => s + (o.packingCharge || 0), 0))}</strong></span></div>
      <div className="filters"><select aria-label="Order channel" value={kind} onChange={(e) => setKind(e.target.value)}><option value="all">All Order</option><option value="parcel">Parcel আছে</option><option value="dine">এখানে খাওয়া আছে</option></select>
        <SearchBox value={search} onChange={setSearch} />
      </div>
      {salesPage.enabled&&<p className="muted text-xs">রাত ১টায় বকেয়া ও সিঙ্ক শেষ হলে বিক্রির তালিকা নতুন দিনের জন্য খালি হয়। পুরোনো হিসাব Sales & category reports-এ আছে।</p>}
      <OrderTable orders={visible} onStatus={status} busy={busy} />
      {can("orders:delete") && <DeletedOrderHistory key={orders.length} />}
    </section>
  );
}
