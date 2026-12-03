import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({ label, value, change, note = "vs previous period", accent }: { label: string; value: string; change?: number; note?: string; accent?: boolean }) {
  const up = (change ?? 0) >= 0;
  return (
    <div className={cn("rounded-md border border-border bg-card p-5 shadow-soft transition-shadow hover:shadow-md", accent && "border-t-2 border-t-caramel")}>
      <div className="eyebrow">{label}</div>
      <div className="mt-3 font-display text-3xl font-semibold text-coffee">{value}</div>
      {change !== undefined && (
        <div className="mt-2 flex items-center gap-1.5 text-xs">
          <span className={cn("inline-flex items-center font-semibold", up ? "text-success" : "text-destructive")}>
            {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="text-muted-foreground">{note}</span>
        </div>
      )}
      {change === undefined && <div className="mt-2 text-xs text-muted-foreground">{note}</div>}
    </div>
  );
}

export function RangeSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { key: string; label: string }[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-md border border-input bg-background px-3 text-sm font-medium text-coffee focus:outline-none focus:ring-2 focus:ring-ring/40">
      {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
    </select>
  );
}
