import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Compass,
  Hammer,
  KeyRound,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { buildTelUrl, buildWhatsAppUrl } from "@/config/site";
import { HomeHero } from "@/components/sections/HomeHero";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { Reveal } from "@/components/ui/Reveal";
import { SampleBadge, SectionHeading } from "@/components/ui/SampleBadge";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

export const dynamic = "force-dynamic";

const SIX_STEPS = [
  {
    step: "01",
    title: "Site Visit & Brief",
    desc: "We visit your property, take measurements, and listen to how your family lives and uses each room.",
    icon: Compass,
  },
  {
    step: "02",
    title: "2D Layout & 3D Concept",
    desc: "Visual floor plans and realistic views let you experience proportions, moods, and storage before work begins.",
    icon: Palette,
  },
  {
    step: "03",
    title: "Materials & Quotation",
    desc: "A clear, itemized BOQ detailing plywood grades, laminates, hardware, and milestone payment schedules.",
    icon: ClipboardList,
  },
  {
    step: "04",
    title: "Factory & Site Build",
    desc: "Coordinated electrical, ceiling, modular kitchen, wardrobe, and wall execution supervised by our team.",
    icon: Hammer,
  },
  {
    step: "05",
    title: "Furnishing & Styling",
    desc: "Custom furniture, layered warm lighting, curtains, mirrors, and finishing details come together cleanly.",
    icon: Layers,
  },
  {
    step: "06",
    title: "Snag Check & Handover",
    desc: "Every hinge, switch, and corner is inspected carefully and cleaned so you step into a calm, finished home.",
    icon: KeyRound,
  },
];

const WHY_CHOOSE = [
  {
    title: "One Roof, One Responsibility",
    desc: "No chasing separate carpenters, electricians, painters, or curtain shops. Our family-run team coordinates everything.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent Material Choices",
    desc: "Compare Basic, Premium, and Luxury boards, finishes, and hardware openly before approving a single line item.",
    icon: Layers,
  },
  {
    title: "Clear Milestone Schedule",
    desc: "Payments are aligned to visible site milestones — never vague promises. Track your request and live stages online.",
    icon: CheckCircle2,
  },
  {
    title: "Built for Indian Homes",
    desc: "Thoughtful moisture-resistant kitchens, smart saree & luggage wardrobes, pooja niches, and warm lighting suited to real life.",
    icon: Sparkles,
  },
];

