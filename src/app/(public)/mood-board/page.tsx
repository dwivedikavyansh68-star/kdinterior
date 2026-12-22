import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { MoodBoardClient } from "@/components/addons/MoodBoardClient";

export const metadata: Metadata = {
  title: "My Mood Board",
  description: "Review your saved interior design favourites and attach them directly to your estimate enquiry.",
};

export default function MoodBoardPage() {
  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Saved Inspiration"
            title="My Mood Board"
            subtitle="Your curated collection of gallery designs — attach it with one click when requesting an estimate."
            dark
          />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <MoodBoardClient />
      </section>
    </div>
  );
}
