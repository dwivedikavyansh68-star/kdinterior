import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { StyleQuizClient } from "@/components/addons/StyleQuizClient";

export const metadata: Metadata = {
  title: "Style Quiz",
  description: "Take our 6-question picture quiz to discover your interior style and pre-fill the Cost Estimator.",
};

export default function StyleQuizPage() {
  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory">
        <div className="mx-auto max-w-5xl px-6">
          <SectionHeading
            eyebrow="Discover Your Look"
            title="6-Question Picture Style Quiz"
            subtitle="Pick the spaces that speak to you most. We will match you to a design direction and pre-fill your Cost Estimator."
            dark
          />
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-6 py-14">
        <StyleQuizClient />
      </section>
    </div>
  );
}
