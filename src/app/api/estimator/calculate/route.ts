import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { estimatorCalculateSchema } from "@/lib/validation";
import { calculateEstimate } from "@/lib/estimator";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`calc:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = estimatorCalculateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid estimator inputs." },
        { status: 400 }
      );
    }

    const [settings, rates] = await Promise.all([
      getSiteSettings(),
      prisma.rateItem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    ]);

    const result = calculateEstimate(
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
    );

    // Strictly respect owner's public price display toggle
    if (!settings.showPublicPrices) {
      return NextResponse.json({
        showPublicPrices: false,
        timelineLabel: result.timelineLabel,
        selectedRoomsCount: result.rooms.length,
        message:
          "Our team will review your room selections and send a personalised estimate shortly.",
      });
    }

    return NextResponse.json({
      showPublicPrices: true,
      estimate: result,
    });
  } catch (err) {
    console.error("[api/estimator/calculate] Error:", err);
    return NextResponse.json({ error: "Could not calculate estimate." }, { status: 500 });
  }
}
