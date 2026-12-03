// Data repository. Today: in-browser store seeded from MOCK data (persisted to localStorage).
// Later: replace each function body with a call to the jk-handlooms API (see ../api.ts) —
// component code only uses these hooks/actions, so the swap is contained here.
import { useSyncExternalStore } from "react";
import * as mock from "./mock";
import type {
  ActivityLog, AdminUser, Category, Collection, ContentBlock, Coupon, Customer,
  InventoryTransaction, Order, OrderStatus, Product, StoreSettings,
} from "./types";

export interface DB {
  products: Product[]; categories: Category[]; collections: Collection[]; orders: Order[];
  customers: Customer[]; coupons: Coupon[]; content: ContentBlock[]; admins: AdminUser[];
  activity: ActivityLog[]; inventoryTx: InventoryTransaction[]; settings: StoreSettings;
}

const KEY = "jk-admin-db-v2"; // bumped when the record shapes changed to mirror the API
const seed = (): DB => structuredClone({
  products: mock.mockProducts, categories: mock.mockCategories, collections: mock.mockCollections,
  orders: mock.mockOrders, customers: mock.mockCustomers, coupons: mock.mockCoupons, content: mock.mockContent,
  admins: mock.mockAdmins, activity: mock.mockActivity, inventoryTx: mock.mockInventoryTx, settings: mock.mockSettings,
});

