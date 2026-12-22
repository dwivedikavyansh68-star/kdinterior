import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { csvEscape } from "@/lib/security";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    include: { snapshot: true },
  });

  const headers = [
    "Request ID",
    "Date",
    "Source",
    "Status",
    "Name",
    "Phone",
    "Email",
    "City",
    "Property Type",
    "BHK",
    "Carpet Area",
    "Tier",
    "Style",
    "Customer Budget",
    "Estimated Total",
    "Follow Up Date",
    "Admin Notes",
  ];

  const rows = enquiries.map((e) => [
    e.requestId,
    e.createdAt.toISOString().split("T")[0],
    e.source,
    e.status,
    e.name,
    e.phone,
    e.email,
    e.city,
    e.propertyType,
    e.bhk,
    e.carpetArea ?? "",
    e.tier,
    e.style,
    e.budget ?? "",
    e.snapshot?.total ?? e.estimatedPipeline ?? "",
    e.followUpDate ? e.followUpDate.toISOString().split("T")[0] : "",
    e.adminNotes,
  ]);

  const csv = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(",")),
  ].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kd-interior-enquiries-${new Date().toISOString().split("T")[0]}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
