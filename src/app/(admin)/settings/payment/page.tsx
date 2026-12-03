import { SettingsPage } from "@/components/admin/SettingsPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Payment", "Manage Payment for JK Handlooms.");

export default function Page() {
  return <SettingsPage section="payment" />;
}
