import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { ReferralFormClient } from "@/components/addons/ReferralFormClient";

export const metadata: Metadata = {
  title: "Refer a Friend",
  description: "Know a family or business planning an interior project? Refer them to KD Interior.",
};

export default function ReferralPage() {
  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <SectionHeading
            eyebrow="Share the Craft"
            title="Refer a Friend or Family Member"
            subtitle="Most of our best conversations begin with a warm recommendation."
            align="center"
            dark
          />
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-6 py-14">
        <div className="luxury-card rounded-sm p-7 sm:p-10">
          <ReferralFormClient />
        </div>
      </section>
    </div>
  );
}
