import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  Calendar,
  Eye,
  EyeOff,
  Inbox,
  TrendingUp,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { formatINR } from "@/lib/estimator";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [
    newEnquiriesCount,
    totalEnquiriesCount,
    upcomingVisitsCount,
    recentEnquiries,
    activePipeline,
    roomStats,
    settings,
  ] = await Promise.all([
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.enquiry.count(),
    prisma.siteVisit.count({ where: { status: { in: ["REQUESTED", "CONFIRMED"] } } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { snapshot: { select: { total: true } } },
    }),
    prisma.enquiry.findMany({
      where: { status: { notIn: ["LOST", "COMPLETED"] } },
      select: { estimatedPipeline: true },
    }),
    prisma.enquiryRoom.groupBy({
      by: ["roomLabel"],
      _count: { roomLabel: true },
      orderBy: { _count: { roomLabel: "desc" } },
      take: 5,
    }),
    getSiteSettings(),
  ]);

  const pipelineValue = activePipeline.reduce(
    (sum, e) => sum + (e.estimatedPipeline || 0),
    0
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
            Overview
          </span>
          <h1 className="font-serif text-4xl font-medium text-charcoal">
            Welcome back, {session.name}
          </h1>
        </div>
        <Link
          href="/admin/rates"
          className={`inline-flex items-center gap-2 rounded-sm border px-4 py-2.5 text-xs font-semibold tracking-wide uppercase ${
            settings.showPublicPrices
              ? "border-sage bg-sage-light text-charcoal"
              : "border-brass bg-amber-50 text-walnut"
          }`}
        >
          {settings.showPublicPrices ? (
            <>
              <Eye className="h-4 w-4" /> Public Estimates: ON
            </>
          ) : (
            <>
              <EyeOff className="h-4 w-4" /> Public Estimates: OFF (Sample Mode)
            </>
          )}
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="luxury-card rounded-sm p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-muted uppercase">
            <span>New Enquiries</span>
            <Inbox className="h-4 w-4 text-brass-dark" />
          </div>
          <div className="mt-3 font-serif text-4xl font-medium text-charcoal">
            {newEnquiriesCount}
          </div>
          <div className="mt-1 text-xs text-muted">{totalEnquiriesCount} total enquiries</div>
        </div>

        <div className="luxury-card rounded-sm p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-muted uppercase">
            <span>Active Site Visits</span>
            <Calendar className="h-4 w-4 text-brass-dark" />
          </div>
          <div className="mt-3 font-serif text-4xl font-medium text-charcoal">
            {upcomingVisitsCount}
          </div>
          <Link href="/admin/visits" className="mt-1 inline-block text-xs text-brass-dark underline">
            Open calendar →
          </Link>
        </div>

        <div className="luxury-card rounded-sm p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-muted uppercase">
            <span>Pipeline Value</span>
            <TrendingUp className="h-4 w-4 text-brass-dark" />
          </div>
          <div className="mt-3 font-serif text-3xl font-medium text-charcoal">
            {formatINR(pipelineValue)}
          </div>
          <div className="mt-1 text-xs text-muted">Active enquiries (excl. Lost/Done)</div>
        </div>

        <div className="luxury-card rounded-sm p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-muted uppercase">
            <span>Rate Card</span>
            <Calculator className="h-4 w-4 text-brass-dark" />
          </div>
          <div className="mt-3 font-serif text-2xl font-medium text-charcoal">
            {settings.showPublicPrices ? "Live" : "Hidden"}
          </div>
          <Link href="/admin/rates" className="mt-1 inline-block text-xs text-brass-dark underline">
            Review & edit rates →
          </Link>
        </div>
      </div>

      {/* Popular Services + Recent Enquiries */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="luxury-card rounded-sm p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium text-charcoal">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-xs font-semibold text-brass-dark">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <div className="rounded-sm bg-ivory p-8 text-center text-sm text-muted">
              No enquiries received yet. Submit a test enquiry on the public Cost Estimator to see it here!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead className="border-b border-line text-[10px] font-semibold tracking-wider text-muted uppercase">
                  <tr>
                    <th className="py-2.5 pr-3">ID</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Source</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5">Est. Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {recentEnquiries.map((e) => (
                    <tr key={e.id} className="hover:bg-ivory">
                      <td className="py-3 pr-3 font-semibold text-brass-dark">
                        <Link href={`/admin/enquiries/${e.id}`} className="hover:underline">
                          {e.requestId}
                        </Link>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-charcoal">{e.name}</div>
                        <div className="text-muted">{e.phone}</div>
                      </td>
                      <td className="py-3 pr-3 text-muted">{e.source}</td>
                      <td className="py-3 pr-3">
                        <span className="rounded-sm bg-ivory-deep px-2 py-0.5 text-[10px] font-semibold text-charcoal uppercase">
                          {e.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 font-medium">
                        {e.snapshot?.total ? formatINR(e.snapshot.total) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="luxury-card rounded-sm p-6 lg:col-span-4">
          <h2 className="mb-4 font-serif text-2xl font-medium text-charcoal">Popular Rooms</h2>
          {roomStats.length === 0 ? (
            <p className="text-sm text-muted">
              Room popularity charts appear automatically as customers submit estimates.
            </p>
          ) : (
            <div className="space-y-3">
              {roomStats.map((rs) => (
                <div key={rs.roomLabel} className="flex items-center justify-between rounded-sm bg-ivory px-3.5 py-2.5 text-sm">
                  <span className="text-charcoal">{rs.roomLabel}</span>
                  <span className="rounded-sm bg-charcoal px-2 py-0.5 text-xs font-semibold text-brass-light">
                    {rs._count.roomLabel}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
