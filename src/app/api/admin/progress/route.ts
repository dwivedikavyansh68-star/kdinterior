import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { savePrivateFile } from "@/lib/storage";

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { stageId, status, notes } = await request.json();
    if (!stageId || !["PENDING", "IN_PROGRESS", "COMPLETED"].includes(status)) {
      return NextResponse.json({ error: "Invalid progress stage update." }, { status: 400 });
    }
    const stage = await prisma.projectProgressStage.update({
      where: { id: stageId },
      data: {
        status,
        notes: typeof notes === "string" ? notes.slice(0, 1500) : undefined,
      },
    });
    return NextResponse.json({ success: true, stage });
  } catch (err) {
    console.error("[api/admin/progress PATCH] Error:", err);
    return NextResponse.json({ error: "Failed to update stage." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const fd = await request.formData();
    const stageId = String(fd.get("stageId") || "");
    const caption = String(fd.get("caption") || "").slice(0, 200);
    const file = fd.get("file");

    if (!stageId || !(file instanceof File)) {
      return NextResponse.json({ error: "Stage and image file are required." }, { status: 400 });
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return NextResponse.json({ error: "Only JPG, PNG, WebP photos allowed." }, { status: 400 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 10 MB." }, { status: 400 });
    }

    const stored = await savePrivateFile(Buffer.from(await file.arrayBuffer()), file.type);
    const photo = await prisma.projectProgressPhoto.create({
      data: {
        stageId,
        storageKey: stored.storageKey,
        caption,
      },
    });
    return NextResponse.json({ success: true, photo });
  } catch (err) {
    console.error("[api/admin/progress POST] Error:", err);
    return NextResponse.json({ error: "Failed to upload progress photo." }, { status: 500 });
  }
}
