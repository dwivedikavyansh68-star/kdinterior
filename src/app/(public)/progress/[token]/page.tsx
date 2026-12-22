import React from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Hammer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/ui/SampleBadge";

export const dynamic = "force-dynamic";

export default async function CustomerProgressPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const enquiry = await prisma.enquiry.findUnique({
    where: { progressToken: token },
    include: {
      progressStages: {
        orderBy: { sortOrder: "asc" },
        include: { photos: { orderBy: { uploadedAt: "desc" } } },
      },
    },
  });

  if (!enquiry) notFound();

  const completedCount = enquiry.progressStages.filter((s) => s.status === "COMPLETED").length;
  const pct =
    enquiry.progressStages.length > 0
      ? Math.round((completedCount / enquiry.progressStages.length) * 100)
      : 0;

  return (
    <div>
      <section className="bg-charcoal py-14 text-ivory">
        <div className="mx-auto max-w-4xl px-6">
          <SectionHeading
            eyebrow={`Private Project View • ${enquiry.requestId}`}
            title={`Hello, ${enquiry.name}`}
            subtitle="Live turnkey execution stages and site update photos shared privately by KD Interior."
            dark
          />
          <div className="mt-8">
            <div className="mb-2 flex justify-between text-xs text-ivory/80">
              <span>Overall Progress</span>
              <span>{pct}% Completed</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-ivory/15">
              <div className="h-full bg-brass transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-5 px-6 py-14">
        {enquiry.progressStages.map((stage, idx) => {
          const isDone = stage.status === "COMPLETED";
          const isActive = stage.status === "IN_PROGRESS";
          return (
            <div key={stage.id} className="luxury-card rounded-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {isDone ? (
                    <CheckCircle2 className="h-6 w-6 text-sage" />
                  ) : isActive ? (
                    <Hammer className="h-6 w-6 text-brass-dark" />
                  ) : (
                    <Clock className="h-6 w-6 text-muted" />
                  )}
                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.18em] text-muted uppercase">
                      Stage {idx + 1}
                    </div>
                    <h2 className="font-serif text-2xl font-medium text-charcoal">
                      {stage.stageName}
                    </h2>
                  </div>
                </div>
                <span
                  className={`rounded-sm px-3 py-1 text-[10px] font-semibold tracking-wider uppercase ${
                    isDone
                      ? "bg-sage-light text-charcoal"
                      : isActive
                        ? "bg-amber-100 text-walnut"
                        : "bg-ivory-deep text-muted"
                  }`}
                >
                  {stage.status.replace("_", " ")}
                </span>
              </div>
              {stage.notes && <p className="mt-3 text-sm text-muted">{stage.notes}</p>}
              {stage.photos.length > 0 && (
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {stage.photos.map((photo) => (
                    <div key={photo.id} className="overflow-hidden rounded-sm border border-line">
                      <img
                        src={`/api/progress/${token}/${photo.id}`}
                        alt={photo.caption || stage.stageName}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      {photo.caption && (
                        <div className="bg-ivory px-3 py-1.5 text-[11px] text-muted">
                          {photo.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
