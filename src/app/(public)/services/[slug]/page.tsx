import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calculator, Check, Clock, Layers, Palette } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { safeJsonParse } from "@/lib/security";
import { formatINRRange } from "@/lib/estimator";
import { SampleBadge, SectionHeading } from "@/components/ui/SampleBadge";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.seoTitle || `${service.title} Interior Design`,
    description: service.seoDescription || service.shortDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, settings, relatedServices, globalFaqs] = await Promise.all([
    prisma.service.findUnique({
      where: { slug },
      include: {
        rateItems: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
        faqs: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      },
    }),
    getSiteSettings(),
    prisma.service.findMany({
      where: { isActive: true, slug: { not: slug } },
      orderBy: { sortOrder: "asc" },
      take: 3,
      select: { slug: true, title: true, heroImage: true, timeline: true },
    }),
    prisma.fAQ.findMany({
      where: { isActive: true, serviceId: null },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
  ]);

  if (!service) notFound();

  const gallery = safeJsonParse<string[]>(service.galleryJson, [service.heroImage]);
  const styles = safeJsonParse<string[]>(service.stylesJson, []);
  const materials = safeJsonParse<string[]>(service.materialsJson, []);
  const process = safeJsonParse<string[]>(service.processJson, []);
  const faqs = service.faqs.length > 0 ? service.faqs : globalFaqs;

  // Compute rough price range ONLY when owner enabled showPublicPrices
  const showPrices = settings.showPublicPrices && service.rateItems.length > 0;
  let priceRangeLow = 0;
  let priceRangeHigh = 0;
  if (showPrices) {
    for (const r of service.rateItems) {
      priceRangeLow += Math.round(r.defaultQty * r.basicRate);
      priceRangeHigh += Math.round(r.defaultQty * r.luxuryRate);
    }
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-charcoal text-ivory">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-brass-light uppercase transition hover:text-ivory"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Services
            </Link>
            <div className="mt-5 text-[11px] font-semibold tracking-[0.22em] text-brass uppercase">
              {service.category}
            </div>
            <h1 className="mt-2 font-serif text-4xl leading-tight font-medium sm:text-5xl lg:text-6xl">
              {service.title}
            </h1>
            <p className="mt-2 text-sm text-ivory/65">{service.titleHi}</p>
            <p className="mt-6 text-sm leading-relaxed text-ivory/82 sm:text-base">
              {service.description}
            </p>

            {/* Quick metadata pills */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-sm border border-ivory/15 bg-charcoal-soft/80 p-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brass-light uppercase">
                  <Clock className="h-3.5 w-3.5" />
                  Typical Timeline
                </div>
                <div className="mt-1.5 text-sm font-medium text-ivory">{service.timeline}</div>
              </div>
              <div className="rounded-sm border border-ivory/15 bg-charcoal-soft/80 p-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-brass-light uppercase">
                  <Calculator className="h-3.5 w-3.5" />
                  Rough Price Range
                </div>
                <div className="mt-1.5 text-sm font-medium text-ivory">
                  {showPrices ? (
                    <span>
                      {formatINRRange(priceRangeLow, priceRangeHigh)}{" "}
                      <span className="text-[11px] text-brass-light">(approx)</span>
                    </span>
                  ) : (
                    <span className="text-ivory/80">Shared on request after review</span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/estimator?room=${encodeURIComponent(service.estimatorRoomKey || "living")}`}
                className="inline-flex items-center gap-2 rounded-sm bg-brass px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-charcoal uppercase transition hover:bg-brass-light"
              >
                <Calculator className="h-4 w-4" />
                Add to my estimate
              </Link>
              <Link
                href="/site-visit"
                className="inline-flex items-center gap-2 rounded-sm border border-ivory/35 px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-ivory uppercase transition hover:border-brass-light"
              >
                Book Site Visit
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-sm border border-brass/30">
              <img
                src={service.heroImage}
                alt={service.title}
                className="aspect-[4/3] w-full object-cover"
              />
              <SampleBadge className="absolute top-4 left-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      {gallery.length > 1 && (
        <section className="mx-auto max-w-7xl px-6 pt-16 lg:px-8">
          <h2 className="font-serif text-2xl font-medium text-charcoal">Visual References</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((img, i) => (
              <div key={`${img}-${i}`} className="relative overflow-hidden rounded-sm border border-line">
                <img
                  src={img}
                  alt={`${service.title} sample design view ${i + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <SampleBadge className="absolute top-3 left-3" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Styles, Materials, Process */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="luxury-card rounded-sm p-7">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
              <Palette className="h-4 w-4" />
              Popular Styles
            </div>
            <ul className="mt-5 space-y-3 text-sm text-charcoal">
              {styles.map((s) => (
                <li key={s} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="luxury-card rounded-sm p-7">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
              <Layers className="h-4 w-4" />
              Material Options
            </div>
            <ul className="mt-5 space-y-3 text-sm text-charcoal">
              {materials.map((m) => (
                <li key={m} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/materials"
              className="mt-6 inline-block text-xs font-semibold tracking-wide text-brass-dark underline underline-offset-4"
            >
              Compare Basic / Premium / Luxury →
            </Link>
          </div>

          <div className="luxury-card rounded-sm p-7">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
              <Clock className="h-4 w-4" />
              Step-by-Step Process
            </div>
            <ol className="mt-5 space-y-3 text-sm text-charcoal">
              {process.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="font-serif text-lg font-medium text-brass-dark">
                    0{i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Itemised Rate Card Preview (only when public prices ON) */}
        {showPrices && (
          <div className="mt-14 rounded-sm border border-line bg-cream p-6 sm:p-8">
            <SectionHeading
              eyebrow="Sample Rate Card"
              title={`Typical ${service.title} Items`}
              subtitle="Approximate rate ranges from our editable admin rate card. Final quotation is always issued after site measurement."
            />
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
                    <th className="py-3 pr-4">Item</th>
                    <th className="py-3 pr-4">Unit</th>
                    <th className="py-3 pr-4">Basic</th>
                    <th className="py-3 pr-4">Premium</th>
                    <th className="py-3">Luxury</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {service.rateItems.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-4 font-medium text-charcoal">
                        {r.name}
                        {r.isSample && (
                          <span className="ml-2 rounded-sm bg-ivory-deep px-1.5 py-0.5 text-[10px] text-walnut uppercase">
                            Sample
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-muted">{r.unit}</td>
                      <td className="py-3 pr-4">₹{r.basicRate.toLocaleString("en-IN")}</td>
                      <td className="py-3 pr-4 font-medium">₹{r.premiumRate.toLocaleString("en-IN")}</td>
                      <td className="py-3">₹{r.luxuryRate.toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-4xl px-6 pb-16 lg:px-8">
        <h2 className="mb-6 font-serif text-3xl font-medium text-charcoal">
          Frequently Asked Questions
        </h2>
        <FaqAccordion items={faqs} />
      </section>

      {/* Related Services */}
      <section className="border-t border-line bg-ivory-deep/60 py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-medium text-charcoal">Explore More Services</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {relatedServices.map((rel) => (
              <Link
                key={rel.slug}
                href={`/services/${rel.slug}`}
                className="group luxury-card overflow-hidden rounded-sm transition hover:border-brass"
              >
                <img
                  src={rel.heroImage}
                  alt={rel.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-charcoal">{rel.title}</h3>
                    <div className="text-xs text-muted">{rel.timeline}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-brass-dark" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
