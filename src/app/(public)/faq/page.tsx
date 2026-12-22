import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Clear answers about KD Interior turnkey contracts, estimates, materials, timelines, and site visits.",
};

export default async function FaqPage() {
  const faqs = await prisma.fAQ.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });

  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <SectionHeading
            eyebrow="Help Centre"
            title="Frequently Asked Questions"
            subtitle="Everything you should know about working with KD Interior under one turnkey roof."
            align="center"
            dark
          />
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-12 px-6 py-16">
        {categories.length === 0 ? (
          <div className="rounded-sm border border-line bg-cream p-12 text-center text-sm text-muted">
            No FAQs published yet. Manage FAQs from Admin → FAQs.
          </div>
        ) : (
          categories.map((cat) => (
            <section key={cat}>
              <h2 className="mb-4 text-xs font-semibold tracking-[0.22em] text-brass-dark uppercase">
                {cat}
              </h2>
              <FaqAccordion
                items={faqs
                  .filter((f) => f.category === cat)
                  .map((f) => ({ id: f.id, question: f.question, answer: f.answer }))}
              />
            </section>
          ))
        )}

        <div className="rounded-sm border border-line bg-cream p-8 text-center">
          <h3 className="font-serif text-2xl font-medium text-charcoal">Still have a question?</h3>
          <p className="mt-2 text-sm text-muted">Reach out directly by phone, WhatsApp, or email.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
            >
              Contact Us
            </Link>
            <Link
              href="/estimator"
              className="rounded-sm border border-brass bg-brass/10 px-6 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase hover:bg-brass"
            >
              Try Cost Estimator
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
