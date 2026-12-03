import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { titleCase } from "@/lib/format";
import { Inbox } from "lucide-react";

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
        <h1 className="text-3xl font-semibold text-coffee sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-md border border-border bg-card shadow-soft", className)}>
      {title && (
        <header className="flex items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <h2 className="font-display text-xl font-semibold text-coffee">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

const tone: Record<string, string> = {
  active: "bg-success/10 text-success", delivered: "bg-success/10 text-success", paid: "bg-success/10 text-success",
  in_stock: "bg-success/10 text-success", enabled: "bg-success/10 text-success",
  pending: "bg-warning/15 text-caramel", low_stock: "bg-warning/15 text-caramel", draft: "bg-muted text-muted-foreground",
  processing: "bg-accent text-caramel", confirmed: "bg-accent text-caramel", packed: "bg-accent text-caramel",
  shipped: "bg-beige/40 text-coffee", out_for_delivery: "bg-beige/40 text-coffee",
  cancelled: "bg-destructive/10 text-destructive", failed: "bg-destructive/10 text-destructive", out_of_stock: "bg-destructive/10 text-destructive",
  returned: "bg-muted text-muted-foreground", refunded: "bg-muted text-muted-foreground", archived: "bg-muted text-muted-foreground", disabled: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-sm px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider", tone[status] ?? "bg-muted text-muted-foreground")}>
      {titleCase(status)}
    </span>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <Inbox className="mb-3 size-8 text-khaki" strokeWidth={1.3} />
      <div className="font-display text-xl text-coffee">{title}</div>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Thumb({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  return src ? (
    <img src={src} alt={alt} loading="lazy" className={cn("size-11 shrink-0 rounded-sm border border-border object-cover", className)} />
  ) : (
    <div className={cn("size-11 shrink-0 rounded-sm border border-dashed border-border bg-muted", className)} />
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={cn("whitespace-nowrap px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground", className)}>{children}</th>;
}
export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("px-4 py-3 align-middle text-sm", className)}>{children}</td>;
}
export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse [&_tbody_tr]:border-t [&_tbody_tr]:border-border [&_tbody_tr:hover]:bg-cream/60 [&_thead]:bg-cream/70">
        {children}
      </table>
    </div>
  );
}

export const selectCls = "h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40";

export function Pager({ page, pages, onPage, total }: { page: number; pages: number; onPage: (p: number) => void; total: number }) {
  if (pages <= 1) return <div className="px-5 py-3 text-xs text-muted-foreground">{total} records</div>;
  return (
    <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground">
      <span>{total} records · page {page} of {pages}</span>
      <div className="flex gap-1">
        <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded border border-border px-2.5 py-1 hover:bg-accent disabled:opacity-40">Previous</button>
        <button disabled={page >= pages} onClick={() => onPage(page + 1)} className="rounded border border-border px-2.5 py-1 hover:bg-accent disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}

export function paginate<T>(rows: T[], page: number, size = 10) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(page, pages);
  return { rows: rows.slice((p - 1) * size, p * size), pages, page: p };
}
