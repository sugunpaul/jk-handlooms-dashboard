import { AdminUsersPage } from "@/components/admin/SettingsPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Admin Users", "Manage Admin Users for JK Handlooms.");

export default function Page() {
  return <AdminUsersPage />;
}
