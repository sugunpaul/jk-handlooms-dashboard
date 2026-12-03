import { DashboardPage } from "@/components/admin/DashboardPage";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Dashboard", "JK Handlooms business overview.");

export default function Page() {
  return <DashboardPage />;
}
