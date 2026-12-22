import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { GalleryBrowser } from "@/components/gallery/GalleryBrowser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Design Gallery",
  description:
    "Browse warm luxury living rooms, kitchens, bedrooms, pooja rooms, and more — filter by room, style, and budget tier.",
};

export default async function GalleryPage() {
  const images = await prisma.galleryImage.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Inspiration"
            title="Design Gallery"
            subtitle="Filter by room, style, or budget tier. Save favourites to your Mood Board or click 'I want this design' to attach any look directly to your estimate enquiry."
            dark
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <GalleryBrowser
          items={images.map((i) => ({
            id: i.id,
            title: i.title,
            room: i.room,
            style: i.style,
            budgetTier: i.budgetTier,
            imageUrl: i.imageUrl,
            altText: i.altText,
            caption: i.caption,
            isSample: i.isSample,
          }))}
        />
      </section>
    </div>
  );
}
