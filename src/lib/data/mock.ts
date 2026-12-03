// ⚠️ MOCK DATA — development only. Replace by jk-handlooms API reads in ./store.ts.
import type {
  ActivityLog, Address, AdminUser, Category, Collection, ContentBlock, Coupon, Customer,
  InventoryTransaction, Order, OrderStatus, PaymentMethod, Product, StoreSettings,
} from "./types";

const img = (seed: string) => `https://picsum.photos/seed/jk-${seed}/400/500`;
const daysAgo = (d: number, h = 10) => new Date(Date.now() - d * 864e5 - h * 36e5).toISOString();

export const mockCategories: Category[] = [
  "Kanjivaram Silk", "Gadwal", "Banarasi", "Mysore Silk", "Soft Silk", "Cotton", "Other Handlooms",
].map((name, i) => ({
  id: `cat_${i + 1}`, name, slug: name.toLowerCase().replace(/\s+/g, "-"),
  description: `Handwoven ${name} sarees from master weavers.`, imageUrl: img(`cat${i}`), image: null,
  sortOrder: i + 1, isActive: true, isArchived: false,
}));

const weaves = ["Kanjivaram", "Gadwal", "Banarasi", "Mysore Silk", "Soft Silk", "Cotton"];
const names = [
  "Vasudha Gadwal Silk Saree", "Kanjivaram Gold Zari Silk Saree", "Banarasi Tissue Silk Saree",
  "Mysore Silk Handloom Saree", "Soft Silk Wedding Saree", "Meenakshi Temple Border Kanjivaram",
  "Ivory Chanderi Cotton Saree", "Rani Pink Banarasi Katan", "Peacock Blue Gadwal Saree",
  "Mustard Soft Silk Festive Saree", "Emerald Kanjivaram Bridal Saree", "Classic Mysore Crepe Silk",
  "Indigo Handblock Cotton Saree", "Maroon Banarasi Brocade", "Sandalwood Soft Silk Saree",
  "Bottle Green Gadwal Pattu", "Vermilion Bridal Kanjivaram", "Pastel Organza Banarasi",
];
const catFor = (w: string) => mockCategories.find((c) => c.name.startsWith(w.split(" ")[0]))?.id ?? "cat_7";

export const mockProducts: Product[] = names.map((name, i) => {
  const weave = weaves.find((w) => name.includes(w.split(" ")[0])) ?? weaves[i % weaves.length];
  const price = [16500, 42000, 28500, 14800, 12900, 38500, 4800, 24500, 15500, 9800, 56000, 13200, 3900, 26800, 11500, 17200, 48500, 21000][i];
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const stock = [12, 3, 8, 0, 22, 4, 30, 6, 2, 18, 1, 9, 40, 5, 14, 7, 2, 11][i];
  return {
    id: `prd_${i + 1}`, name, slug, sku: `JK-${weave.slice(0, 3).toUpperCase()}-${1000 + i}`,
    description: `A handwoven ${weave} saree crafted by artisans using traditional looms.`,
    categoryId: catFor(weave), collectionId: i % 3 === 0 ? "col_2" : i % 3 === 1 ? "col_3" : null,
    weave, fabric: weave === "Cotton" ? "Cotton" : "Silk", color: "", occasion: i % 2 ? "Festive" : "Wedding",
    price, compareAtPrice: Math.round(price * 1.15), salePrice: i % 4 === 0 ? Math.round(price * 0.9) : null,
    costPrice: Math.round(price * 0.55), stockQuantity: stock, lowStockThreshold: 5, allowBackorder: false,
    status: stock === 0 ? "out_of_stock" : i === 17 ? "draft" : "active",
    isNewArrival: i < 6, isBestseller: i % 3 === 1, isFeatured: i % 5 === 0, isLimitedEdition: i === 10,
    isHandloom: true, isPremium: price > 30000,
    images: [0, 1, 2].map((n) => {
      const fileName = `${n === 0 ? "main" : `image-${n + 1}`}.webp`;
      return {
        fileId: `img_${i}_${n}`, url: img(`p${i}-${n}`),
        filePath: `products/${weave.toLowerCase().replace(/\s+/g, "-")}/${slug}/${fileName}`, fileName,
        altText: name, width: 400, height: 500, fileSize: null, sortOrder: n, isPrimary: n === 0,
      };
    }),
    publishedAt: stock === 0 || i === 17 ? null : daysAgo(55 - i * 3),
    createdAt: daysAgo(60 - i * 3), updatedAt: daysAgo(i),
  };
});

