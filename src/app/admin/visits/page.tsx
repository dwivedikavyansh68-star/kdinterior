import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { VisitsClient } from "@/components/admin/VisitsClient";

export const dynamic = "force-dynamic";

export default async function AdminVisitsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const visits = await prisma.siteVisit.findMany({ orderBy: { visitDate: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
          Schedule
        </span>
        <h1 className="font-serif text-4xl font-medium text-charcoal">Site Visits Calendar</h1>
      </div>
      <VisitsClient
        initialVisits={visits.map((v) => ({
          ...v,
          visitDate: v.visitDate.toISOString(),
        }))}
      />
    </div>
  );
}
