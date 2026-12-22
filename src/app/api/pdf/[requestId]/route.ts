import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { getAdminSession } from "@/lib/auth";
import { generateEstimatePdf } from "@/lib/pdf";
import { normalizePhoneDigits, safeJsonParse } from "@/lib/security";
import type { RoomBreakdown } from "@/lib/estimator";

export async function GET(
  request: Request,
  context: { params: Promise<{ requestId: string }> }
) {
  try {
    const { requestId } = await context.params;
    const url = new URL(request.url);
    const phoneParam = url.searchParams.get("phone") || "";
    const mode = url.searchParams.get("mode") || "estimate";

    const session = await getAdminSession();

    const enquiry = await prisma.enquiry.findUnique({
      where: { requestId: requestId.toUpperCase() },
      include: {
        snapshot: true,
        rooms: { include: { items: true } },
      },
    });

    if (!enquiry) {
      return NextResponse.json({ error: "Estimate not found." }, { status: 404 });
    }

    // Authorize: either authenticated admin OR matching phone number
    if (!session) {
      if (!phoneParam || normalizePhoneDigits(enquiry.phone) !== normalizePhoneDigits(phoneParam)) {
        return NextResponse.json({ error: "Unauthorized PDF access." }, { status: 401 });
      }
    }

    const settings = await getSiteSettings();
    const isFinalQuotation = mode === "quotation" && Boolean(session);
    const showPrices = isFinalQuotation || (enquiry.snapshot?.pricesWerePublic ?? false) || (Boolean(session) && Boolean(enquiry.snapshot));

    const snap = enquiry.snapshot;
    let items = enquiry.rooms.flatMap((r) =>
      r.items.map((i) => ({
        roomLabel: r.roomLabel,
        name: i.itemName,
        unit: i.unit,
        quantity: i.quantity,
        unitRate: i.unitRate ?? undefined,
        lineTotal: i.lineTotal ?? undefined,
      }))
    );

    if (snap && items.length === 0) {
      const breakdown = safeJsonParse<RoomBreakdown[]>(snap.breakdownJson, []);
      items = breakdown.flatMap((r) =>
        r.items.map((i) => ({
          roomLabel: r.roomLabel,
          name: i.name,
          unit: i.unit,
          quantity: i.quantity,
          unitRate: i.unitRate,
          lineTotal: i.lineTotal,
        }))
      );
    }

    // Support admin-edited final quotation override without destroying original snapshot
    interface QuotationOverride {
      items?: typeof items;
      subtotal?: number;
      designFee?: number;
      labourFee?: number;
      gstAmount?: number;
      total?: number;
    }
    let override: QuotationOverride | null = null;
    if (isFinalQuotation && snap?.finalQuotationJson) {
      override = safeJsonParse<QuotationOverride | null>(snap.finalQuotationJson, null);
    }

    const pdfBuffer = await generateEstimatePdf({
      requestId: enquiry.requestId,
      customerName: enquiry.name,
      customerPhone: enquiry.phone,
      customerEmail: enquiry.email || undefined,
      city: enquiry.city || undefined,
      propertyType: enquiry.propertyType || undefined,
      bhk: enquiry.bhk || undefined,
      tier: snap?.tierSelected || enquiry.tier,
      style: enquiry.style,
      timelineLabel: snap?.timelineLabel,
      showPrices,
      isFinalQuotation,
      items: override?.items || items,
      subtotal: override?.subtotal ?? snap?.subtotal,
      designFeePct: snap?.designFeePct,
      designFee: override?.designFee ?? snap?.designFee,
      labourPct: snap?.labourPct,
      labourFee: override?.labourFee ?? snap?.labourFee,
      gstEnabled: snap?.gstEnabled,
      gstPct: snap?.gstPct,
      gstAmount: override?.gstAmount ?? snap?.gstAmount,
      total: override?.total ?? snap?.total,
      rangeLow: snap?.rangeLow,
      rangeHigh: snap?.rangeHigh,
      milestones: settings.paymentMilestones,
      brandName: settings.brandName,
      phone: settings.phone,
      email: settings.email,
    });

    const filename = isFinalQuotation
      ? `KD-Interior-Quotation-${enquiry.requestId}.pdf`
      : `KD-Interior-Estimate-${enquiry.requestId}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[api/pdf] Error:", err);
    return NextResponse.json({ error: "Failed to generate PDF." }, { status: 500 });
  }
}
