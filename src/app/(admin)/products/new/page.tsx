import { NewProductPage } from "@/components/admin/ProductPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Add Product", "Create a new saree listing.");

export default function Page() {
  return <NewProductPage />;
}
