import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

// Every admin page lives in this route group, behind the AdminShell auth gate.
export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <AdminShell>{children}</AdminShell>;
}
