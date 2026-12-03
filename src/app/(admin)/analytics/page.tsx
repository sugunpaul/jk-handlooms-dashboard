import { AnalyticsPage } from "@/components/admin/AnalyticsPage";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Sales & Analytics", "Manage Sales & Analytics for JK Handlooms.");

export default function Page() {
  return <AnalyticsPage />;
}
