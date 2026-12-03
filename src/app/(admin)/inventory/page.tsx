import { InventoryPage } from "@/components/admin/InventoryPage";
import { adminMetadata } from "@/lib/metadata";
import { firstParam, type SearchParams } from "@/lib/search-params";

export const metadata = adminMetadata("Inventory", "Manage Inventory for JK Handlooms.");

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q } = await searchParams;
  return <InventoryPage initialQuery={firstParam(q) ?? ""} />;
}
