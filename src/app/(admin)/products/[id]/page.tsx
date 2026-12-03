import { EditProductPage } from "@/components/admin/ProductPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Edit Product", "Update a saree listing.");

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditProductPage id={id} />;
}