export const mockCollections: Collection[] = [
  "New Arrivals", "Wedding Collection", "Festive Collection", "Bridal Collection", "Premium Silk", "Handloom Edit",
].map((name, i) => ({
  id: `col_${i + 1}`, name, slug: name.toLowerCase().replace(/\s+/g, "-"),
  description: `Curated ${name.toLowerCase()} from JK Handlooms.`, imageUrl: img(`col${i}`), image: null,
  sortOrder: i + 1, isActive: i !== 5, isArchived: false,
  productIds: mockProducts.filter((_, j) => (j + i) % 4 === 0).map((p) => p.id),
}));

const first = ["Lakshmi", "Priya", "Ananya", "Meera", "Kavya", "Divya", "Sneha", "Revathi", "Aishwarya", "Pooja", "Shalini", "Nandini"];
const last = ["Iyer", "Reddy", "Sharma", "Nair", "Rao", "Menon", "Gupta", "Pillai", "Krishnan", "Joshi", "Patel", "Subramaniam"];
const cities = [["Chennai", "Tamil Nadu"], ["Hyderabad", "Telangana"], ["Bengaluru", "Karnataka"], ["Kochi", "Kerala"], ["Mumbai", "Maharashtra"], ["Delhi", "Delhi"]];

// Order totals are filled in once the mock orders exist (see the end of the orders block).
export const mockCustomers: Customer[] = first.map((f, i) => ({
  id: `cus_${i + 1}`, name: `${f} ${last[i]}`, email: `${f.toLowerCase()}.${last[i].toLowerCase()}@example.com`,
  phone: `+91 98${(40000000 + i * 1234567).toString().slice(0, 8)}`, createdAt: daysAgo(200 - i * 12), isActive: i !== 9,
  city: cities[i % 6][0], orders: 0, spend: 0, lastOrderAt: null,
}));
const addressFor = (c: Customer, i: number): Address => ({
  name: c.name, phone: c.phone, email: c.email,
  line1: `${12 + i}, Temple Street`, city: c.city, state: cities[i % 6][1], pincode: `${500001 + i * 37}`,
});

const statuses: OrderStatus[] = ["pending", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered", "delivered", "delivered", "cancelled", "returned", "delivered"];
const methods: PaymentMethod[] = ["upi", "card", "netbanking", "upi", "cod", "wallet"];
const flow = ["Order Placed", "Payment Confirmed", "Processing", "Packed", "Shipped", "Delivered"];
const flowCodes: OrderStatus[] = ["pending", "confirmed", "processing", "packed", "shipped", "delivered"];
const methodLabels: Record<PaymentMethod, string> = { upi: "UPI", card: "Card", netbanking: "Net banking", wallet: "Wallet", cod: "Cash on delivery" };
const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"], confirmed: ["processing", "cancelled"], processing: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"], shipped: ["out_for_delivery", "delivered"], out_for_delivery: ["delivered"],
  delivered: ["returned"], cancelled: [], returned: ["refunded"], refunded: [],
};
const stage: Record<OrderStatus, number> = { pending: 1, confirmed: 2, processing: 3, packed: 4, shipped: 5, out_for_delivery: 5, delivered: 6, cancelled: 1, returned: 6, refunded: 6 };

