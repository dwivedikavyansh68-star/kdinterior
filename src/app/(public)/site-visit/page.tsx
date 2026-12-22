import type { Metadata } from "next";
import { CheckCircle2, ClipboardList, Compass, Ruler } from "lucide-react";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";

export const metadata: Metadata = {
  title: "Book a Site Visit",
  description: "Schedule a convenient date and time slot for a site measurement and turnkey design discussion.",
};

export default function SiteVisitPage() {
  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Consultation"
            title="Book a Site Visit"
            subtitle="Choose a date and time slot that works for your family. Our team will measure your space and discuss your vision honestly."
            dark
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="luxury-card space-y-6 rounded-sm p-7">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                What happens during the visit?
              </h2>
              {[
                {
                  icon: Ruler,
                  title: "Space Measurement",
                  desc: "We note key room dimensions, column drops, daylight direction, and existing electrical/plumbing points.",
                },
                {
                  icon: Compass,
                  title: "Lifestyle Walkthrough",
                  desc: "We understand storage needs, kitchen usage, family routines, and preferred aesthetic.",
                },
                {
                  icon: ClipboardList,
                  title: "Next Steps & BOQ",
                  desc: "We outline realistic timelines and prepare your tailored design proposal and quotation.",
                },
                {
                  icon: CheckCircle2,
                  title: "Zero Pressure",
                  desc: "A friendly, informative consultation with no obligation to commit on the spot.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brass-dark" />
                    <div>
                      <div className="text-sm font-semibold text-charcoal">{item.title}</div>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="luxury-card rounded-sm p-7 sm:p-10">
              <SiteVisitForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
