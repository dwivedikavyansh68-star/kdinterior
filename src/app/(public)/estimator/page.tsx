import React, { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { CostEstimatorWizard } from "@/components/estimator/CostEstimatorWizard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Smart Cost Estimator",
  description:
    "Plan your turnkey interior project step by step with room-wise sizes, quality tiers, budget comparison, private floor-plan uploads, and PDF summary.",
};

export default async function EstimatorPage() {
  const [settings, rates] = await Promise.all([
    getSiteSettings(),
    prisma.rateItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }],
      select: {
        code: true,
        roomKey: true,
        roomLabel: true,
        name: true,
        nameHi: true,
        unit: true,
        defaultQty: true,
        minQty: true,
        maxQty: true,
        isOptional: true,
        savingsTip: true,
      },
    }),
  ]);

  return (
    <div>
      <section className="bg-charcoal py-14 text-ivory lg:py-20">
        <div className="mx-auto max-w-5xl px-6">
          <SectionHeading
            eyebrow="8-Step Planning Wizard"
            title="Smart Cost Estimator"
            subtitle={
              settings.showPublicPrices
                ? "Configure rooms, sizes, and finish tiers for an instant server-calculated estimate range, budget comparison, and PDF summary."
                : "Share your rooms, sizes, style, and floor plan. Our team will review your requirements and prepare a personalised estimate."
            }
            dark
          />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
        <Suspense
          fallback={
            <div className="luxury-card rounded-sm p-12 text-center text-sm text-muted">
              Loading estimator...
            </div>
          }
        >
          <CostEstimatorWizard
            rateCatalog={rates}
            initialShowPublicPrices={settings.showPublicPrices}
            whatsappNumber={settings.whatsappNumber}
          />
        </Suspense>
      </section>
    </div>
  );
}
