import { ContentPage } from "@/components/admin/ContentPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Banners", "Manage Banners for JK Handlooms.");

export default function Page() {
  return <ContentPage kind="banner" title="Banners" />;
}
