import { SettingsPage } from "@/components/admin/SettingsPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Shipping", "Manage Shipping for JK Handlooms.");

export default function Page() {
  return <SettingsPage section="shipping" />;
}
