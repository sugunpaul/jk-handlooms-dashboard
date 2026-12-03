import { CatalogPage } from "@/components/admin/CatalogPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Collections", "Manage Collections for JK Handlooms.");

export default function Page() {
  return <CatalogPage kind="collections" />;
}
