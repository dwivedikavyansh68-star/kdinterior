import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SampleBadge, SectionHeading } from "@/components/ui/SampleBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects & Concepts",
  description:
    "Explore full home turnkey and commercial interior showcases with scope, area, and before/after comparisons.",
};

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Portfolio"
            title="Projects & Sample Concepts"
            subtitle="All placeholder showcases are honestly labelled 'Sample concept'. As real client homes are completed, add them in Admin → Projects."
            dark
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {projects.length === 0 ? (
          <div className="rounded-sm border border-line bg-cream p-16 text-center text-sm text-muted">
            No projects published yet. Add your first project from Admin → Projects.
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.slug}`}
                className="group luxury-card flex flex-col overflow-hidden rounded-sm transition hover:border-brass"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ivory-deep">
                  <img
                    src={p.heroImage}
                    alt={p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <SampleBadge
                    label={p.isSample ? "Sample concept" : "Completed project"}
                    className="absolute top-3 left-3"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="text-[10px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
                    {p.propertyType} {p.areaSqft ? `• ${p.areaSqft} sq ft` : ""}
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-medium text-charcoal group-hover:text-brass-dark">
                    {p.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.summary}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
                    <span>{p.duration}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-charcoal">
                      View Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
