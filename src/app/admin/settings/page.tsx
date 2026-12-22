import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SettingsClient } from "@/components/admin/SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
          Studio Configuration
        </span>
        <h1 className="font-serif text-4xl font-medium text-charcoal">
          Business & Contact Settings
        </h1>
      </div>
      {row && (
        <SettingsClient
          initial={{
            brandName: row.brandName,
            tagline: row.tagline,
            phone: row.phone,
            phoneRaw: row.phoneRaw,
            whatsappNumber: row.whatsappNumber,
            whatsappMessage: row.whatsappMessage,
            email: row.email,
            city: row.city,
            serviceArea: row.serviceArea,
            address: row.address,
            mapEmbedUrl: row.mapEmbedUrl,
            workingHours: row.workingHours,
            aboutStory: row.aboutStory,
            publicStatsJson: row.publicStatsJson,
            teamMembersJson: row.teamMembersJson,
            paymentMilestonesJson: row.paymentMilestonesJson,
          }}
        />
      )}
    </div>
  );
}
