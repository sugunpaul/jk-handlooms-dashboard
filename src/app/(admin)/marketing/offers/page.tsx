import { ContentPage } from "@/components/admin/ContentPages";
import { adminMetadata } from "@/lib/metadata";

export const metadata = adminMetadata("Offers", "Manage Offers for JK Handlooms.");

export default function Page() {
  return <ContentPage kind="offer" title="Offers" />;
}
