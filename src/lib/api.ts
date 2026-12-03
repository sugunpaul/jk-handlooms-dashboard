/**
 * Client for the jk-handlooms Express API (jk-handlooms/apps/api), the dashboard's only backend.
 *
 * Requests go to same-origin `/api/*` paths, which `next.config.ts` rewrites to `API_BASE_URL`,
 * so the API's httpOnly admin session cookie (jk_admin_session, SameSite=Strict) is sent
 * automatically. Every admin endpoint re-checks the session and role on the server; nothing
 * here is trusted for access control.
 */
import type {
  ActivityLog, AdminRole, AdminUser, Category, Collection, Customer, InventoryTransaction, Order,
  OrderStatus, Page, PaymentStatus, Permission, Product, ProductStatus,
} from "./data/types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Extra fields from the error body, e.g. { field: "slug" } or { allowed: [...] }. */
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Fired when the API says the admin session is gone (expired, revoked or role removed). */
export const SESSION_EXPIRED_EVENT = "jk-admin:session-expired";

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      credentials: "same-origin",
      headers: { ...(init.body !== undefined ? { "content-type": "application/json" } : {}), ...init.headers },
    });
  } catch {
    throw new ApiError("We couldn't reach the server. Check your connection and try again.", 0);
  }

  const body = (await response.json().catch(() => null)) as ({ error?: string } & Record<string, unknown>) | null;
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/admin/auth/") && typeof window !== "undefined") {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new ApiError(body?.error ?? "Something went wrong. Please try again.", response.status, body ?? {});
  }
  return body as T;
}

const send = <T>(method: string, path: string, body: unknown = {}) => apiFetch<T>(path, { method, body: JSON.stringify(body) });
const qs = (params: Record<string, string | number | boolean | null | undefined>) => {
  const search = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => [k, String(v)])).toString();
  return search ? `?${search}` : "";
};

export interface AdminSession { id: string; email: string; name: string; role: AdminRole; permissions: readonly (Permission | "*")[] }

export interface ProductQuery {
  q?: string; categoryId?: string; weave?: string; status?: ProductStatus | "all" | "";
  stock?: "in" | "low" | "out" | ""; price?: "5" | "10" | "25" | "25+" | "";
  flag?: "isNewArrival" | "isBestseller" | "isFeatured" | ""; sort?: "updated" | "name" | "price-asc" | "price-desc" | "stock";
  page?: number; limit?: number; all?: boolean;
}

/** What the product form sends: the product fields plus image references (ImageKit fileIds). */
export type ProductInput = Omit<Product, "id" | "images" | "publishedAt" | "createdAt" | "updatedAt" | "slug"> & {
  slug?: string;
  images: { fileId: string; altText: string; isPrimary: boolean; sortOrder: number }[];
  /** Stock level the form was loaded with; the API refuses the stock change if it moved since. */
  expectedStockQuantity?: number;
};

export type TaxonomyInput = Pick<Category, "name" | "slug" | "description" | "sortOrder" | "isActive" | "isArchived"> & {
  image: { fileId: string; altText?: string } | null;
  productIds?: string[];
};

export interface OrderQuery { q?: string; status?: OrderStatus | ""; paymentStatus?: PaymentStatus | ""; from?: string; to?: string; page?: number; limit?: number; all?: boolean }

export interface UploadAuth { token: string; expire: number; signature: string; publicKey: string; urlEndpoint: string; uploadUrl: string; folder: string; maxFileSize: number }
export type ImageFolder = "products" | "categories" | "banners" | "promotional";

const flag = (all?: boolean) => (all ? "1" : undefined);

