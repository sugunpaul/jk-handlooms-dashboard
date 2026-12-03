import { ProductSelectionPage } from "@/components/admin/ContentPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Bestsellers", "Manage Bestsellers for JK Handlooms.");

export default function Page() {
  return <ProductSelectionPage flag="isBestseller" title="Bestsellers" />;
}
