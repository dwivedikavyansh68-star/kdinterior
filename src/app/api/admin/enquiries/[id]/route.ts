import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { ENQUIRY_STATUSES } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const data: Record<string, unknown> = {};
    if (body.status && ENQUIRY_STATUSES.includes(body.status)) {
      data.status = body.status;
    }
    if (typeof body.adminNotes === "string") {
      data.adminNotes = body.adminNotes.slice(0, 5000);
    }
    if (body.followUpDate === "" || body.followUpDate === null) {
      data.followUpDate = null;
    } else if (typeof body.followUpDate === "string") {
      const d = new Date(body.followUpDate);
      if (!Number.isNaN(d.getTime())) data.followUpDate = d;
    }
    if (typeof body.estimatedPipeline === "number" && Number.isFinite(body.estimatedPipeline)) {
      data.estimatedPipeline = body.estimatedPipeline;
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data,
    });

    // Optional admin final quotation override (keeps original EstimateSnapshot untouched!)
    if (body.finalQuotation && typeof body.finalQuotation === "object") {
      const fq = body.finalQuotation as {
        items: { roomLabel: string; name: string; unit: string; quantity: number; unitRate: number; lineTotal: number }[];
        subtotal: number;
        designFee: number;
        labourFee: number;
        gstAmount: number;
        total: number;
      };
      await prisma.estimateSnapshot.upsert({
        where: { enquiryId: id },
        update: {
          finalQuotationJson: JSON.stringify(fq),
          isFinalized: true,
        },
        create: {
          enquiryId: id,
          tierSelected: updated.tier,
          pricesWerePublic: false,
          breakdownJson: "[]",
          tierComparisonJson: "[]",
          subtotal: fq.subtotal || 0,
          designFeePct: 0,
          designFee: fq.designFee || 0,
          labourPct: 0,
          labourFee: fq.labourFee || 0,
          gstEnabled: (fq.gstAmount || 0) > 0,
          gstPct: 18,
          gstAmount: fq.gstAmount || 0,
          total: fq.total || 0,
          rangePct: 0,
          rangeLow: fq.total || 0,
          rangeHigh: fq.total || 0,
          timelineLabel: "Per agreed schedule",
          finalQuotationJson: JSON.stringify(fq),
          isFinalized: true,
        },
      });
      if (typeof fq.total === "number") {
        await prisma.enquiry.update({
          where: { id },
          data: { estimatedPipeline: fq.total },
        });
      }
    }

    return NextResponse.json({ success: true, enquiry: updated });
  } catch (err) {
    console.error("[api/admin/enquiries/[id]] Error:", err);
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}
