import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const b = await request.json();
    const updated = await prisma.siteSettings.update({
      where: { id: "default" },
      data: {
        brandName: String(b.brandName ?? "KD Interior"),
        tagline: String(b.tagline ?? ""),
        phone: String(b.phone ?? ""),
        phoneRaw: String(b.phoneRaw ?? ""),
        whatsappNumber: String(b.whatsappNumber ?? ""),
        whatsappMessage: String(b.whatsappMessage ?? ""),
        email: String(b.email ?? ""),
        city: String(b.city ?? "[FILL IN]"),
        serviceArea: String(b.serviceArea ?? "[FILL IN]"),
        address: String(b.address ?? "[FILL IN]"),
        mapEmbedUrl: String(b.mapEmbedUrl ?? ""),
        workingHours: String(b.workingHours ?? ""),
        aboutStory: String(b.aboutStory ?? ""),
        paymentMilestonesJson:
          typeof b.paymentMilestonesJson === "string"
            ? b.paymentMilestonesJson
            : undefined,
        publicStatsJson:
          typeof b.publicStatsJson === "string" ? b.publicStatsJson : undefined,
        teamMembersJson:
          typeof b.teamMembersJson === "string" ? b.teamMembersJson : undefined,
        showPublicPrices:
          typeof b.showPublicPrices === "boolean" ? b.showPublicPrices : undefined,
      },
    });
    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    console.error("[api/admin/settings] Error:", err);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
