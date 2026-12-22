import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { RatesManagerClient } from "@/components/admin/RatesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminRatesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [rates, settings] = await Promise.all([
    prisma.rateItem.findMany({ orderBy: { sortOrder: "asc" } }),
    getSiteSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
          Pricing Control
        </span>
        <h1 className="font-serif text-4xl font-medium text-charcoal">
          Rate Card & Estimator Settings
        </h1>
      </div>
      <RatesManagerClient
        initialRates={rates}
        initialConfig={{
          showPublicPrices: settings.showPublicPrices,
          designFeePct: settings.designFeePct,
          labourPct: settings.labourPct,
          gstEnabled: settings.gstEnabled,
          gstPct: settings.gstPct,
          rangePct: settings.rangePct,
        }}
      />
    </div>
  );
}
