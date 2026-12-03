import { OrderDetailPage } from "@/components/admin/CommercePages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Order Details", "Manage Order Details for JK Handlooms.");

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetailPage id={id} />;
}
