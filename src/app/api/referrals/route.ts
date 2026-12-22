import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { referralSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isLikelySpam } from "@/lib/security";
import { sendEmail } from "@/lib/email";
import { SITE_CONFIG } from "@/config/site";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`referral:${ip}`, 10, 10 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = referralSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check the referral details." },
        { status: 400 }
      );
    }

    if (isLikelySpam(parsed.data)) {
      return NextResponse.json({ error: "Submission blocked." }, { status: 400 });
    }

    const referral = await prisma.referral.create({
      data: {
        referrerName: parsed.data.referrerName,
        referrerPhone: parsed.data.referrerPhone,
        friendName: parsed.data.friendName,
        friendPhone: parsed.data.friendPhone,
        friendCity: parsed.data.friendCity || "",
        projectType: parsed.data.projectType || "",
        notes: parsed.data.notes || "",
      },
    });

    await sendEmail({
      to: process.env.ADMIN_NOTIFICATION_EMAIL || SITE_CONFIG.email,
      subject: `New Referral from ${referral.referrerName}`,
      text: `Referrer: ${referral.referrerName} (${referral.referrerPhone})\nReferred Friend: ${referral.friendName} (${referral.friendPhone})\nCity: ${referral.friendCity}\nProject: ${referral.projectType}\nNotes: ${referral.notes}`,
      html: `<p><strong>Referrer:</strong> ${referral.referrerName} (${referral.referrerPhone})</p><p><strong>Friend:</strong> ${referral.friendName} (${referral.friendPhone})</p><p><strong>City:</strong> ${referral.friendCity}</p>`,
    });

    return NextResponse.json({ success: true, id: referral.id });
  } catch (err) {
    console.error("[api/referrals] Error:", err);
    return NextResponse.json({ error: "Could not save referral." }, { status: 500 });
  }
}
