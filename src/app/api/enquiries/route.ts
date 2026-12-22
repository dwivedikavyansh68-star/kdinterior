import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { enquirySubmissionSchema } from "@/lib/validation";
import { calculateEstimate, formatINRRange } from "@/lib/estimator";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateRequestId, isLikelySpam } from "@/lib/security";
import { sendNewEnquiryEmails } from "@/lib/email";

const DEFAULT_PROGRESS_STAGES = [
  "Design Brief & Site Measurement",
  "2D Layout & 3D Approval",
  "Material Procurement & Factory Start",
  "Electrical, Ceiling & Carpentry",
  "Painting, Lighting & Furnishing",
  "Final Snag Check & Handover",
];

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`enquiry:${ip}`, 15, 10 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = enquirySubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please review the highlighted fields." },
        { status: 400 }
      );
    }

    if (isLikelySpam(parsed.data)) {
      return NextResponse.json(
        { error: "Submission could not be accepted. Please try again." },
        { status: 400 }
      );
    }

    const [settings, rates] = await Promise.all([
      getSiteSettings(),
      prisma.rateItem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    ]);

    const requestId = generateRequestId();
    const hasItems = parsed.data.items.filter((i) => i.enabled && i.quantity > 0).length > 0;

    // Always calculate snapshot on the server so later rate edits never change old estimates
    const estimateResult = hasItems
      ? calculateEstimate(
          parsed.data.items,
          rates,
          parsed.data.tier,
          {
            designFeePct: settings.designFeePct,
            labourPct: settings.labourPct,
            gstEnabled: settings.gstEnabled,
            gstPct: settings.gstPct,
            rangePct: settings.rangePct,
          },
          parsed.data.budget
        )
      : null;

    const enquiry = await prisma.enquiry.create({
      data: {
        requestId,
        source: parsed.data.source,
        status: "NEW",
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || "",
        city: parsed.data.city || "",
        propertyType: parsed.data.propertyType || "",
        carpetArea: parsed.data.carpetArea ?? null,
        bhk: parsed.data.bhk || "",
        tier: parsed.data.tier,
        style: parsed.data.style,
        budget: parsed.data.budget ?? null,
        expectedStartDate: parsed.data.expectedStartDate || "",
        requirements: parsed.data.requirements || "",
        attachedDesignIds: JSON.stringify(parsed.data.attachedDesignIds),
        moodBoardJson: JSON.stringify(parsed.data.moodBoardItems),
        consentAccepted: true,
        consentAcceptedAt: new Date(),
        estimatedPipeline: estimateResult ? estimateResult.total : parsed.data.budget ?? null,
        progressStages: {
          create: DEFAULT_PROGRESS_STAGES.map((stageName, sortOrder) => ({
            stageName,
            status: sortOrder === 0 ? "IN_PROGRESS" : "PENDING",
            sortOrder,
          })),
        },
      },
    });

    // Save structured rooms & items
    if (estimateResult) {
      for (const room of estimateResult.rooms) {
        await prisma.enquiryRoom.create({
          data: {
            enquiryId: enquiry.id,
            roomKey: room.roomKey,
            roomLabel: room.roomLabel,
            items: {
              create: room.items.map((item) => ({
                rateCode: item.rateCode,
                itemName: item.name,
                unit: item.unit,
                quantity: item.quantity,
                unitRate: item.unitRate,
                lineTotal: item.lineTotal,
              })),
            },
          },
        });
      }

      await prisma.estimateSnapshot.create({
        data: {
          enquiryId: enquiry.id,
          tierSelected: estimateResult.tier,
          pricesWerePublic: settings.showPublicPrices,
          breakdownJson: JSON.stringify(estimateResult.rooms),
          tierComparisonJson: JSON.stringify(estimateResult.tierComparison),
          subtotal: estimateResult.subtotal,
          designFeePct: estimateResult.designFeePct,
          designFee: estimateResult.designFee,
          labourPct: estimateResult.labourPct,
          labourFee: estimateResult.labourFee,
          gstEnabled: estimateResult.gstEnabled,
          gstPct: estimateResult.gstPct,
          gstAmount: estimateResult.gstAmount,
          total: estimateResult.total,
          rangePct: estimateResult.rangePct,
          rangeLow: estimateResult.rangeLow,
          rangeHigh: estimateResult.rangeHigh,
          timelineLabel: estimateResult.timelineLabel,
        },
      });
    }

    // Attach uploaded private files
    if (parsed.data.uploadedFileIds.length > 0) {
      await prisma.uploadedFile.updateMany({
        where: {
          id: { in: parsed.data.uploadedFileIds },
          enquiryId: null,
        },
        data: { enquiryId: enquiry.id },
      });
    }

    // Fire email notifications safely (logs in dev if keys unset)
    const estimateLabel = estimateResult
      ? `${formatINRRange(estimateResult.rangeLow, estimateResult.rangeHigh)} (${estimateResult.tier})`
      : undefined;

    await sendNewEnquiryEmails({
      requestId: enquiry.requestId,
      source: enquiry.source,
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email || undefined,
      city: enquiry.city || undefined,
      propertyType: [enquiry.propertyType, enquiry.bhk].filter(Boolean).join(" ") || undefined,
      estimateLabel,
      summaryLine: enquiry.requirements || undefined,
    });

    return NextResponse.json({
      success: true,
      requestId: enquiry.requestId,
      showPublicPrices: settings.showPublicPrices,
      estimate: settings.showPublicPrices ? estimateResult : null,
      timelineLabel: estimateResult?.timelineLabel ?? null,
    });
  } catch (err) {
    console.error("[api/enquiries] Error:", err);
    return NextResponse.json(
      { error: "Unable to save your enquiry right now. Please call us directly." },
      { status: 500 }
    );
  }
}
