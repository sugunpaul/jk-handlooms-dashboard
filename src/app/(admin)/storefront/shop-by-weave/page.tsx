import { ContentPage } from "@/components/admin/ContentPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Shop By Weave", "Manage Shop By Weave for JK Handlooms.");

export default function Page() {
  return <ContentPage kind="weave" title="Shop By Weave" />;
}
