// Domain types. Catalog, inventory, order, customer, admin and activity records come from the
// jk-handlooms API (see ../api.ts), so these mirror its JSON exactly. Coupons, content blocks and
// store settings are still kept in the browser demo store (./store.ts) until the API has them.

export type ProductStatus = "draft" | "active" | "out_of_stock" | "archived";
export type OrderStatus =
  | "pending" | "confirmed" | "processing" | "packed" | "shipped"
  | "out_for_delivery" | "delivered" | "cancelled" | "returned" | "refunded";
export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";
export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet" | "cod";
export type AdminRole = "owner" | "admin" | "manager" | "staff";
export type Permission = "catalog" | "inventory" | "orders" | "customers" | "analytics" | "marketing" | "storefront" | "settings";

/** An image stored in ImageKit. MongoDB keeps only this metadata, never the file itself. */
export interface ProductImage {
  fileId: string;
  url: string;
  filePath: string;
  fileName: string;
  altText: string;
  width: number | null;
  height: number | null;
  fileSize: number | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  categoryId: string;
  collectionId: string | null;
  weave: string;
  fabric: string;
  color: string;
  occasion: string;
  price: number;
  compareAtPrice: number | null;
  salePrice: number | null;
  costPrice: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  allowBackorder: boolean;
  status: ProductStatus;
  isNewArrival: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
  isLimitedEdition: boolean;
  isHandloom: boolean;
  isPremium: boolean;
  images: ProductImage[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaxonomyImage { fileId: string; url: string; altText: string }

export interface Category {
  id: string; name: string; slug: string; description: string;
  imageUrl: string | null; image: TaxonomyImage | null;
  sortOrder: number; isActive: boolean; isArchived: boolean;
  productCount?: number;
}

export interface Collection extends Omit<Category, "productCount"> {
  productIds: string[];
}

export interface InventoryTransaction {
  id: string; productId: string; productName: string; sku: string;
  type: "adjustment" | "order" | "restock" | "initial" | "edit";
  previousQuantity: number; adjustment: number; newQuantity: number;
  reason: string; orderId: string | null; adminId: string | null; createdAt: string;
}

export interface Address { name?: string; phone?: string; email?: string; line1: string; line2?: string; city: string; state: string; pincode: string }

/** A storefront customer with order totals (GET /api/admin/customers). */
export interface Customer {
  id: string; name: string; email: string; phone: string;
  createdAt: string; isActive: boolean; city: string;
  orders: number; spend: number; lastOrderAt: string | null;
}

export interface OrderItem { id: string; productId: string; slug: string; name: string; sku: string; imageUrl: string; quantity: number; price: number }

export interface OrderEvent { status: string; code: OrderStatus; note: string; at: string; by: string }

export interface Fulfillment { carrier: string; trackingNumber: string; trackingUrl: string; shippedAt: string | null; deliveredAt: string | null }

export interface Order {
  id: string; number: string; customerId: string;
  customer: { id: string; name: string; email: string; phone: string };
  createdAt: string; updatedAt: string;
  items: OrderItem[]; subtotal: number; discount: number; shipping: number; tax: number; total: number;
  paymentMethod: PaymentMethod; paymentMethodLabel: string; paymentStatus: PaymentStatus;
  status: OrderStatus; allowedTransitions: OrderStatus[];
  shippingAddress: Address; billingAddress: Address;
  delivery: string; promoCode: string | null;
  fulfillment: Fulfillment; timeline: OrderEvent[];
}

export interface AdminUser { id: string; name: string; email: string; role: AdminRole; isActive: boolean; lastLoginAt: string | null }

export interface ActivityLog {
  id: string; adminId: string; adminName?: string; action: string; entity: string; entityName: string;
  previous?: string; next?: string; createdAt: string;
}

export interface Page<T> { items: T[]; total: number; page: number; pages: number; limit?: number }

/* --- Browser demo store only (no API yet) ------------------------------------------------ */

export interface Coupon {
  id: string; code: string; discountType: "percentage" | "fixed"; value: number;
  minOrder: number; maxDiscount: number | null; startsAt: string; endsAt: string;
  usageLimit: number | null; perCustomerLimit: number | null; used: number;
  productIds: string[]; categoryIds: string[]; isActive: boolean;
}

export interface ContentBlock {
  // Used for homepage sections, banners, shop-by-price, shop-by-weave, offers.
  id: string;
  kind: "homepage" | "banner" | "price" | "weave" | "offer";
  title: string; subtitle: string; imageUrl: string | null; mobileImageUrl?: string | null;
  ctaLabel: string; link: string; sortOrder: number; isActive: boolean;
  startsAt?: string; endsAt?: string; priceMin?: number; priceMax?: number | null; slug?: string;
}

export interface StoreSettings {
  storeName: string; email: string; phone: string; address: string; currency: string;
  instagram: string; facebook: string; youtube: string;
  gstEnabled: boolean; gstRate: number; gstNumber: string;
  freeShippingThreshold: number; flatShippingFee: number; deliveryEstimate: string;
  payments: Record<PaymentMethod, boolean>;
}
