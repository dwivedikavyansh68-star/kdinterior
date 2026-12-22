import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { formatINR } from "@/lib/estimator";
import { ENQUIRY_STATUSES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { q = "", status = "ALL" } = await searchParams;
  const query = q.trim();

  const enquiries = await prisma.enquiry.findMany({
    where: {
      ...(status !== "ALL" ? { status } : {}),
      ...(query
        ? {
            OR: [
              { requestId: { contains: query } },
              { name: { contains: query } },
              { phone: { contains: query } },
              { city: { contains: query } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      snapshot: { select: { total: true, isFinalized: true } },
      _count: { select: { uploadedFiles: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
            Customer Inbox
          </span>
          <h1 className="font-serif text-4xl font-medium text-charcoal">Enquiries</h1>
        </div>
        <a
          href="/api/admin/enquiries/export"
          className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </a>
      </div>

      {/* Search & Status Filter */}
      <form className="luxury-card flex flex-col gap-3 rounded-sm p-4 sm:flex-row">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Search by Request ID, name, phone, or city..."
          className="flex-1 rounded-sm border border-line bg-ivory px-3.5 py-2 text-sm focus:border-brass focus:outline-none"
        />
        <select
          name="status"
          defaultValue={status}
          className="rounded-sm border border-line bg-ivory px-3.5 py-2 text-sm focus:border-brass focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-sm bg-charcoal px-5 py-2 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
        >
          Filter
        </button>
      </form>

      {/* Table */}
      <div className="luxury-card overflow-x-auto rounded-sm">
        {enquiries.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted">
            No enquiries match your current filter.
          </div>
        ) : (
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-line bg-ivory-deep text-[10px] font-semibold tracking-wider text-muted uppercase">
              <tr>
                <th className="px-4 py-3">Request ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">City / Property</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Estimate</th>
                <th className="px-4 py-3">Files</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {enquiries.map((e) => (
                <tr key={e.id} className="hover:bg-ivory">
                  <td className="px-4 py-3 font-semibold text-brass-dark">{e.requestId}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-charcoal">{e.name}</div>
                    <div className="text-muted">{e.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {[e.city, e.bhk].filter(Boolean).join(" • ") || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted">{e.source}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-sm bg-ivory-deep px-2 py-0.5 text-[10px] font-semibold text-charcoal uppercase">
                      {e.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {e.snapshot?.total ? formatINR(e.snapshot.total) : "—"}
                    {e.snapshot?.isFinalized && (
                      <span className="ml-1 text-[10px] text-sage">(Final)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted">{e._count.uploadedFiles}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/enquiries/${e.id}`}
                      className="rounded-sm border border-charcoal px-3 py-1.5 text-[11px] font-semibold text-charcoal hover:bg-charcoal hover:text-ivory"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