export const mockOrders: Order[] = Array.from({ length: 48 }, (_, i) => {
  const ci = i % mockCustomers.length;
  const cust = mockCustomers[ci];
  const address = addressFor(cust, ci);
  const count = (i % 3) + 1;
  const items = Array.from({ length: count }, (_, k) => {
    const p = mockProducts[(i * 3 + k) % mockProducts.length];
    return { id: `oi_${i}_${k}`, productId: p.id, slug: p.slug, name: p.name, sku: p.sku, imageUrl: p.images[0].url, quantity: 1, price: p.salePrice ?? p.price };
  });
  const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
  const discount = i % 5 === 0 ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal > 10000 ? 0 : 150;
  const tax = Math.round((subtotal - discount) * 0.05);
  const status = statuses[i % statuses.length];
  const created = daysAgo(i * 0.7, i % 12);
  const timeline = flow.slice(0, stage[status]).map((s, k) => ({
    status: s, code: flowCodes[k], note: "", by: "system",
    at: new Date(new Date(created).getTime() + k * 864e5 * 0.6).toISOString(),
  }));
  const shippedAt = timeline.find((t) => t.code === "shipped")?.at ?? null;
  const deliveredAt = timeline.find((t) => t.code === "delivered")?.at ?? null;
  const paymentMethod = methods[i % methods.length];
  return {
    id: `ord_${i + 1}`, number: `JK${(10480 - i).toString()}`, customerId: cust.id,
    customer: { id: cust.id, name: cust.name, email: cust.email, phone: cust.phone },
    createdAt: created, updatedAt: timeline.at(-1)?.at ?? created, items,
    subtotal, discount, shipping, tax, total: subtotal - discount + shipping + tax,
    paymentMethod, paymentMethodLabel: methodLabels[paymentMethod],
    paymentStatus: status === "returned" ? "refunded" : status === "pending" && i % 2 ? "pending" : status === "cancelled" ? "failed" : "paid",
    status, allowedTransitions: transitions[status], shippingAddress: address, billingAddress: address,
    delivery: "Standard", promoCode: discount ? "FESTIVE10" : null,
    fulfillment: { carrier: shippedAt ? "Delhivery" : "", trackingNumber: shippedAt ? `DLV${100000 + i}` : "", trackingUrl: "", shippedAt, deliveredAt },
    timeline,
  };
});

for (const c of mockCustomers) {
  const own = mockOrders.filter((o) => o.customerId === c.id);
  c.orders = own.length;
  c.spend = own.filter((o) => !["cancelled", "returned", "refunded"].includes(o.status)).reduce((s, o) => s + o.total, 0);
  c.lastOrderAt = own.reduce<string | null>((latest, o) => (!latest || o.createdAt > latest ? o.createdAt : latest), null);
}

export const mockInventoryTx: InventoryTransaction[] = mockProducts.slice(0, 8).map((p, i) => ({
  id: `itx_${i}`, productId: p.id, productName: p.name, sku: p.sku, type: "adjustment" as const,
  previousQuantity: p.stockQuantity + 4, adjustment: -4, newQuantity: p.stockQuantity,
  reason: i % 2 ? "Sold offline" : "Damaged in transit", orderId: null, adminId: "adm_1", createdAt: daysAgo(i + 1),
}));

export const mockCoupons: Coupon[] = [
  { code: "FESTIVE10", discountType: "percentage", value: 10, minOrder: 5000, maxDiscount: 2500 },
  { code: "WEDDING2000", discountType: "fixed", value: 2000, minOrder: 25000, maxDiscount: null },
  { code: "WELCOME5", discountType: "percentage", value: 5, minOrder: 0, maxDiscount: 1000 },
].map((c, i) => ({
  ...c, id: `cpn_${i + 1}`, startsAt: daysAgo(20), endsAt: daysAgo(-30 + i * 25), usageLimit: 500, perCustomerLimit: 1,
  used: [142, 38, 410][i], productIds: [], categoryIds: [], isActive: i !== 2,
})) as Coupon[];

const block = (kind: ContentBlock["kind"], items: Partial<ContentBlock>[]): ContentBlock[] =>
  items.map((b, i) => ({
    id: `${kind}_${i + 1}`, kind, title: "", subtitle: "", imageUrl: img(`${kind}${i}`), ctaLabel: "Shop now",
    link: "/", sortOrder: i + 1, isActive: true, ...b,
  }));

