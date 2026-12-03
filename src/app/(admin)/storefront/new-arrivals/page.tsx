import { ProductSelectionPage } from "@/components/admin/ContentPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("New Arrivals", "Manage New Arrivals for JK Handlooms.");

export default function Page() {
  return <ProductSelectionPage flag="isNewArrival" title="New Arrivals" />;
}
