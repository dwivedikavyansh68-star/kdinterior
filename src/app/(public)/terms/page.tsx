import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { SITE_CONFIG } from "@/config/site";
import { SectionHeading } from "@/components/ui/SampleBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms governing online estimates, sample imagery, turnkey contracts, and site visits.",
};

export default async function TermsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:py-24">
      <SectionHeading eyebrow="Legal" title="Terms & Conditions" />
      <p className="mt-3 text-xs text-muted">Last updated: {new Date().toLocaleDateString("en-IN")}</p>
      <div className="brass-rule-left my-8 w-32" />

      <div className="space-y-6 text-sm leading-relaxed text-charcoal/85 sm:text-[15px]">
        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">1. Approximate Estimates Only</h2>
          <p className="mt-2">
            {SITE_CONFIG.disclaimer} Any figures shown on the Cost Estimator or Service pages are
            indicative planning ranges based on editable sample/standard rates and do not constitute
            a binding contract or final price.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">2. Sample Designs & Imagery</h2>
          <p className="mt-2">
            Images marked &ldquo;Sample design&rdquo; or &ldquo;Sample concept&rdquo; are
            illustrative visual references showing style direction and finish possibilities. Final
            execution depends on actual room dimensions, material availability, lighting conditions,
            and approved working drawings.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">3. Turnkey Scope & Milestones</h2>
          <p className="mt-2">
            Formal turnkey contracts, material specifications, timelines, warranties, and payment
            milestone schedules are agreed in writing inside the signed final quotation issued by{" "}
            {settings.brandName}. This website does not process online payments.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">4. Timelines & Site Readiness</h2>
          <p className="mt-2">
            Typical project timelines assume timely design approvals, uninterrupted site access,
            water/electricity availability, and completed civil prerequisites where applicable.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">5. Contact</h2>
          <p className="mt-2">
            For any questions about these terms, reach {settings.brandName} at{" "}
            <a href={`mailto:${settings.email}`} className="font-semibold text-brass-dark underline">
              {settings.email}
            </a>{" "}
            or <strong>{settings.phone}</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
