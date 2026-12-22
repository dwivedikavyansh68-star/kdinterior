import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/security";
import { EnquiryDetailClient } from "@/components/admin/EnquiryDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      rooms: { include: { items: true } },
      uploadedFiles: {
        select: { id: true, originalName: true, mimeType: true, sizeBytes: true },
      },
      snapshot: true,
      progressStages: {
        orderBy: { sortOrder: "asc" },
        include: { photos: { select: { id: true, caption: true } } },
      },
    },
  });

  if (!enquiry) notFound();

  const moodItems = safeJsonParse<{ title: string; room: string; imageUrl: string }[]>(
    enquiry.moodBoardJson,
    []
  );
  const fq = enquiry.snapshot?.finalQuotationJson
    ? safeJsonParse<{ items: { roomLabel: string; name: string; unit: string; quantity: number; unitRate: number; lineTotal: number }[] } | null>(
        enquiry.snapshot.finalQuotationJson,
        null
      )
    : null;

  const initialItems =
    fq?.items ||
    enquiry.rooms.flatMap((r) =>
      r.items.map((i) => ({
        roomLabel: r.roomLabel,
        name: i.itemName,
        unit: i.unit,
        quantity: i.quantity,
        unitRate: i.unitRate || 0,
        lineTotal: i.lineTotal || 0,
      }))
    );

  return (
    <div className="space-y-6">
      <Link
        href="/admin/enquiries"
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-brass-dark uppercase hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Enquiries
      </Link>

      <div className="luxury-card rounded-sm p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
              {enquiry.source} Enquiry • {enquiry.requestId}
            </div>
            <h1 className="mt-1 font-serif text-4xl font-medium text-charcoal">
              {enquiry.name}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {enquiry.phone} {enquiry.email ? `• ${enquiry.email}` : ""}{" "}
              {enquiry.city ? `• ${enquiry.city}` : ""}
            </p>
          </div>
          <div className="text-right text-xs text-muted">
            <div>Created: {enquiry.createdAt.toLocaleString("en-IN")}</div>
            <div>
              Property: {[enquiry.propertyType, enquiry.bhk].filter(Boolean).join(" ") || "—"}
              {enquiry.carpetArea ? ` (${enquiry.carpetArea} sq ft)` : ""}
            </div>
            <div>Tier / Style: {enquiry.tier} / {enquiry.style}</div>
          </div>
        </div>
        {enquiry.requirements && (
          <div className="mt-4 rounded-sm bg-ivory p-4 text-sm whitespace-pre-line text-charcoal/85">
            {enquiry.requirements}
          </div>
        )}
        {moodItems.length > 0 && (
          <div className="mt-4">
            <div className="mb-2 text-xs font-semibold text-muted uppercase">
              Attached Mood Board ({moodItems.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {moodItems.map((m, idx) => (
                <div key={idx} className="overflow-hidden rounded-sm border border-line bg-ivory p-1.5 text-[10px]">
                  <img src={m.imageUrl} alt={m.title} className="h-14 w-20 object-cover" />
                  <div className="mt-1 max-w-20 truncate">{m.title}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <EnquiryDetailClient
        enquiryId={enquiry.id}
        requestId={enquiry.requestId}
        initialStatus={enquiry.status}
        initialNotes={enquiry.adminNotes}
        initialFollowUp={enquiry.followUpDate ? enquiry.followUpDate.toISOString().split("T")[0] : ""}
        progressToken={enquiry.progressToken}
        initialItems={initialItems}
        designFeePct={enquiry.snapshot?.designFeePct ?? 10}
        labourPct={enquiry.snapshot?.labourPct ?? 12}
        gstEnabled={enquiry.snapshot?.gstEnabled ?? true}
        gstPct={enquiry.snapshot?.gstPct ?? 18}
        uploadedFiles={enquiry.uploadedFiles}
        progressStages={enquiry.progressStages}
      />
    </div>
  );
}