export const mockContent: ContentBlock[] = [
  ...block("homepage", [
    { title: "Hero", subtitle: "Woven with tradition, made with passion", link: "/collections/wedding" },
    { title: "Featured Collection", subtitle: "The Wedding Edit", link: "/collections/wedding" },
    { title: "New Arrivals", subtitle: "Fresh from the loom", link: "/new-arrivals" },
    { title: "Bestsellers", subtitle: "Loved by our patrons", link: "/bestsellers" },
    { title: "Shop By Price", subtitle: "Find your perfect saree", link: "/shop" },
    { title: "Shop By Weave", subtitle: "Explore India's weaving heritage", link: "/weaves" },
    { title: "Editorial", subtitle: "Stories from the weavers of Gadwal", link: "/journal" },
    { title: "Promotional Banner", subtitle: "Free shipping above ₹10,000", link: "/shop", isActive: false },
  ]),
  ...block("banner", [
    { title: "Wedding Collection", subtitle: "Heirlooms for your big day", startsAt: daysAgo(10), endsAt: daysAgo(-40) },
    { title: "Festive Collection", subtitle: "Celebrate in silk", startsAt: daysAgo(5), endsAt: daysAgo(-25) },
    { title: "Diwali Collection", subtitle: "Light up the season", startsAt: daysAgo(-10), endsAt: daysAgo(-45), isActive: false },
    { title: "New Handloom Arrivals", subtitle: "Just off the loom", startsAt: daysAgo(2), endsAt: daysAgo(-60) },
  ]),
  ...block("price", [
    { title: "Under ₹5,000", priceMin: 0, priceMax: 5000, link: "/shop?max=5000" },
    { title: "Under ₹10,000", priceMin: 0, priceMax: 10000, link: "/shop?max=10000" },
    { title: "Under ₹25,000", priceMin: 0, priceMax: 25000, link: "/shop?max=25000" },
    { title: "₹25,000+", priceMin: 25000, priceMax: null, link: "/shop?min=25000" },
  ]),
  ...block("weave", weaves.map((w) => ({ title: w, subtitle: `The timeless craft of ${w}.`, slug: w.toLowerCase().replace(/\s+/g, "-"), link: `/weave/${w.toLowerCase().replace(/\s+/g, "-")}` }))),
  ...block("offer", [
    { title: "Free shipping above ₹10,000", subtitle: "Applied automatically at checkout" },
    { title: "Buy 2, get 5% off", subtitle: "On all soft silk sarees", isActive: false },
  ]),
];

export const mockAdmins: AdminUser[] = [
  { id: "adm_1", name: "Jaya Kumar", email: "owner@jkhandlooms.in", role: "owner", isActive: true, lastLoginAt: daysAgo(0, 1) },
  { id: "adm_2", name: "Ravi Shankar", email: "ravi@jkhandlooms.in", role: "manager", isActive: true, lastLoginAt: daysAgo(1) },
  { id: "adm_3", name: "Selvi M", email: "selvi@jkhandlooms.in", role: "staff", isActive: true, lastLoginAt: daysAgo(3) },
];

export const mockActivity: ActivityLog[] = [
  { action: "Updated product price", entity: "Product", entityName: "Vasudha Gadwal Silk Saree", previous: "₹15,500", next: "₹16,500" },
  { action: "Created product", entity: "Product", entityName: "Pastel Organza Banarasi" },
  { action: "Changed order status", entity: "Order", entityName: "JK10478", previous: "Packed", next: "Shipped" },
  { action: "Adjusted inventory", entity: "Inventory", entityName: "Kanjivaram Gold Zari Silk Saree", previous: "7", next: "3" },
  { action: "Created coupon", entity: "Coupon", entityName: "WEDDING2000" },
  { action: "Updated banner", entity: "Banner", entityName: "Festive Collection" },
].map((a, i) => ({ ...a, id: `act_${i}`, adminId: i % 2 ? "adm_2" : "adm_1", createdAt: daysAgo(i * 0.5, i) }));

export const mockSettings: StoreSettings = {
  storeName: "JK Handlooms", email: "hello@jkhandlooms.in", phone: "+91 90000 00000",
  address: "Gadwal, Telangana, India", currency: "INR",
  instagram: "https://instagram.com/jkhandlooms", facebook: "", youtube: "",
  gstEnabled: true, gstRate: 5, gstNumber: "",
  freeShippingThreshold: 10000, flatShippingFee: 150, deliveryEstimate: "5–7 business days",
  payments: { upi: true, card: true, netbanking: true, wallet: false, cod: true },
};
