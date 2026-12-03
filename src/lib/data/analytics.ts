import type { Order, Product, Category, Collection } from "./types";
import { rangeBounds, type RangeKey } from "../format";

const counted = (o: Order) => !["cancelled", "returned", "refunded"].includes(o.status);

export function inRange(orders: Order[], key: RangeKey) {
  const [a, b] = rangeBounds(key);
  return orders.filter((o) => { const t = new Date(o.createdAt); return t >= a && t <= b; });
}

export function previousRange(orders: Order[], key: RangeKey) {
  const [a, b] = rangeBounds(key); const span = b.getTime() - a.getTime();
  return orders.filter((o) => { const t = new Date(o.createdAt).getTime(); return t >= a.getTime() - span && t < a.getTime(); });
}

export function stats(orders: Order[]) {
  const valid = orders.filter(counted);
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const units = valid.reduce((s, o) => s + o.items.reduce((u, i) => u + i.quantity, 0), 0);
  const refunds = orders.filter((o) => o.status === "returned" || o.status === "refunded").reduce((s, o) => s + o.total, 0);
  const discounts = valid.reduce((s, o) => s + o.discount, 0);
  return { revenue, orders: valid.length, units, aov: valid.length ? revenue / valid.length : 0, refunds, discounts, net: revenue - refunds };
}

export const pct = (cur: number, prev: number) => (prev === 0 ? (cur > 0 ? 100 : 0) : ((cur - prev) / prev) * 100);

export function series(orders: Order[], gran: "daily" | "weekly" | "monthly") {
  const buckets = new Map<string, { label: string; revenue: number; orders: number; units: number; t: number }>();
  for (const o of orders.filter(counted)) {
    const d = new Date(o.createdAt);
    let k: Date;
    if (gran === "daily") k = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    else if (gran === "weekly") { k = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()); }
    else k = new Date(d.getFullYear(), d.getMonth(), 1);
    const key = k.toISOString();
    const label = gran === "monthly" ? k.toLocaleDateString("en-IN", { month: "short" }) : k.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const b = buckets.get(key) ?? { label, revenue: 0, orders: 0, units: 0, t: k.getTime() };
    b.revenue += o.total; b.orders += 1; b.units += o.items.reduce((u, i) => u + i.quantity, 0);
    buckets.set(key, b);
  }
  return [...buckets.values()].sort((a, b) => a.t - b.t);
}

export function productSales(orders: Order[]) {
  const m = new Map<string, { units: number; revenue: number }>();
  for (const o of orders.filter(counted)) for (const i of o.items) {
    const r = m.get(i.productId) ?? { units: 0, revenue: 0 };
    r.units += i.quantity; r.revenue += i.price * i.quantity; m.set(i.productId, r);
  }
  return m;
}

export function groupSales(orders: Order[], products: Product[], by: (p: Product) => string | null | undefined, names: Record<string, string>) {
  const ps = productSales(orders); const out = new Map<string, number>();
  for (const [pid, r] of ps) { const p = products.find((x) => x.id === pid); const k = p ? by(p) : null; if (!k) continue; out.set(k, (out.get(k) ?? 0) + r.revenue); }
  return [...out.entries()].map(([k, v]) => ({ name: names[k] ?? k, value: v })).sort((a, b) => b.value - a.value);
}

export const nameMap = (rows: (Category | Collection)[]) => Object.fromEntries(rows.map((r) => [r.id, r.name]));
