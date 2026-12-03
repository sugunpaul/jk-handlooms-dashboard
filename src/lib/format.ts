export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const titleCase = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export type RangeKey = "today" | "yesterday" | "7d" | "30d" | "month" | "lastMonth" | "year";
export const RANGES: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Today" }, { key: "yesterday", label: "Yesterday" }, { key: "7d", label: "Last 7 Days" },
  { key: "30d", label: "Last 30 Days" }, { key: "month", label: "This Month" }, { key: "lastMonth", label: "Last Month" },
  { key: "year", label: "This Year" },
];

export function rangeBounds(key: RangeKey): [Date, Date] {
  const n = new Date(); const sod = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  switch (key) {
    case "today": return [sod, n];
    case "yesterday": return [new Date(sod.getTime() - 864e5), sod];
    case "7d": return [new Date(n.getTime() - 7 * 864e5), n];
    case "30d": return [new Date(n.getTime() - 30 * 864e5), n];
    case "month": return [new Date(n.getFullYear(), n.getMonth(), 1), n];
    case "lastMonth": return [new Date(n.getFullYear(), n.getMonth() - 1, 1), new Date(n.getFullYear(), n.getMonth(), 1)];
    case "year": return [new Date(n.getFullYear(), 0, 1), n];
  }
}
