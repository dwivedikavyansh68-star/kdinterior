import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/config/site";
import { savePrivateFile } from "@/lib/storage";
import { sanitizeDisplayFilename } from "@/lib/security";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`upload:${ip}`, 20, 10 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many uploads. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const categoryRaw = String(formData.get("category") || "REFERENCE").toUpperCase();
    const category = ["FLOOR_PLAN", "ROOM_PHOTO", "REFERENCE"].includes(categoryRaw)
      ? categoryRaw
      : "REFERENCE";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file selected." }, { status: 400 });
    }

    if (file.size === 0 || file.size > SITE_CONFIG.maxUploadBytes) {
      return NextResponse.json(
        { error: "File must be under 10 MB." },
        { status: 400 }
      );
    }

    if (!SITE_CONFIG.allowedUploadMimes.includes(file.type as (typeof SITE_CONFIG.allowedUploadMimes)[number])) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP images and PDF floor plans are accepted." },
        { status: 400 }
      );
    }

    const safeName = sanitizeDisplayFilename(file.name);
    const dotIdx = safeName.lastIndexOf(".");
    const ext = dotIdx >= 0 ? safeName.slice(dotIdx).toLowerCase() : "";
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json({ error: "Invalid file extension." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await savePrivateFile(buffer, file.type);

    const record = await prisma.uploadedFile.create({
      data: {
        storageKey: stored.storageKey,
        provider: stored.provider,
        originalName: safeName,
        mimeType: file.type,
        sizeBytes: file.size,
        category,
        isPrivate: true,
      },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        sizeBytes: true,
        category: true,
      },
    });

    return NextResponse.json({ success: true, file: record });
  } catch (err) {
    console.error("[api/uploads] Error:", err);
    return NextResponse.json({ error: "Upload failed. Please try a smaller file." }, { status: 500 });
  }
}
