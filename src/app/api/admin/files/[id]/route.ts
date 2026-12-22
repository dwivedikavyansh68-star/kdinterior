import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { readPrivateFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const record = await prisma.uploadedFile.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const buffer = await readPrivateFile(record.storageKey, record.provider);
  if (!buffer) {
    return NextResponse.json({ error: "Stored file could not be read." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": record.mimeType,
      "Content-Disposition": `inline; filename="${record.originalName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
