"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Copy, Archive, Eye, MoreHorizontal, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { actions, useDB } from "@/lib/data/store";
import { inr } from "@/lib/format";
import { useDebounce } from "@/hooks/use-debounce";
import { EmptyState, PageHeader, Panel, Pager, StatusBadge, TableWrap, Td, Th, Thumb, paginate, selectCls } from "@/components/admin/ui";

export function ProductsPage() {
  const products = useDB((d) => d.products);
  const categories = useDB((d) => d.categories);
  const router = useRouter();
  const [q, setQ] = useState(""); const dq = useDebounce(q);
  const [cat, setCat] = useState(""); const [weave, setWeave] = useState(""); const [stock, setStock] = useState("");
  const [status, setStatus] = useState(""); const [price, setPrice] = useState(""); const [sort, setSort] = useState("updated");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";
  const weaves = [...new Set(products.map((p) => p.weave))];

  const filtered = useMemo(() => {
    let r = products.filter((p) => {
      const s = dq.toLowerCase();
      if (s && !p.name.toLowerCase().includes(s) && !p.sku.toLowerCase().includes(s)) return false;
      if (cat && p.categoryId !== cat) return false;
      if (weave && p.weave !== weave) return false;
      if (status ? p.status !== status : p.status === "archived") return false;
      if (stock === "low" && !(p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold)) return false;
      if (stock === "out" && p.stockQuantity !== 0) return false;
      if (stock === "in" && p.stockQuantity <= p.lowStockThreshold) return false;
      const ep = p.salePrice ?? p.price;
      if (price === "5" && ep >= 5000) return false;
      if (price === "10" && ep >= 10000) return false;
      if (price === "25" && ep >= 25000) return false;
      if (price === "25+" && ep < 25000) return false;
      return true;
    });
    r = [...r].sort((a, b) => sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "name" ? a.name.localeCompare(b.name) : sort === "stock" ? a.stockQuantity - b.stockQuantity : b.updatedAt.localeCompare(a.updatedAt));
    return r;
  }, [products, dq, cat, weave, status, stock, price, sort]);
  const pg = paginate(filtered, page);
  const reset = (fn: (v: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => { fn(e.target.value); setPage(1); };

  return (
    <div>
      <PageHeader eyebrow="Catalog" title="Products" description={`${products.filter((p) => p.status !== "archived").length} sarees in the catalog`}
        actions={<Button asChild><Link href="/products/new"><Plus className="size-4" /> Add Product</Link></Button>} />
      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search products or SKU" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="pl-9" />
          </div>
          <select className={selectCls} value={cat} onChange={reset(setCat)}><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select className={selectCls} value={weave} onChange={reset(setWeave)}><option value="">All weaves</option>{weaves.map((w) => <option key={w}>{w}</option>)}</select>
          <select className={selectCls} value={stock} onChange={reset(setStock)}><option value="">Any stock</option><option value="in">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
          <select className={selectCls} value={status} onChange={reset(setStatus)}><option value="">Status (live)</option><option value="active">Active</option><option value="draft">Draft</option><option value="out_of_stock">Out of stock</option><option value="archived">Archived</option></select>
          <select className={selectCls} value={price} onChange={reset(setPrice)}><option value="">Any price</option><option value="5">Under ₹5,000</option><option value="10">Under ₹10,000</option><option value="25">Under ₹25,000</option><option value="25+">₹25,000+</option></select>
          <select className={selectCls} value={sort} onChange={(e) => setSort(e.target.value)}><option value="updated">Recently updated</option><option value="name">Name A–Z</option><option value="price-asc">Price low–high</option><option value="price-desc">Price high–low</option><option value="stock">Stock low–high</option></select>
        </div>
        {pg.rows.length === 0 ? <EmptyState title="No products found" description="Try adjusting your filters or add a new saree." /> : (
          <TableWrap>
            <thead><tr><Th>Image</Th><Th>Product</Th><Th>SKU</Th><Th>Category</Th><Th>Weave</Th><Th>Price</Th><Th>Sale</Th><Th>Stock</Th><Th>Status</Th><Th>Featured</Th><Th /></tr></thead>
            <tbody>
              {pg.rows.map((p) => (
                <tr key={p.id}>
                  <Td><Thumb src={p.images.find((i) => i.isPrimary)?.url ?? p.images[0]?.url} alt={p.name} /></Td>
                  <Td><Link href={`/products/${p.id}`} className="font-medium hover:text-caramel">{p.name}</Link></Td>
                  <Td className="font-mono text-xs text-muted-foreground">{p.sku}</Td>
                  <Td>{catName(p.categoryId)}</Td><Td>{p.weave}</Td>
                  <Td>{inr(p.price)}</Td><Td>{p.salePrice ? <span className="font-semibold text-caramel">{inr(p.salePrice)}</span> : "—"}</Td>
                  <Td className={p.stockQuantity <= p.lowStockThreshold ? "font-semibold text-destructive" : ""}>{p.stockQuantity}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td><button aria-label="Toggle featured" onClick={() => actions.toggleFeatured(p.id)}><Star className={`size-4 ${p.isFeatured ? "fill-khaki text-khaki" : "text-border"}`} /></button></Td>
                  <Td>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="rounded p-1.5 hover:bg-accent" aria-label="Actions"><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/products/${p.id}`)}><Eye /> View</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/products/${p.id}`)}><Pencil /> Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { actions.duplicateProduct(p.id); toast.success("Product duplicated as draft"); }}><Copy /> Duplicate</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { actions.archiveProduct(p.id); toast.success("Product archived"); }}><Archive /> Archive</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => setToDelete(p.id)}><Trash2 /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
        <Pager page={pg.page} pages={pg.pages} onPage={setPage} total={filtered.length} />
      </Panel>
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">Delete permanently?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone. Archiving hides the product while keeping its history — usually the better choice.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (toDelete) { actions.archiveProduct(toDelete); toast.success("Archived instead"); } setToDelete(null); }} className="bg-secondary text-secondary-foreground hover:bg-accent">Archive instead</AlertDialogAction>
            <AlertDialogAction onClick={() => { if (toDelete) { actions.deleteProduct(toDelete); toast.success("Product deleted"); } setToDelete(null); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
