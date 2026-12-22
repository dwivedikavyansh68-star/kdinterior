import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readPrivateFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string; photoId: string }> }
) {
  const { token, photoId } = await context.params;
  const photo = await prisma.projectProgressPhoto.findUnique({
    where: { id: photoId },
    include: { stage: { include: { enquiry: { select: { progressToken: true } } } } },
  });

  if (!photo || photo.stage.enquiry.progressToken !== token) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const provider = photo.storageKey.includes("/") ? "CLOUDINARY_PRIVATE" : "LOCAL_PRIVATE";
  const buffer = await readPrivateFile(photo.storageKey, provider);
  if (!buffer) {
    return NextResponse.json({ error: "Photo unavailable." }, { status: 404 });
  }

  const mime = photo.storageKey.endsWith(".png")
    ? "image/png"
    : photo.storageKey.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Cache-Control": "private, max-age=300",
    },
  });
}
