import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackRequestSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { normalizePhoneDigits } from "@/lib/security";

const STATUS_LABELS: Record<string, string> = {
  NEW: "Request Received",
  CONTACTED: "Team Contacted You",
  SITE_VISIT: "Site Visit Scheduled",
  QUOTED: "Quotation Prepared",
  CONFIRMED: "Project Confirmed",
  IN_PROGRESS: "Execution In Progress",
  COMPLETED: "Completed & Handed Over",
  LOST: "Closed",
};

export async function POST(request: Request) {
  const ip = getClientIp(request);
  // Strict rate limit to prevent Request ID enumeration
  const rl = checkRateLimit(`track:${ip}`, 10, 5 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many lookup attempts. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = trackRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid Request ID or phone." },
        { status: 400 }
      );
    }

    const requestId = parsed.data.requestId.trim().toUpperCase();
    const phoneDigits = normalizePhoneDigits(parsed.data.phone);

    const enquiry = await prisma.enquiry.findUnique({
      where: { requestId },
      select: {
        requestId: true,
        phone: true,
        status: true,
        source: true,
        updatedAt: true,
      },
    });

    if (!enquiry || normalizePhoneDigits(enquiry.phone) !== phoneDigits) {
      return NextResponse.json(
        { error: "No matching request found for that Request ID and phone number." },
        { status: 404 }
      );
    }

    // Privacy rule: expose ONLY status label, source, and updated timestamp
    return NextResponse.json({
      requestId: enquiry.requestId,
      status: enquiry.status,
      statusLabel: STATUS_LABELS[enquiry.status] || enquiry.status,
      source: enquiry.source,
      updatedAt: enquiry.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("[api/track] Error:", err);
    return NextResponse.json({ error: "Unable to check status right now." }, { status: 500 });
  }
}
