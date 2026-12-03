"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Product, ProductStatus } from "@/lib/data/types";
import { actions, uid, useDB } from "@/lib/data/store";
import { slugify } from "@/lib/format";
import { Field, PageHeader, Panel, selectCls } from "./ui";
import { ImageManager } from "./ImageManager";

const WEAVES = ["Kanjivaram", "Gadwal", "Banarasi", "Mysore Silk", "Soft Silk", "Cotton", "Other"];

export const blankProduct = (): Product => ({
  id: uid("prd"), name: "", slug: "", sku: "", description: "", categoryId: "", collectionId: null, weave: "Kanjivaram",
  fabric: "", color: "", occasion: "",
  price: 0, compareAtPrice: null, salePrice: null, costPrice: null, stockQuantity: 0, lowStockThreshold: 5, allowBackorder: false,
  status: "draft", isNewArrival: false, isBestseller: false, isFeatured: false, isLimitedEdition: false, isHandloom: true, isPremium: false,
  images: [], publishedAt: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
});

const schema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(150),
  sku: z.string().trim().min(2, "SKU is required").max(40),
  categoryId: z.string().min(1, "Choose a category"),
  price: z.number().positive("Selling price must be above 0"),
});

const flags: { key: keyof Product; label: string }[] = [
  { key: "isNewArrival", label: "New Arrival" }, { key: "isBestseller", label: "Bestseller" }, { key: "isFeatured", label: "Featured" },
  { key: "isLimitedEdition", label: "Limited Edition" }, { key: "isHandloom", label: "Handloom" }, { key: "isPremium", label: "Premium" },
];

