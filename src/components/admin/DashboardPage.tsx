"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, FolderPlus, Layers, Boxes, ShoppingBag, TicketPercent } from "lucide-react";
import { useDB } from "@/lib/data/store";
import { inRange, pct, previousRange, productSales, series, stats } from "@/lib/data/analytics";
import { RANGES, date, inr, type RangeKey } from "@/lib/format";
import { KpiCard, RangeSelect } from "@/components/admin/KpiCard";
import { TrendChart } from "@/components/admin/charts";
import { Panel, StatusBadge, TableWrap, Td, Th, Thumb } from "@/components/admin/ui";

function greeting() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }

export function DashboardPage() {
  const orders = useDB((d) => d.orders);
  const products = useDB((d) => d.products);
  const customers = useDB((d) => d.customers);
  const [range, setRange] = useState<RangeKey>("30d");
  const [gran, setGran] = useState<"daily" | "weekly" | "monthly">("daily");
  const [metric, setMetric] = useState<"revenue" | "orders">("revenue");

  const cur = useMemo(() => stats(inRange(orders, range)), [orders, range]);
  const prev = useMemo(() => stats(previousRange(orders, range)), [orders, range]);
  const chart = useMemo(() => series(gran === "daily" ? inRange(orders, "30d") : orders, gran), [orders, gran]);
  const sales = useMemo(() => productSales(orders), [orders]);
  const top = [...products].map((p) => ({ p, ...(sales.get(p.id) ?? { units: 0, revenue: 0 }) })).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const low = products.filter((p) => p.status !== "archived" && p.stockQuantity <= p.lowStockThreshold).sort((a, b) => a.stockQuantity - b.stockQuantity);
  const recent = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const pending = orders.filter((o) => o.status === "pending" || o.status === "confirmed").length;
  const custName = (id: string) => customers.find((c) => c.id === id)?.name ?? "—";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="eyebrow mb-2">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</div>
          <h1 className="text-4xl font-semibold text-coffee">{greeting()}, Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">JK Handlooms Business Overview</p>
        </div>
        <RangeSelect value={range} onChange={(v) => setRange(v as RangeKey)} options={RANGES} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard accent label="Total Revenue" value={inr(cur.revenue)} change={pct(cur.revenue, prev.revenue)} />
        <KpiCard label="Total Orders" value={String(cur.orders)} change={pct(cur.orders, prev.orders)} />
        <KpiCard label="Products Sold" value={String(cur.units)} change={pct(cur.units, prev.units)} />
        <KpiCard label="Average Order Value" value={inr(cur.aov)} change={pct(cur.aov, prev.aov)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/orders?status=pending" className="flex items-center justify-between rounded-md border border-border bg-cream/60 px-5 py-4 transition-colors hover:bg-accent">
          <span className="eyebrow">Pending Orders</span><span className="font-display text-2xl font-semibold text-caramel">{pending}</span>
        </Link>
        <Link href="/inventory" className="flex items-center justify-between rounded-md border border-border bg-cream/60 px-5 py-4 transition-colors hover:bg-accent">
          <span className="eyebrow">Low Stock Products</span><span className="font-display text-2xl font-semibold text-caramel">{low.length}</span>
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Revenue" action={
          <div className="flex gap-2">
            <div className="flex rounded-md border border-border p-0.5 text-xs">
              {(["revenue", "orders"] as const).map((m) => (
                <button key={m} onClick={() => setMetric(m)} className={`rounded px-2.5 py-1 capitalize ${metric === m ? "bg-accent font-semibold text-caramel" : "text-muted-foreground"}`}>{m}</button>
              ))}
            </div>
            <div className="flex rounded-md border border-border p-0.5 text-xs">
              {(["daily", "weekly", "monthly"] as const).map((g) => (
                <button key={g} onClick={() => setGran(g)} className={`rounded px-2.5 py-1 capitalize ${gran === g ? "bg-accent font-semibold text-caramel" : "text-muted-foreground"}`}>{g}</button>
              ))}
            </div>
          </div>
        }>
          <div className="p-4"><TrendChart data={chart} dataKey={metric} money={metric === "revenue"} /></div>
        </Panel>
        <Panel title="Quick Actions">
          <div className="grid grid-cols-2 gap-px bg-border">
            {[
              { to: "/products/new", label: "Add Product", icon: Plus },
              { to: "/categories", label: "Add Category", icon: FolderPlus },
              { to: "/collections", label: "Add Collection", icon: Layers },
              { to: "/inventory", label: "Update Inventory", icon: Boxes },
              { to: "/orders", label: "View Orders", icon: ShoppingBag },
              { to: "/marketing/coupons", label: "Create Coupon", icon: TicketPercent },
            ].map((a) => (
              <Link key={a.label} href={a.to} className="group flex flex-col gap-3 bg-card p-5 transition-colors hover:bg-cream">
                <a.icon className="size-5 text-khaki transition-colors group-hover:text-caramel" strokeWidth={1.5} />
                <span className="text-sm font-semibold text-coffee">{a.label}</span>
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Recent Orders" action={<Link href="/orders" className="text-xs font-semibold uppercase tracking-wider text-caramel hover:underline">View all orders</Link>}>
        <TableWrap>
          <thead><tr><Th>Order ID</Th><Th>Customer</Th><Th>Date</Th><Th>Items</Th><Th>Amount</Th><Th>Payment</Th><Th>Status</Th></tr></thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <Td><Link href={`/orders/${o.id}`} className="font-semibold text-caramel hover:underline">#{o.number}</Link></Td>
                <Td>{custName(o.customerId)}</Td><Td className="text-muted-foreground">{date(o.createdAt)}</Td>
                <Td>{o.items.length}</Td><Td className="font-semibold">{inr(o.total)}</Td>
                <Td><StatusBadge status={o.paymentStatus} /></Td><Td><StatusBadge status={o.status} /></Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-5">
        <Panel className="xl:col-span-3" title="Top Selling Products">
          <TableWrap>
            <thead><tr><Th>Product</Th><Th>Weave</Th><Th>Price</Th><Th>Units</Th><Th>Revenue</Th><Th>Stock</Th></tr></thead>
            <tbody>
              {top.map(({ p, units, revenue }) => (
                <tr key={p.id}>
                  <Td><div className="flex items-center gap-3"><Thumb src={p.images[0]?.url} alt={p.name} /><span className="font-medium">{p.name}</span></div></Td>
                  <Td className="text-muted-foreground">{p.weave}</Td><Td>{inr(p.salePrice ?? p.price)}</Td>
                  <Td>{units}</Td><Td className="font-semibold">{inr(revenue)}</Td><Td>{p.stockQuantity}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Panel>
        <Panel className="xl:col-span-2" title="Low Stock Products">
          <ul className="divide-y divide-border">
            {low.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                <Thumb src={p.images[0]?.url} alt={p.name} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.stockQuantity} in stock · threshold {p.lowStockThreshold}</div>
                </div>
                <StatusBadge status={p.stockQuantity === 0 ? "out_of_stock" : "low_stock"} />
                <Link href={`/inventory?q=${encodeURIComponent(p.sku)}`} className="text-xs font-semibold text-caramel hover:underline">Update</Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <p className="text-center text-xs text-muted-foreground">Showing sample data — figures will come from your live store once connected.</p>
    </div>
  );
}
