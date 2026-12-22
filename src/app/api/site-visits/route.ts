import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { siteVisitSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateRequestId, isLikelySpam } from "@/lib/security";
import { sendNewEnquiryEmails } from "@/lib/email";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`visit:${ip}`, 10, 10 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = siteVisitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please review your booking details." },
        { status: 400 }
      );
    }

    if (isLikelySpam(parsed.data)) {
      return NextResponse.json({ error: "Submission blocked." }, { status: 400 });
    }

    const parsedDate = new Date(parsed.data.visitDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "Invalid visit date." }, { status: 400 });
    }

    const requestId = generateRequestId();

    const enquiry = await prisma.enquiry.create({
      data: {
        requestId,
        source: "SITE_VISIT",
        status: "SITE_VISIT",
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || "",
        city: parsed.data.city || "",
        requirements: `Site Visit on ${parsed.data.visitDate} (${parsed.data.timeSlot})\nAddress: ${parsed.data.address}\n${parsed.data.notes || ""}`.trim(),
        consentAccepted: true,
        consentAcceptedAt: new Date(),
      },
    });

    await prisma.siteVisit.create({
      data: {
        enquiryId: enquiry.id,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || "",
        visitDate: parsedDate,
        timeSlot: parsed.data.timeSlot,
        address: parsed.data.address,
        city: parsed.data.city || "",
        notes: parsed.data.notes || "",
        status: "REQUESTED",
      },
    });

    await sendNewEnquiryEmails({
      requestId,
      source: "SITE_VISIT",
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      city: parsed.data.city || undefined,
      summaryLine: `Preferred Visit: ${parsed.data.visitDate} (${parsed.data.timeSlot}) — ${parsed.data.address}`,
    });

    return NextResponse.json({ success: true, requestId });
  } catch (err) {
    console.error("[api/site-visits] Error:", err);
    return NextResponse.json({ error: "Unable to book site visit right now." }, { status: 500 });
  }
}
