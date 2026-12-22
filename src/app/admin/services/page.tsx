import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SimpleCrudClient } from "@/components/admin/SimpleCrudClient";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const items = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl font-medium text-charcoal">All 19 Services</h1>
          <p className="text-sm text-muted">Toggle visibility for any service page instantly.</p>
        </div>
        <Link href="/services" className="text-xs font-semibold text-brass-dark underline">
          View Public Services Page →
        </Link>
      </div>
      <SimpleCrudClient
        entity="service"
        items={items}
        titleKey="title"
        subtitleKey="category"
        imageKey="heroImage"
        allowCreate={false}
        allowDelete={false}
        fields={[]}
      />
    </div>
  );
}
