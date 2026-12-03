import { ContentPage } from "@/components/admin/ContentPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Shop By Price", "Manage Shop By Price for JK Handlooms.");

export default function Page() {
  return <ContentPage kind="price" title="Shop By Price" />;
}
