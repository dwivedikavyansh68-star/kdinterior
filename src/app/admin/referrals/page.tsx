import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminReferralsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const referrals = await prisma.referral.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-medium text-charcoal">Customer Referrals</h1>
      <div className="luxury-card overflow-x-auto rounded-sm">
        {referrals.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted">
            No referrals submitted yet. Submissions from /referral appear here.
          </div>
        ) : (
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-line bg-ivory-deep text-[10px] font-semibold uppercase">
              <tr>
                <th className="px-4 py-3">Referrer</th>
                <th className="px-4 py-3">Referred Friend</th>
                <th className="px-4 py-3">City / Type</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {referrals.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-charcoal">{r.referrerName}</div>
                    <div className="text-muted">{r.referrerPhone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-charcoal">{r.friendName}</div>
                    <div className="text-muted">{r.friendPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {[r.friendCity, r.projectType].filter(Boolean).join(" • ") || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted">{r.notes || "—"}</td>
                  <td className="px-4 py-3 text-muted">
                    {r.createdAt.toLocaleDateString("en-IN")}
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
