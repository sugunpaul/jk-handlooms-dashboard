import { ProductsPage } from "@/components/admin/ProductsPage";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Products", "Manage the JK Handlooms saree catalog.");

export default function Page() {
  return <ProductsPage />;
}
