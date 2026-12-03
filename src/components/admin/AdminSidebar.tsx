"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, FolderTree, Layers, Boxes, ShoppingBag, Users, BarChart3, TicketPercent,
  Gift, Home, Image, Sparkles, Award, IndianRupee, Scissors, Store, Truck, CreditCard, ShieldCheck, History, LogOut,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import logo from "@/assets/jk-logo.png";
import { signOut, useSession } from "@/lib/auth";

type Item = { title: string; url: string; icon: typeof Package; exact?: boolean };
const groups: { label?: string; items: Item[] }[] = [
  { items: [{ title: "Dashboard", url: "/dashboard", icon: LayoutDashboard }] },
  { label: "Catalog", items: [
    { title: "Products", url: "/products", icon: Package },
    { title: "Categories", url: "/categories", icon: FolderTree },
    { title: "Collections", url: "/collections", icon: Layers },
  ] },
  { label: "Inventory", items: [{ title: "Inventory", url: "/inventory", icon: Boxes }] },
  { label: "Orders", items: [{ title: "Orders", url: "/orders", icon: ShoppingBag }] },
  { label: "Customers", items: [{ title: "Customers", url: "/customers", icon: Users }] },
  { label: "Analytics", items: [{ title: "Sales & Analytics", url: "/analytics", icon: BarChart3 }] },
  { label: "Marketing", items: [
    { title: "Coupons", url: "/marketing/coupons", icon: TicketPercent },
    { title: "Offers", url: "/marketing/offers", icon: Gift },
  ] },
  { label: "Storefront", items: [
    { title: "Homepage", url: "/storefront/homepage", icon: Home },
    { title: "Banners", url: "/storefront/banners", icon: Image },
    { title: "New Arrivals", url: "/storefront/new-arrivals", icon: Sparkles },
    { title: "Bestsellers", url: "/storefront/bestsellers", icon: Award },
    { title: "Shop By Price", url: "/storefront/shop-by-price", icon: IndianRupee },
    { title: "Shop By Weave", url: "/storefront/shop-by-weave", icon: Scissors },
  ] },
  { label: "Settings", items: [
    { title: "Store", url: "/settings", icon: Store, exact: true },
    { title: "Shipping", url: "/settings/shipping", icon: Truck },
    { title: "Payment", url: "/settings/payment", icon: CreditCard },
    { title: "Admin Users", url: "/settings/admin-users", icon: ShieldCheck },
    { title: "Activity Log", url: "/settings/activity", icon: History },
  ] },
];

export function AdminSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const path = usePathname();
  const session = useSession();
  const router = useRouter();
  const active = (i: Item) => (i.exact ? path === i.url : path === i.url || path.startsWith(i.url + "/"));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-3 px-1 py-2">
          <img src={logo.src} alt="JK Handlooms" className="size-9 shrink-0 rounded-full" />
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-display text-lg font-semibold tracking-[0.12em] text-coffee">JK HANDLOOMS</div>
              <div className="eyebrow !text-[0.6rem]">Admin</div>
            </div>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g, gi) => (
          <SidebarGroup key={gi} className="py-1">
            {g.label && <SidebarGroupLabel className="eyebrow !text-[0.6rem]">{g.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={active(item)} tooltip={item.title}
                      className="data-[active=true]:bg-accent data-[active=true]:font-semibold data-[active=true]:text-caramel">
                      <Link href={item.url} onClick={() => setOpenMobile(false)}>
                        <item.icon className="size-4" strokeWidth={1.6} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-1 py-1">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-caramel font-display text-sm text-primary-foreground">
            {session?.name?.[0] ?? "A"}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{session?.name ?? "Admin"}</div>
              <div className="truncate text-xs capitalize text-muted-foreground">{session?.role}</div>
            </div>
          )}
          {!collapsed && (
            <button aria-label="Log out" onClick={() => { signOut(); router.replace("/login"); }}
              className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-caramel">
              <LogOut className="size-4" />
            </button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
