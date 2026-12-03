import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "JK Handlooms Admin",
  description: "Admin portal for managing the JK Handlooms business.",
  openGraph: {
    title: "JK Handlooms Admin",
    description: "Admin portal for managing the JK Handlooms business.",
    type: "website",
  },
  twitter: { card: "summary" },
};

export default function Home() {
  redirect("/dashboard");
}