let db: DB = seed();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const raw = localStorage.getItem(KEY); if (raw) db = JSON.parse(raw); } catch { /* ignore */ }
}
function commit(next: DB) {
  db = next;
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
const getSnapshot = () => db;

export function useDB<T>(select: (db: DB) => T): T {
  load();
  // Subscribe to the (immutable) db object itself and select afterwards, so selectors that
  // derive new arrays (e.g. `.filter(...)`) never produce an ever-changing snapshot.
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return select(snapshot);
}

export const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;
const now = () => new Date().toISOString();
const CURRENT_ADMIN = "adm_1";

function log(d: DB, a: Omit<ActivityLog, "id" | "adminId" | "createdAt">): ActivityLog[] {
  return [{ ...a, id: uid("act"), adminId: CURRENT_ADMIN, createdAt: now() }, ...d.activity];
}

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const actions = {
  resetDemoData() { commit(seed()); },

  saveProduct(p: Product) {
    const prev = db.products.find((x) => x.id === p.id);
    const next = { ...p, updatedAt: now() };
    let activity = db.activity;
    if (!prev) activity = log(db, { action: "Created product", entity: "Product", entityName: p.name });
    else if (prev.price !== p.price) activity = log(db, { action: "Updated product price", entity: "Product", entityName: p.name, previous: fmt(prev.price), next: fmt(p.price) });
    else activity = log(db, { action: "Updated product", entity: "Product", entityName: p.name });
    commit({ ...db, activity, products: prev ? db.products.map((x) => (x.id === p.id ? next : x)) : [next, ...db.products] });
  },
  duplicateProduct(id: string) {
    const p = db.products.find((x) => x.id === id); if (!p) return;
    const copy: Product = { ...structuredClone(p), id: uid("prd"), name: `${p.name} (Copy)`, slug: `${p.slug}-copy`, sku: `${p.sku}-C`, status: "draft", createdAt: now() };
    commit({ ...db, products: [copy, ...db.products], activity: log(db, { action: "Duplicated product", entity: "Product", entityName: p.name }) });
  },
  archiveProduct(id: string) {
    const p = db.products.find((x) => x.id === id); if (!p) return;
    commit({ ...db, products: db.products.map((x) => (x.id === id ? { ...x, status: "archived" } : x)), activity: log(db, { action: "Archived product", entity: "Product", entityName: p.name }) });
  },
  deleteProduct(id: string) {
    const p = db.products.find((x) => x.id === id); if (!p) return;
    commit({ ...db, products: db.products.filter((x) => x.id !== id), activity: log(db, { action: "Deleted product", entity: "Product", entityName: p.name }) });
  },
  toggleFeatured(id: string) {
    commit({ ...db, products: db.products.map((x) => (x.id === id ? { ...x, isFeatured: !x.isFeatured } : x)) });
  },
  setProductFlag(id: string, flag: "isNewArrival" | "isBestseller", value: boolean) {
    commit({ ...db, products: db.products.map((x) => (x.id === id ? { ...x, [flag]: value } : x)) });
  },

  adjustStock(productId: string, adjustment: number, reason: string) {
    const p = db.products.find((x) => x.id === productId); if (!p) return;
    const newQ = Math.max(0, p.stockQuantity + adjustment);
    const tx: InventoryTransaction = {
      id: uid("itx"), productId, productName: p.name, sku: p.sku, type: "adjustment",
      previousQuantity: p.stockQuantity, adjustment: newQ - p.stockQuantity, newQuantity: newQ,
      reason, orderId: null, adminId: CURRENT_ADMIN, createdAt: now(),
    };
    commit({
      ...db,
      products: db.products.map((x) => (x.id === productId ? { ...x, stockQuantity: newQ, status: newQ === 0 && x.status === "active" ? "out_of_stock" : newQ > 0 && x.status === "out_of_stock" ? "active" : x.status } : x)),
      inventoryTx: [tx, ...db.inventoryTx],
      activity: log(db, { action: "Adjusted inventory", entity: "Inventory", entityName: p.name, previous: String(p.stockQuantity), next: String(newQ) }),
    });
  },

  saveCategory(c: Category) {
    const exists = db.categories.some((x) => x.id === c.id);
    commit({ ...db, categories: exists ? db.categories.map((x) => (x.id === c.id ? c : x)) : [...db.categories, c], activity: log(db, { action: exists ? "Updated category" : "Created category", entity: "Category", entityName: c.name }) });
  },
  saveCollection(c: Collection) {
    const exists = db.collections.some((x) => x.id === c.id);
    commit({ ...db, collections: exists ? db.collections.map((x) => (x.id === c.id ? c : x)) : [...db.collections, c], activity: log(db, { action: exists ? "Updated collection" : "Created collection", entity: "Collection", entityName: c.name }) });
  },

  setOrderStatus(id: string, status: OrderStatus) {
    const o = db.orders.find((x) => x.id === id); if (!o) return;
    const label = status.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    commit({
      ...db,
      orders: db.orders.map((x) => (x.id === id ? { ...x, status, updatedAt: now(), timeline: [...x.timeline, { status: label, code: status, note: "", at: now(), by: CURRENT_ADMIN }] } : x)),
      activity: log(db, { action: "Changed order status", entity: "Order", entityName: o.number, previous: o.status, next: status }),
    });
  },

  saveCustomer(c: Customer) {
    commit({ ...db, customers: db.customers.map(x => x.id === c.id ? c : x), activity: log(db, { action: "Updated customer", entity: "Customer", entityName: c.name }) });
  },

  saveCoupon(c: Coupon) {
    const exists = db.coupons.some((x) => x.id === c.id);
    commit({ ...db, coupons: exists ? db.coupons.map((x) => (x.id === c.id ? c : x)) : [c, ...db.coupons], activity: log(db, { action: exists ? "Updated coupon" : "Created coupon", entity: "Coupon", entityName: c.code }) });
  },
  deleteCoupon(id: string) { commit({ ...db, coupons: db.coupons.filter((x) => x.id !== id) }); },

  saveContent(b: ContentBlock) {
    const exists = db.content.some((x) => x.id === b.id);
    const entity = { homepage: "Homepage", banner: "Banner", price: "Shop by price", weave: "Shop by weave", offer: "Offer" }[b.kind];
    commit({ ...db, content: exists ? db.content.map((x) => (x.id === b.id ? b : x)) : [...db.content, b], activity: log(db, { action: `${exists ? "Updated" : "Created"} ${entity.toLowerCase()}`, entity, entityName: b.title }) });
  },
  deleteContent(id: string) { commit({ ...db, content: db.content.filter((x) => x.id !== id) }); },
  moveContent(id: string, dir: -1 | 1) {
    const b = db.content.find((x) => x.id === id); if (!b) return;
    const list = db.content.filter((x) => x.kind === b.kind).sort((a, c) => a.sortOrder - c.sortOrder);
    const i = list.findIndex((x) => x.id === id); const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const other = list[j];
    commit({ ...db, content: db.content.map((x) => (x.id === b.id ? { ...x, sortOrder: other.sortOrder } : x.id === other.id ? { ...x, sortOrder: b.sortOrder } : x)) });
  },

  saveSettings(s: StoreSettings) { commit({ ...db, settings: s, activity: log(db, { action: "Updated store settings", entity: "Settings", entityName: "Store" }) }); },
  saveAdmin(a: AdminUser) {
    const exists = db.admins.some((x) => x.id === a.id);
    commit({ ...db, admins: exists ? db.admins.map((x) => (x.id === a.id ? a : x)) : [...db.admins, a], activity: log(db, { action: exists ? "Updated admin" : "Invited admin", entity: "Admin", entityName: a.email }) });
  },
};

// Role permissions — not every role gets full access.
export const PERMISSIONS: Record<string, string[]> = {
  owner: ["*"],
  admin: ["catalog", "inventory", "orders", "customers", "analytics", "marketing", "storefront", "settings"],
  manager: ["catalog", "inventory", "orders", "customers", "analytics", "marketing", "storefront"],
  staff: ["inventory", "orders"],
};
