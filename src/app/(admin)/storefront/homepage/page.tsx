import { ContentPage } from "@/components/admin/ContentPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Homepage", "Manage Homepage for JK Handlooms.");

export default function Page() {
  return <ContentPage kind="homepage" title="Homepage" />;
}
