import { CouponsPage } from "@/components/admin/CouponsPage";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Coupons", "Manage Coupons for JK Handlooms.");

export default function Page() {
  return <CouponsPage />;
}
