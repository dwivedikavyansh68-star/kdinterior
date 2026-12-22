import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { SectionHeading } from "@/components/ui/SampleBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How KD Interior collects, protects, and uses your contact details and uploaded floor plans.",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:py-24">
      <SectionHeading eyebrow="Legal" title="Privacy Policy" />
      <p className="mt-3 text-xs text-muted">Last updated: {new Date().toLocaleDateString("en-IN")}</p>
      <div className="brass-rule-left my-8 w-32" />

      <div className="space-y-6 text-sm leading-relaxed text-charcoal/85 sm:text-[15px]">
        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">1. Information We Collect</h2>
          <p className="mt-2">
            When you submit our Cost Estimator, Contact Form, Site Visit booking, or Referral form,
            we collect the details you voluntarily provide — such as your name, phone number, email
            address, city, property dimensions, preferred styles, notes, and any floor plans or
            reference images you choose to upload.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">2. Private Uploaded Files</h2>
          <p className="mt-2">
            Customer floor plans, room photographs, and reference images are stored privately and
            are never placed on public URLs. Only authorized {settings.brandName} team members
            signed in to our protected admin system can view these files to prepare your estimate.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">3. How We Use Your Data</h2>
          <p className="mt-2">
            We use your information strictly to prepare interior design estimates, coordinate site
            visits, answer enquiries, share requested project progress updates, and improve our
            services. We do not sell your personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">4. Track My Request Privacy</h2>
          <p className="mt-2">
            Our request tracking page requires both your unique Request ID and matching phone number
            and is rate-limited to protect privacy. It displays only the current status label and
            last updated date — never your email, address, uploaded files, notes, or pricing.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-medium text-charcoal">5. Contact & Deletion Requests</h2>
          <p className="mt-2">
            To request correction or deletion of your enquiry data, contact us at{" "}
            <a href={`mailto:${settings.email}`} className="font-semibold text-brass-dark underline">
              {settings.email}
            </a>{" "}
            or call <strong>{settings.phone}</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
