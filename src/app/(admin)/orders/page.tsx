import { OrdersPage } from "@/components/admin/CommercePages";
import { adminMetadata } from "@/lib/metadata";
import { firstParam, type SearchParams } from "@/lib/search-params";

export const metadata = adminMetadata("Orders", "Manage Orders for JK Handlooms.");

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { status } = await searchParams;
  return <OrdersPage initialStatus={firstParam(status) ?? ""} />;
}
