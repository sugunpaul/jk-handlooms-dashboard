import { ActivityPage } from "@/components/admin/SettingsPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Activity", "Manage Activity for JK Handlooms.");

export default function Page() {
  return <ActivityPage />;
}