export default async function HomePage() {
  const settings = await getSiteSettings();
  const [featuredServices, featuredProjects, verifiedTestimonials, faqs] =
    await Promise.all([
      prisma.service.findMany({
        where: { isActive: true, isFeatured: true },
        orderBy: { sortOrder: "asc" },
        take: 6,
      }),
      prisma.project.findMany({
        where: { isPublished: true, isFeatured: true },
        orderBy: { sortOrder: "asc" },
        take: 3,
      }),
      prisma.testimonial.findMany({
        where: { isPublished: true, isVerifiedReal: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.fAQ.findMany({
        where: { isActive: true, serviceId: null },
        orderBy: { sortOrder: "asc" },
        take: 5,
      }),
    ]);

  const waUrl = buildWhatsAppUrl(settings.whatsappMessage, settings.whatsappNumber);
  const showStats = settings.publicStats.length > 0;
  const showTestimonials = verifiedTestimonials.length > 0;

  return (
    <div>
      {/* 1. Full-bleed Hero */}
      <HomeHero />

      {/* Optional Honest Stats Strip — hidden when empty (default) */}
      {showStats && (
        <section className="border-b border-line bg-cream">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-12 sm:grid-cols-4 lg:px-8">
            {settings.publicStats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-serif text-4xl font-medium text-charcoal sm:text-5xl">
                  {stat.value}
                </div>
                <div className="mt-2 text-xs font-medium tracking-[0.16em] text-muted uppercase">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. Core Turnkey Services */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Our Expertise"
            title="Complete Turnkey Services"
            subtitle="From individual rooms to full home execution, every finish, cabinet, light, and fabric is planned in harmony under one roof."
          />
          <Link
            href="/services"
            className="inline-flex shrink-0 items-center gap-2 border-b border-brass pb-1 text-xs font-semibold tracking-[0.16em] text-charcoal uppercase transition hover:text-brass-dark"
          >
            View All 19 Services
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((service, idx) => (
            <Reveal key={service.id} delay={idx * 0.06}>
              <Link
                href={`/services/${service.slug}`}
                className="group luxury-card flex h-full flex-col overflow-hidden rounded-sm transition hover:-translate-y-1 hover:border-brass"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ivory-deep">
                  <img
                    src={service.heroImage}
                    alt={service.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <SampleBadge className="absolute top-3 left-3" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
                    {service.category}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">
                    {service.shortDescription}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-line/80 pt-4 text-xs font-medium text-charcoal">
                    <span>{service.timeline}</span>
                    <span className="inline-flex items-center gap-1 text-brass-dark transition group-hover:translate-x-1">
                      Explore
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Interactive Planning Tools Banner */}
        <Reveal delay={0.1} className="mt-14">
          <div className="grid gap-4 rounded-sm border border-line bg-cream p-6 sm:grid-cols-3 sm:p-8">
            <Link
              href="/estimator"
              className="group flex items-start gap-4 rounded-sm border border-transparent p-3 transition hover:border-brass/40 hover:bg-ivory"
            >
              <Calculator className="mt-1 h-5 w-5 shrink-0 text-brass-dark" />
              <div>
                <h3 className="font-serif text-xl font-medium text-charcoal group-hover:text-brass-dark">
                  Smart Cost Estimator
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Room-by-room turnkey planning wizard with floor-plan uploads and PDF summary.
                </p>
              </div>
            </Link>
            <Link
              href="/style-quiz"
              className="group flex items-start gap-4 rounded-sm border border-transparent p-3 transition hover:border-brass/40 hover:bg-ivory"
            >
              <Sparkles className="mt-1 h-5 w-5 shrink-0 text-brass-dark" />
              <div>
                <h3 className="font-serif text-xl font-medium text-charcoal group-hover:text-brass-dark">
                  6-Question Style Quiz
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Discover Modern, Contemporary, Traditional, or Minimal and pre-fill your estimate.
                </p>
              </div>
            </Link>
            <Link
              href="/color-palette"
              className="group flex items-start gap-4 rounded-sm border border-transparent p-3 transition hover:border-brass/40 hover:bg-ivory"
            >
              <Palette className="mt-1 h-5 w-5 shrink-0 text-brass-dark" />
              <div>
                <h3 className="font-serif text-xl font-medium text-charcoal group-hover:text-brass-dark">
                  Colour Palette Previewer
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Preview warm walls, walnut timber, brass, and linen combinations side by side.
                </p>
              </div>
            </Link>
          </div>
        </Reveal>
      </section>

      {/* 3. Featured Projects (Sample Concepts clearly labelled) */}
      {featuredProjects.length > 0 && (
        <section className="border-y border-line bg-ivory-deep/60 py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="Design Direction"
                title="Featured Concepts & Projects"
                subtitle="Clearly labelled sample concepts illustrating our warm luxury finish quality — replace anytime from Admin → Projects."
              />
              <Link
                href="/projects"
                className="inline-flex shrink-0 items-center gap-2 border-b border-brass pb-1 text-xs font-semibold tracking-[0.16em] text-charcoal uppercase transition hover:text-brass-dark"
              >
                Explore All Projects
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-14 grid gap-8 lg:grid-cols-3">
              {featuredProjects.map((project, idx) => (
                <Reveal key={project.id} delay={idx * 0.08}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group block overflow-hidden rounded-sm border border-line bg-cream transition hover:border-brass"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-ivory-deep">
                      <img
                        src={project.heroImage}
                        alt={project.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <SampleBadge
                        label={project.isSample ? "Sample concept" : "Completed project"}
                        className="absolute top-3 left-3"
                      />
                    </div>
                    <div className="p-6">
                      <div className="text-[10px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
                        {project.propertyType} {project.areaSqft ? `• ${project.areaSqft} sq ft` : ""}
                      </div>
                      <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {project.summary}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
                        <span>{project.duration}</span>
                        <span className="font-medium text-charcoal group-hover:text-brass-dark">
                          View Scope →
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Interactive Before / After Transformation */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Transformation"
              title="From Bare Shell to Warm Sanctuary"
              subtitle="Drag the divider to compare a raw unfinished space concept with a finished warm luxury interior. Every surface, ceiling groove, and lighting layer is planned together."
            />
            <ul className="mt-8 space-y-3 text-sm text-charcoal/85">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                Concealed electrical, AC routing, and glare-free warm cove ceilings
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                Seamless alignment of fluted walnut panelling, TV consoles, and doors
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                Layered curtains, rugs, and custom furniture delivered ready to enjoy
              </li>
            </ul>
            <p className="mt-5 text-[11px] text-muted">
              Note: Sample visual comparison shown for design illustration.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/site-visit"
                className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase transition hover:bg-walnut"
              >
                Book a Site Visit
              </Link>
              <Link
                href="/materials"
                className="inline-flex items-center gap-2 rounded-sm border border-line bg-cream px-6 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase transition hover:border-brass"
              >
                Compare Materials
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <BeforeAfterSlider
              beforeSrc="/images/wall-ceiling.jpg"
              afterSrc="/images/hero-living.jpg"
              beforeLabel="Detail & Finish Study"
              afterLabel="Completed Living (Sample)"
              beforeAlt="Close-up architectural study of ceiling cove lighting and fluted walnut wall"
              afterAlt="Finished warm luxury living room sample design"
            />
          </div>
        </div>
      </section>

      {/* 5. 6-Step Work Process */}
      <section className="bg-charcoal py-20 text-ivory lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="How We Work"
            title="Six Calm Steps to Handover"
            subtitle="A transparent, well-paced turnkey process built to keep families informed without daily stress."
            align="center"
            dark
          />
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SIX_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delay={idx * 0.05}>
                  <div className="h-full rounded-sm border border-ivory/12 bg-charcoal-soft/70 p-7 transition hover:border-brass/60">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-3xl font-medium text-brass-light">
                        {item.step}
                      </span>
                      <Icon className="h-5 w-5 text-brass" />
                    </div>
                    <h3 className="mt-5 font-serif text-2xl font-medium text-ivory">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ivory/72">
                      {item.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Why Choose Us */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="The KD Interior Promise"
          title="Why Families Choose Turnkey"
          subtitle="Clear craftsmanship, honest pricing practices, and single-point accountability."
          align="center"
        />
        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={idx * 0.06}>
                <div className="luxury-card h-full rounded-sm p-7 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-brass/50 bg-ivory text-brass-dark">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-medium text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 7. Real Testimonials — AUTO-HIDDEN when zero verified real reviews exist */}
      {showTestimonials && (
        <section className="border-y border-line bg-cream py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <SectionHeading
              eyebrow="Client Voices"
              title="Stories from Homeowners"
              align="center"
            />
            <div className="mt-14 grid gap-7 md:grid-cols-3">
              {verifiedTestimonials.map((rev) => (
                <div key={rev.id} className="luxury-card rounded-sm p-7">
                  <div className="flex gap-1 text-brass">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 font-serif text-lg leading-relaxed text-charcoal">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                  <div className="brass-rule-left mt-5 w-12" />
                  <div className="mt-3 text-sm font-semibold text-charcoal">
                    {rev.clientName}
                  </div>
                  {(rev.location || rev.projectScope) && (
                    <div className="text-xs text-muted">
                      {[rev.projectScope, rev.location].filter(Boolean).join(" • ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. FAQ Preview */}
      <section className="mx-auto max-w-4xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="text-center">
          <SectionHeading
            eyebrow="Common Questions"
            title="Clear Answers Before You Begin"
            align="center"
          />
        </div>
        <div className="mt-12">
          <FaqAccordion items={faqs} />
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/faq"
            className="inline-flex items-center gap-2 border-b border-brass pb-1 text-xs font-semibold tracking-[0.16em] text-charcoal uppercase hover:text-brass-dark"
          >
            Read All FAQs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 9. Contact Strip */}
      <section className="border-t border-brass/30 bg-walnut text-ivory">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 py-16 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <span className="text-[11px] font-semibold tracking-[0.24em] text-brass-light uppercase">
              Start Your Home Journey
            </span>
            <h2 className="mt-3 font-serif text-3xl font-medium sm:text-4xl">
              Ready to Design Your Space Under One Roof?
            </h2>
            <p className="mt-3 text-sm text-ivory/80">
              Speak directly with {settings.brandName}, share your floor plan, or book a free
              discussion slot.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildTelUrl(settings.phoneRaw)}
              className="inline-flex items-center gap-2 rounded-sm bg-ivory px-5 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase transition hover:bg-brass-light"
            >
              <Phone className="h-4 w-4" />
              {settings.phone}
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border border-brass-light/60 bg-charcoal/25 px-5 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase transition hover:bg-brass hover:text-charcoal"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="inline-flex items-center gap-2 rounded-sm border border-ivory/30 px-5 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase transition hover:border-brass-light"
            >
              <Mail className="h-4 w-4" />
              Email
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