export function ProductForm({ initial, isNew }: { initial: Product; isNew: boolean }) {
  const [p, setP] = useState<Product>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const categories = useDB((d) => d.categories.filter((c) => !c.isArchived));
  const collections = useDB((d) => d.collections.filter((c) => !c.isArchived));
  const router = useRouter();
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((s) => ({ ...s, [k]: v }));
  const num = (v: string) => (v === "" ? null : Number(v));
  const mrp = p.compareAtPrice ?? 0;
  const effective = p.salePrice ?? p.price;
  const discount = mrp > 0 && effective > 0 && effective < mrp ? Math.round(((mrp - effective) / mrp) * 100) : 0;

  async function save(status?: ProductStatus) {
    const r = schema.safeParse(p);
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]))); toast.error("Please fix the highlighted fields"); return; }
    if (p.salePrice && p.salePrice >= p.price) { setErrors({ salePrice: "Sale price must be below selling price" }); return; }
    setErrors({}); setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    actions.saveProduct({ ...p, slug: p.slug || slugify(p.name), status: status ?? p.status });
    setSaving(false);
    toast.success(isNew ? "Product created" : "Product saved");
    router.push("/products");
  }

  // Shown in the header and again at the bottom, so a long form can be saved without scrolling back up.
  const formActions = <>
    <Button variant="outline" asChild><Link href="/products">Cancel</Link></Button>
    <Button variant="outline" disabled={saving} onClick={() => save("draft")}>Save draft</Button>
    <Button disabled={saving} onClick={() => save(p.status === "draft" ? "active" : undefined)}>{saving ? "Saving…" : p.status === "draft" ? "Publish" : "Save changes"}</Button>
  </>;

  return (
    <div>
      <PageHeader eyebrow="Catalog · Products" title={isNew ? "Add Product" : p.name || "Edit Product"} actions={formActions} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Product Information">
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <Field label="Product name" className="sm:col-span-2"><Input value={p.name} onChange={(e) => { set("name", e.target.value); if (isNew) set("slug", slugify(e.target.value)); }} aria-invalid={!!errors.name} />{errors.name && <Err m={errors.name} />}</Field>
              <Field label="SKU"><Input value={p.sku} onChange={(e) => set("sku", e.target.value.toUpperCase())} aria-invalid={!!errors.sku} />{errors.sku && <Err m={errors.sku} />}</Field>
              <Field label="URL slug"><Input value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} /></Field>
              <Field label="Category">
                <select className={`${selectCls} w-full`} value={p.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                  <option value="">Select category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>{errors.categoryId && <Err m={errors.categoryId} />}
              </Field>
              <Field label="Weave">
                <select className={`${selectCls} w-full`} value={p.weave} onChange={(e) => set("weave", e.target.value)}>{WEAVES.map((w) => <option key={w}>{w}</option>)}</select>
              </Field>
              <Field label="Collection" className="sm:col-span-2">
                <select className={`${selectCls} w-full`} value={p.collectionId ?? ""} onChange={(e) => set("collectionId", e.target.value || null)}>
                  <option value="">None</option>{collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Description" className="sm:col-span-2"><Textarea rows={5} value={p.description} onChange={(e) => set("description", e.target.value)} /></Field>
            </div>
          </Panel>
          <Panel title="Images">
            <div className="p-5"><ImageManager images={p.images} onChange={(imgs) => set("images", imgs)} productId={p.id} weave={p.weave} slug={p.slug || slugify(p.name)} /></div>
          </Panel>
          <Panel title="Pricing">
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <Field label="MRP / Compare price (₹)"><Input type="number" min={0} value={p.compareAtPrice ?? ""} onChange={(e) => set("compareAtPrice", num(e.target.value))} /></Field>
              <Field label="Selling price (₹)"><Input type="number" min={0} value={p.price || ""} onChange={(e) => set("price", Number(e.target.value))} aria-invalid={!!errors.price} />{errors.price && <Err m={errors.price} />}</Field>
              <Field label="Sale price (₹)" hint="Optional — leave blank for no sale"><Input type="number" min={0} value={p.salePrice ?? ""} onChange={(e) => set("salePrice", num(e.target.value))} />{errors.salePrice && <Err m={errors.salePrice} />}</Field>
              <Field label="Cost price (₹)" hint="Private — never shown to customers"><Input type="number" min={0} value={p.costPrice ?? ""} onChange={(e) => set("costPrice", num(e.target.value))} /></Field>
              <div className="flex items-center justify-between rounded-md bg-cream px-4 py-3 sm:col-span-2">
                <span className="eyebrow">Discount</span>
                <span className="font-display text-2xl font-semibold text-caramel">{discount}% off</span>
              </div>
            </div>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Status">
            <div className="p-5">
              <select className={`${selectCls} w-full`} value={p.status} onChange={(e) => set("status", e.target.value as ProductStatus)}>
                <option value="draft">Draft</option><option value="active">Active</option><option value="out_of_stock">Out of Stock</option><option value="archived">Archived</option>
              </select>
            </div>
          </Panel>
          <Panel title="Inventory">
            <div className="space-y-5 p-5">
              <Field label="Stock quantity"><Input type="number" min={0} value={p.stockQuantity} onChange={(e) => set("stockQuantity", Math.max(0, Number(e.target.value)))} /></Field>
              <Field label="Low stock threshold"><Input type="number" min={0} value={p.lowStockThreshold} onChange={(e) => set("lowStockThreshold", Math.max(0, Number(e.target.value)))} /></Field>
              <label className="flex items-center justify-between text-sm"><span>Allow backorder</span><Switch checked={p.allowBackorder} onCheckedChange={(v) => set("allowBackorder", v)} /></label>
            </div>
          </Panel>
          <Panel title="Flags">
            <div className="divide-y divide-border">
              {flags.map((f) => (
                <label key={f.key} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span>{f.label}</span><Switch checked={p[f.key] as boolean} onCheckedChange={(v) => set(f.key, v as never)} />
                </label>
              ))}
            </div>
          </Panel>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-border pt-6">{formActions}</div>
    </div>
  );
}

const Err = ({ m }: { m: string }) => <span className="text-xs text-destructive">{m}</span>;
