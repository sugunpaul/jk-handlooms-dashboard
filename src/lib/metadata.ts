import type { Metadata } from "next";

/** Page metadata for admin screens: "<title> · JK Handlooms Admin". */
export function adminMetadata(title: string, description: string): Metadata {
  const fullTitle = `${title} · JK Handlooms Admin`;
  return {
    title: fullTitle,
    description,
    openGraph: { title: fullTitle, description, type: "website" },
    twitter: { card: "summary" },
  };
}
