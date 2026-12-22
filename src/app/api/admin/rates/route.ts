import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const [rates, settings] = await Promise.all([
    prisma.rateItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  return NextResponse.json({ rates, settings });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();

    if (body.kind === "SETTINGS") {
      const updated = await prisma.siteSettings.update({
        where: { id: "default" },
        data: {
          showPublicPrices: Boolean(body.showPublicPrices),
          designFeePct: Number(body.designFeePct ?? 10),
          labourPct: Number(body.labourPct ?? 12),
          gstEnabled: Boolean(body.gstEnabled),
          gstPct: Number(body.gstPct ?? 18),
          rangePct: Number(body.rangePct ?? 10),
        },
      });
      return NextResponse.json({ success: true, settings: updated });
    }

    if (body.id) {
      const updated = await prisma.rateItem.update({
        where: { id: body.id },
        data: {
          name: body.name,
          unit: body.unit,
          defaultQty: Number(body.defaultQty),
          basicRate: Number(body.basicRate),
          premiumRate: Number(body.premiumRate),
          luxuryRate: Number(body.luxuryRate),
          isOptional: Boolean(body.isOptional),
          isSample: Boolean(body.isSample),
          isActive: Boolean(body.isActive),
          savingsTip: typeof body.savingsTip === "string" ? body.savingsTip : "",
        },
      });
      return NextResponse.json({ success: true, rate: updated });
    }

    return NextResponse.json({ error: "Invalid rate update payload." }, { status: 400 });
  } catch (err) {
    console.error("[api/admin/rates] Error:", err);
    return NextResponse.json({ error: "Failed to update rate card." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const code = String(body.code || `CUSTOM_${Date.now()}`).toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    const created = await prisma.rateItem.create({
      data: {
        code,
        roomKey: String(body.roomKey || "living"),
        roomLabel: String(body.roomLabel || "Living Room"),
        name: String(body.name || "New Rate Item"),
        unit: ["sqft", "rft", "piece"].includes(body.unit) ? body.unit : "sqft",
        defaultQty: Number(body.defaultQty || 1),
        basicRate: Number(body.basicRate || 0),
        premiumRate: Number(body.premiumRate || 0),
        luxuryRate: Number(body.luxuryRate || 0),
        isOptional: Boolean(body.isOptional),
        isSample: Boolean(body.isSample),
        isActive: true,
        savingsTip: String(body.savingsTip || ""),
      },
    });
    return NextResponse.json({ success: true, rate: created });
  } catch (err) {
    console.error("[api/admin/rates POST] Error:", err);
    return NextResponse.json({ error: "Failed to create rate item." }, { status: 500 });
  }
}
