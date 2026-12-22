"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  Calculator,
  Calendar,
  ExternalLink,
  FileText,
  HelpCircle,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Settings,
  Share2,
  Wrench,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/visits", label: "Site Visits", icon: Calendar },
  { href: "/admin/rates", label: "Rate Card & Prices", icon: Calculator },
  { href: "/admin/services", label: "Services (19)", icon: Wrench },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/projects", label: "Projects", icon: Briefcase },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/blog", label: "Blog Posts", icon: FileText },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/referrals", label: "Referrals", icon: Share2 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ adminName, adminEmail }: { adminName: string; adminEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-ivory/10 bg-charcoal text-ivory lg:min-h-screen lg:w-64 lg:border-r lg:border-b-0">
      <div className="border-b border-ivory/10 p-5">
        <Link href="/admin" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-brass font-serif text-base font-semibold text-brass-light">
            KD
          </span>
          <div>
            <div className="font-serif text-lg font-medium leading-none">KD Interior</div>
            <div className="mt-1 text-[10px] tracking-[0.18em] text-brass-light uppercase">
              Owner Admin
            </div>
          </div>
        </Link>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-visible">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-2.5 rounded-sm px-3 py-2.5 text-xs font-medium transition ${
                active
                  ? "bg-brass text-charcoal"
                  : "text-ivory/80 hover:bg-charcoal-soft hover:text-ivory"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-ivory/10 p-4 lg:block">
        <div className="truncate text-xs font-semibold text-ivory">{adminName}</div>
        <div className="truncate text-[11px] text-ivory/55">{adminEmail}</div>
        <div className="mt-4 flex flex-col gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-ivory/20 px-3 py-2 text-[11px] text-ivory/85 hover:border-brass"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-charcoal-soft px-3 py-2 text-[11px] text-ivory/85 hover:bg-walnut"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
