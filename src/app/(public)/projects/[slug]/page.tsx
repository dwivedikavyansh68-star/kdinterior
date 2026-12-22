import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calculator, Clock, MapPin, Ruler } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/security";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) notFound();

  const gallery = safeJsonParse<string[]>(project.galleryJson, [project.heroImage]);

  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-brass-light uppercase hover:text-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Projects
          </Link>
          <div className="mt-5">
            <SampleBadge label={project.isSample ? "Sample concept" : "Completed project"} />
          </div>
          <h1 className="mt-4 max-w-4xl font-serif text-4xl font-medium sm:text-5xl lg:text-6xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/80 sm:text-base">
            {project.description}
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-4">
            <div className="rounded-sm border border-ivory/15 bg-charcoal-soft p-4">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.18em] text-brass-light uppercase">
                <MapPin className="h-3.5 w-3.5" /> Location
              </div>
              <div className="mt-1.5 text-sm">{project.location}</div>
            </div>
            <div className="rounded-sm border border-ivory/15 bg-charcoal-soft p-4">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.18em] text-brass-light uppercase">
                <Ruler className="h-3.5 w-3.5" /> Area
              </div>
              <div className="mt-1.5 text-sm">
                {project.areaSqft ? `${project.areaSqft} sq ft` : "Custom"}
              </div>
            </div>
            <div className="rounded-sm border border-ivory/15 bg-charcoal-soft p-4">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.18em] text-brass-light uppercase">
                <Clock className="h-3.5 w-3.5" /> Duration
              </div>
              <div className="mt-1.5 text-sm">{project.duration}</div>
            </div>
            <div className="rounded-sm border border-ivory/15 bg-charcoal-soft p-4">
              <div className="text-[10px] tracking-[0.18em] text-brass-light uppercase">
                Style
              </div>
              <div className="mt-1.5 text-sm">{project.style}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-6 py-16 lg:px-8">
        <div className="rounded-sm border border-line bg-cream p-6 sm:p-8">
          <h2 className="text-xs font-semibold tracking-[0.2em] text-brass-dark uppercase">
            Project Scope
          </h2>
          <p className="mt-3 font-serif text-2xl text-charcoal">{project.scope}</p>
        </div>

        {project.beforeImage && project.afterImage && (
          <div>
            <h2 className="mb-5 font-serif text-3xl font-medium text-charcoal">
              Before & After Comparison
            </h2>
            <BeforeAfterSlider
              beforeSrc={project.beforeImage}
              afterSrc={project.afterImage}
              beforeLabel="Before / Study"
              afterLabel={project.isSample ? "After (Sample Concept)" : "After"}
            />
          </div>
        )}

        <div>
          <h2 className="mb-6 font-serif text-3xl font-medium text-charcoal">Project Gallery</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {gallery.map((img, i) => (
              <div key={`${img}-${i}`} className="relative overflow-hidden rounded-sm border border-line">
                <img
                  src={img}
                  alt={`${project.title} image ${i + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                {project.isSample && <SampleBadge className="absolute top-3 left-3" />}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-brass/50 bg-cream p-8">
          <div>
            <h3 className="font-serif text-2xl font-medium text-charcoal">
              Like this design direction?
            </h3>
            <p className="mt-1 text-sm text-muted">
              Start the Smart Cost Estimator or book a site visit to tailor this look to your space.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/estimator"
              className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
            >
              <Calculator className="h-4 w-4" />
              Estimate Similar Home
            </Link>
            <Link
              href="/site-visit"
              className="inline-flex items-center gap-2 rounded-sm border border-line bg-ivory px-6 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase hover:border-brass"
            >
              Book Site Visit
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
