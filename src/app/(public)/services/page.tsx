import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SampleBadge, SectionHeading } from "@/components/ui/SampleBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All 19 Turnkey Services",
  description:
    "Explore living rooms, modular kitchens, bedrooms, wardrobes, false ceiling, flooring, lighting, offices, showrooms, and full home turnkey interiors.",
};

export default async function ServicesOverviewPage() {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  // Group by category preserving order
  const categories = Array.from(new Set(services.map((s) => s.category)));

  return (
    <div>
      <section className="bg-charcoal py-20 text-ivory">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Everything Under One Roof"
            title="All 19 Interior & Furnishing Services"
            subtitle="Choose an individual room upgrade or combine services into one seamless turnkey contract."
            dark
          />
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <a
                key={cat}
                href={`#${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="rounded-sm border border-ivory/20 bg-charcoal-soft px-3.5 py-1.5 text-xs tracking-wide text-ivory/85 transition hover:border-brass hover:text-brass-light"
              >
                {cat}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-6 py-16 lg:px-8 lg:py-24">
        {categories.map((cat) => {
          const items = services.filter((s) => s.category === cat);
          return (
            <section key={cat} id={cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
              <div className="mb-8 flex items-center gap-4">
                <h2 className="font-serif text-3xl font-medium text-charcoal">{cat}</h2>
                <div className="brass-rule-left flex-1" />
              </div>

              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((service) => (
                  <div
                    key={service.id}
                    className="group luxury-card flex h-full flex-col overflow-hidden rounded-sm transition hover:border-brass"
                  >
                    <Link
                      href={`/services/${service.slug}`}
                      className="relative block aspect-[4/3] overflow-hidden bg-ivory-deep"
                    >
                      <img
                        src={service.heroImage}
                        alt={service.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <SampleBadge className="absolute top-3 left-3" />
                    </Link>
                    <div className="flex flex-1 flex-col p-6">
                      <Link href={`/services/${service.slug}`}>
                        <h3 className="font-serif text-2xl font-medium text-charcoal transition group-hover:text-brass-dark">
                          {service.title}
                        </h3>
                      </Link>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                        {service.shortDescription}
                      </p>
                      <div className="mt-4 text-xs text-walnut">
                        Typical timeline: <strong>{service.timeline}</strong>
                      </div>
                      <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-charcoal px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-ivory uppercase transition hover:bg-walnut"
                        >
                          View Details
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                        <Link
                          href={`/estimator?room=${encodeURIComponent(service.estimatorRoomKey || "living")}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-brass bg-brass/10 px-3 py-2.5 text-[11px] font-semibold tracking-[0.1em] text-charcoal uppercase transition hover:bg-brass"
                          title="Add to my estimate"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          Add
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