export const api = {
  health: () => apiFetch<{ status: "ok"; database: "connected" | "disconnected"; imagekit?: string }>("/health"),

  auth: {
    login: (email: string, password: string) => send<{ admin: AdminSession }>("POST", "/admin/auth/login", { email, password }),
    me: () => apiFetch<{ admin: AdminSession }>("/admin/auth/me"),
    logout: () => send<{ ok: true }>("POST", "/admin/auth/logout"),
  },

  products: {
    list: ({ all, ...q }: ProductQuery = {}) => apiFetch<Page<Product> & { weaves: string[] }>(`/admin/products${qs({ ...q, all: flag(all) })}`),
    get: (id: string) => apiFetch<{ product: Product }>(`/admin/products/${encodeURIComponent(id)}`),
    create: (input: ProductInput) => send<{ product: Product }>("POST", "/admin/products", input),
    update: (id: string, input: Partial<ProductInput>) => send<{ product: Product }>("PATCH", `/admin/products/${encodeURIComponent(id)}`, input),
    publish: (id: string) => send<{ product: Product }>("PATCH", `/admin/products/${encodeURIComponent(id)}/publish`),
    unpublish: (id: string) => send<{ product: Product }>("PATCH", `/admin/products/${encodeURIComponent(id)}/unpublish`),
    setStatus: (id: string, status: ProductStatus) => send<{ product: Product }>("PATCH", `/admin/products/${encodeURIComponent(id)}/status`, { status }),
    setFlags: (id: string, flags: Partial<Pick<Product, "isNewArrival" | "isBestseller" | "isFeatured" | "isLimitedEdition" | "isHandloom" | "isPremium">>) =>
      send<{ product: Product }>("PATCH", `/admin/products/${encodeURIComponent(id)}/flags`, flags),
    duplicate: (id: string) => send<{ product: Product }>("POST", `/admin/products/${encodeURIComponent(id)}/duplicate`),
    remove: (id: string) => send<{ ok: true }>("DELETE", `/admin/products/${encodeURIComponent(id)}`),
  },

  categories: {
    list: () => apiFetch<{ items: Category[] }>("/admin/categories"),
    create: (input: TaxonomyInput) => send<{ item: Category }>("POST", "/admin/categories", input),
    update: (id: string, input: TaxonomyInput) => send<{ item: Category }>("PATCH", `/admin/categories/${encodeURIComponent(id)}`, input),
  },
  collections: {
    list: () => apiFetch<{ items: Collection[] }>("/admin/collections"),
    create: (input: TaxonomyInput) => send<{ item: Collection }>("POST", "/admin/collections", input),
    update: (id: string, input: TaxonomyInput) => send<{ item: Collection }>("PATCH", `/admin/collections/${encodeURIComponent(id)}`, input),
  },

  imagekit: {
    auth: (folder: ImageFolder) => send<UploadAuth>("POST", "/admin/imagekit/auth", { folder }),
    /** Deletes an uploaded file that was never saved to a record (the API refuses anything in use). */
    discard: (fileId: string) => send<{ ok: true }>("DELETE", `/admin/imagekit/files/${encodeURIComponent(fileId)}`),
  },

  inventory: {
    adjust: (productId: string, adjustment: number, reason: string) =>
      send<{ stockQuantity: number; status: ProductStatus }>("POST", "/admin/inventory/adjust", { productId, adjustment, reason }),
    transactions: (q: { productId?: string; page?: number; limit?: number } = {}) => apiFetch<Page<InventoryTransaction>>(`/admin/inventory/transactions${qs(q)}`),
  },

  orders: {
    list: ({ all, ...q }: OrderQuery = {}) => apiFetch<Page<Order> & { statusCounts: Partial<Record<OrderStatus, number>> }>(`/admin/orders${qs({ ...q, all: flag(all) })}`),
    get: (id: string) => apiFetch<{ order: Order }>(`/admin/orders/${encodeURIComponent(id)}`),
    setStatus: (id: string, status: OrderStatus, note = "") => send<{ order: Order }>("PATCH", `/admin/orders/${encodeURIComponent(id)}/status`, { status, note }),
    accept: (id: string, note = "") => send<{ order: Order }>("PATCH", `/admin/orders/${encodeURIComponent(id)}/accept`, { note }),
    reject: (id: string, reason: string) => send<{ order: Order }>("PATCH", `/admin/orders/${encodeURIComponent(id)}/reject`, { reason }),
    setPayment: (id: string, paymentStatus: PaymentStatus, note = "") => send<{ order: Order }>("PATCH", `/admin/orders/${encodeURIComponent(id)}/payment`, { paymentStatus, note }),
    setShipping: (id: string, input: { carrier: string; trackingNumber: string; trackingUrl: string }) =>
      send<{ order: Order }>("PATCH", `/admin/orders/${encodeURIComponent(id)}/shipping`, input),
  },

  customers: (q: { q?: string; page?: number; limit?: number; all?: boolean } = {}) =>
    apiFetch<Page<Customer>>(`/admin/customers${qs({ ...q, all: flag(q.all) })}`),
  activity: (q: { q?: string; entity?: string; page?: number; limit?: number } = {}) => apiFetch<Page<ActivityLog>>(`/admin/activity${qs(q)}`),
  admins: () => apiFetch<{ items: AdminUser[] }>("/admin/admins"),
};
