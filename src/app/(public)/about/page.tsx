import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { SampleBadge, SectionHeading } from "@/components/ui/SampleBadge";
import { isPlaceholderValue } from "@/config/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: "Meet KD Interior — a family-run turnkey interior design and furnishing studio.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const hasStory = settings.aboutStory.trim().length > 0;
  const hasTeam = settings.teamMembers.length > 0;

  return (
    <div>
      {/* Editorial Header */}
      <section className="relative overflow-hidden bg-charcoal py-20 text-ivory lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-brass" />
              <span className="text-[11px] font-semibold tracking-[0.24em] text-brass-light uppercase">
                About {settings.brandName}
              </span>
            </div>
            <h1 className="font-serif text-4xl leading-tight font-medium sm:text-6xl">
              A Family Interior Business Built on Calm Craftsmanship
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-ivory/80 sm:text-base">
              {settings.tagline} — we partner with homeowners and business owners to design,
              fabricate, and furnish spaces without the stress of managing ten separate contractors.
            </p>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-sm border border-line">
              <img
                src="/images/dining-room.jpg"
                alt="Warm walnut dining room design concept"
                className="aspect-[4/3] w-full object-cover"
              />
              <SampleBadge className="absolute top-4 left-4" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <SectionHeading eyebrow="Our Story" title="Thoughtful Homes, Honest Execution" />
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted sm:text-[15px]">
              {hasStory ? (
                settings.aboutStory.split("\n").map((p, idx) => <p key={idx}>{p}</p>)
              ) : (
                <>
                  <p className="rounded-sm border border-brass/40 bg-cream p-4 text-xs text-walnut">
                    <strong>Editable Placeholder:</strong> Add your family studio&rsquo;s founding
                    story, city, and philosophy anytime in <strong>Admin → Settings → About Story</strong>.
                    We deliberately never invent fake years of experience, project counts, or awards.
                  </p>
                  <p>
                    {settings.brandName} focuses on end-to-end turnkey contracts: taking your empty
                    flat, villa, office, or showroom from initial layout drawings all the way to
                    modular cabinetry, false ceilings, electrical work, paint, furniture, curtains,
                    and final cleaning.
                  </p>
                  <p>
                    Direct contact: <strong>{settings.phone}</strong> •{" "}
                    <strong>{settings.email}</strong>
                    {!isPlaceholderValue(settings.city) ? ` • ${settings.city}` : " • City: [FILL IN]"}
                  </p>
                </>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/estimator"
                className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase transition hover:bg-walnut"
              >
                Get Free Estimate
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/site-visit"
                className="inline-flex items-center gap-2 rounded-sm border border-line bg-cream px-6 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase transition hover:border-brass"
              >
                Book a Site Visit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-y border-line bg-cream py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading eyebrow="What Guides Us" title="Our Values" align="center" />
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Honesty Over Hype",
                desc: "Clear BOQs, realistic timelines, and honest guidance on where to invest versus where to save.",
              },
              {
                icon: HeartHandshake,
                title: "Personal Accountability",
                desc: "As a family-led studio, you speak directly to the people responsible for your home's quality.",
              },
              {
                icon: Sparkles,
                title: "Quiet, Lasting Luxury",
                desc: "We favour timeless wood, warm plaster, durable boards, and calm lighting over short-lived trends.",
              },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="luxury-card rounded-sm p-8">
                  <Icon className="h-6 w-6 text-brass-dark" />
                  <h3 className="mt-4 font-serif text-2xl font-medium text-charcoal">{v.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Section — shows editable placeholder card if owner hasn't added members */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <SectionHeading
          eyebrow="Our People"
          title="Meet the Team"
          subtitle="Real team names and bios can be added from Admin → Settings."
        />
        {hasTeam ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {settings.teamMembers.map((member) => (
              <div key={member.name} className="luxury-card rounded-sm p-7">
                <h3 className="font-serif text-2xl font-medium text-charcoal">{member.name}</h3>
                <div className="mt-1 text-xs font-semibold tracking-[0.16em] text-brass-dark uppercase">
                  {member.role}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{member.bio}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-sm border border-dashed border-brass/60 bg-cream p-8 text-sm text-walnut">
            <strong>Team details placeholder:</strong> No team profiles have been published yet.
            Add your real founders, designers, and site supervisors in{" "}
            <strong>Admin → Settings</strong>.
          </div>
        )}
      </section>

      {/* How Turnkey Contracts Work */}
      <section className="bg-charcoal py-20 text-ivory">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Turnkey Model"
            title="How Turnkey Payment Milestones Work"
            subtitle="Transparent stage-wise payment milestones shown inside every final quotation (informational schedule; no online payment required)."
            dark
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {settings.paymentMilestones.map((m, idx) => (
              <div key={m.stage} className="rounded-sm border border-ivory/15 bg-charcoal-soft p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-brass-light uppercase">
                    Stage {idx + 1}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-brass" />
                </div>
                <div className="mt-3 font-serif text-3xl font-medium text-ivory">
                  {m.percentage}%
                </div>
                <h3 className="mt-2 font-serif text-lg font-medium text-brass-light">
                  {m.stage}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ivory/70">{m.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
