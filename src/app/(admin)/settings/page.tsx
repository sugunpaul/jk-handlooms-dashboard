import { SettingsPage } from "@/components/admin/SettingsPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Store Settings", "Manage Store Settings for JK Handlooms.");

export default function Page() {
  return <SettingsPage section="store" />;
}
