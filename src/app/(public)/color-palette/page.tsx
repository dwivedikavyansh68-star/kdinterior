import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { ColorPaletteClient } from "@/components/addons/ColorPaletteClient";

export const metadata: Metadata = {
  title: "Colour Palette Previewer",
  description: "Preview warm luxury wall, wood, and accent combinations interactively for your home.",
};

export default function ColorPalettePage() {
  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Interactive Tool"
            title="Colour Palette Previewer"
            subtitle="Test how ivory, sage, walnut wood, and brass accents work together before ordering real samples."
            dark
          />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <ColorPaletteClient />
      </section>
    </div>
  );
}
