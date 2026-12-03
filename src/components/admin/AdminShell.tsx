"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { LogOut } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { checkSession, signOut, useAuthState } from "@/lib/auth";

const noopSubscribe = () => () => {};

/**
 * The single auth gate for every admin page. It renders nothing on the server, asks the API
 * who is signed in on first load, and sends signed-out visitors to /login?redirect=<path>.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const auth = useAuthState();
  const session = auth.status === "signed-in" ? auth.session : null;
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Network errors leave the user signed out, which sends them to /login below.
    if (hydrated && auth.status === "unknown") checkSession().catch(() => {});
  }, [hydrated, auth.status]);

  useEffect(() => {
    if (hydrated && auth.status === "signed-out") router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
  }, [hydrated, auth.status, pathname, router]);

  if (!hydrated || !session) return null;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AdminSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
            <SidebarTrigger className="text-caramel" />
            <div className="h-5 w-px bg-border" />
            <span className="eyebrow hidden sm:inline">Business Portal</span>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden text-sm text-muted-foreground sm:inline">{session?.email}</span>
              <button onClick={() => { signOut(); router.replace("/login"); }}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-semibold text-caramel transition-colors hover:bg-accent">
                <LogOut className="size-3.5" /> Logout
              </button>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-8 sm:px-8 animate-in fade-in duration-300">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
