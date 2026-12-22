import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { TrackRequestForm } from "@/components/forms/TrackRequestForm";

export const metadata: Metadata = {
  title: "Track My Request",
  description: "Check the live status of your KD Interior enquiry or site visit request securely.",
};

export default function TrackPage() {
  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <SectionHeading
            eyebrow="Status Tracker"
            title="Track My Request"
            subtitle="Enter the Request ID from your confirmation screen or email along with your phone number."
            align="center"
            dark
          />
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <div className="luxury-card rounded-sm p-7 sm:p-10">
          <TrackRequestForm />
        </div>
      </section>
    </div>
  );
}
