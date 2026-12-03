"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { inr } from "@/lib/format";

const axis = { fontSize: 11, fill: "var(--muted-foreground)" };
const tip = { contentStyle: { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 } };

export function TrendChart({ data, dataKey, money = false, height = 260 }: { data: Record<string, unknown>[]; dataKey: string; money?: boolean; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`g-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--caramel)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--caramel)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} width={money ? 64 : 32} tickFormatter={(v) => (money ? `₹${Math.round(v / 1000)}k` : v)} />
        <Tooltip {...tip} formatter={(v: number) => (money ? inr(v) : v)} />
        <Area type="monotone" dataKey={dataKey} stroke="var(--caramel)" strokeWidth={1.6} fill={`url(#g-${dataKey})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function HBarChart({ data, height = 240 }: { data: { name: string; value: number }[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" tick={axis} width={130} axisLine={false} tickLine={false} />
        <Tooltip {...tip} formatter={(v: number) => inr(v)} cursor={{ fill: "var(--cream)" }} />
        <Bar dataKey="value" fill="var(--khaki)" radius={[0, 3, 3, 0]} barSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}
