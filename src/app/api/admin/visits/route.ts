import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id, status } = await request.json();
    if (!id || !["REQUESTED", "CONFIRMED", "COMPLETED", "CANCELLED"].includes(status)) {
      return NextResponse.json({ error: "Invalid visit update." }, { status: 400 });
    }
    const visit = await prisma.siteVisit.update({ where: { id }, data: { status } });
    return NextResponse.json({ success: true, visit });
  } catch (err) {
    console.error("[api/admin/visits] Error:", err);
    return NextResponse.json({ error: "Failed to update site visit." }, { status: 500 });
  }
}
