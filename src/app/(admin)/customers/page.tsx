import { CustomersPage } from "@/components/admin/CommercePages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Customers", "Manage Customers for JK Handlooms.");

export default function Page() {
  return <CustomersPage />;
}
