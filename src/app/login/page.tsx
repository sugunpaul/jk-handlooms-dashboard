import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in · JK Handlooms Admin",
  description: "Secure sign-in for JK Handlooms administrators.",
  openGraph: {
    title: "Sign in · JK Handlooms Admin",
    description: "Secure sign-in for JK Handlooms administrators.",
    type: "website",
  },
  twitter: { card: "summary" },
};

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
