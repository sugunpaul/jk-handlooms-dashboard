"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductForm, blankProduct } from "@/components/admin/ProductForm";
import { EmptyState } from "@/components/admin/ui";
import { useDB } from "@/lib/data/store";

export function NewProductPage() {
  const [p] = useState(blankProduct);
  return <ProductForm initial={p} isNew />;
}

export function EditProductPage({ id }: { id: string }) {
  const product = useDB((d) => d.products.find((p) => p.id === id));
  if (!product) return <EmptyState title="Product not found" action={<Link href="/products" className="text-caramel underline">Back to products</Link>} />;
  return <ProductForm key={product.id} initial={product} isNew={false} />;
}
