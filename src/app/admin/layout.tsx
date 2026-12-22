import React from "react";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getAdminSession } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Check whether this is /admin/login — let login render without sidebar
  const headerList = await headers();
  const pathname = headerList.get("x-invoke-path") || "";
  if (pathname.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  const session = await getAdminSession();
  // Note: because Next App Router layouts wrap sibling pages including /admin/login,
  // we'll actually protect individual admin pages and render sidebar only when logged in!
  if (!session) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-ivory lg:flex-row">
      <AdminSidebar adminName={session.name} adminEmail={session.email} />
      <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
