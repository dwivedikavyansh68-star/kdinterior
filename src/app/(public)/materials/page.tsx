import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SampleBadge, SectionHeading } from "@/components/ui/SampleBadge";

export const metadata: Metadata = {
  title: "Materials & Finishes",
  description:
    "Compare Basic, Premium, and Luxury plywood, laminates, veneer, acrylic, hardware, and furnishing fabrics openly.",
};

const MATERIAL_CATEGORIES = [
  {
    name: "Core Boards & Plywood",
    description:
      "The structural backbone of every kitchen, wardrobe, and console determines how smoothly your home lasts over years.",
    basic: "ISI-grade Commercial / MR ply for dry zones; BWR ply for basic wet areas",
    premium: "BWR 303 & HDHMR for wardrobes/living; BWP 710 Marine Ply for kitchen & bath bases",
    luxury: "Certified calibrated BWP 710 Marine Ply & high-density birch/HDHMR throughout",
  },
  {
    name: "Laminates (Sunmica)",
    description:
      "Scratch-resistant, easy-clean surface sheets available in matte, textured wood, fabric, and stone looks.",
    basic: "0.8mm standard matte / suede laminates in timeless neutral solids",
    premium: "1mm designer textured, fluted, anti-fingerprint matte, and warm woodgrain laminates",
    luxury: "Imported ultra-matte anti-fingerprint / synchronized grain laminates & interior liners",
  },
  {
    name: "Wood Veneer & PU Finish",
    description:
      "Real thin slices of natural timber and seamless sprayed paint finishes for rich warmth and depth.",
    basic: "Not typically included (uses realistic woodgrain laminate alternative)",
    premium: "Selective natural teak / walnut veneer feature panels & matte PU highlights",
    luxury: "Book-matched architectural veneers, custom matte/satin PU lacquers & brushed polish",
  },
  {
    name: "Acrylic & Glass Shutters",
    description:
      "Sleek modern fronts ideal for bright modular kitchens, crockery units, and walk-in wardrobes.",
    basic: "High-gloss / matte decorative PVC laminate fronts",
    premium: "1.5mm scratch-resistant acrylic kitchen shutters & clear toughened glass cabinets",
    luxury: "European ultra-gloss/matte acrylic, slim anodized aluminium + fluted smoked glass frames",
  },
  {
    name: "Hardware & Fittings",
    description:
      "Hinges, channels, tandem drawers, and handles experience thousands of openings every year.",
    basic: "Standard SS hinges, telescopic ball-bearing channels, durable pull handles",
    premium: "Soft-close hydraulic hinges, tandem box kitchen drawers & recessed G-profiles",
    luxury: "Premium European soft-close systems, corner magic pull-outs, concealed push-to-open & brass pulls",
  },
  {
    name: "Curtains, Upholstery & Fabrics",
    description:
      "Textiles add softness, daylight control, and acoustic warmth to complete the turnkey space.",
    basic: "Easy-care polyester/cotton blend sofas, eyelet curtains & standard foam",
    premium: "Performance linen/velvet upholstery, double-layer sheer + blackout tracks, HR foam",
    luxury: "Textured bouclé, Belgian-look linen, motorized drapery rails & hand-tufted wool rugs",
  },
];

export default function MaterialsPage() {
  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="Specification Guide"
              title="Materials & Finishes Compared Openly"
              subtitle="Know exactly what goes inside your walls, kitchen, and wardrobes before you approve a quotation. Every project can mix tiers smartly to respect your budget."
              dark
            />
          </div>
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-sm border border-brass/30">
              <img
                src="/images/wall-ceiling.jpg"
                alt="Material study showing fluted walnut timber, warm plaster, and brass lighting"
                className="aspect-[4/3] w-full object-cover"
              />
              <SampleBadge label="Sample material study" className="absolute top-3 left-3" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
        <div className="overflow-x-auto rounded-sm border border-line bg-cream shadow-sm">
          <table className="w-full min-w-[780px] text-left">
            <thead>
              <tr className="border-b border-line bg-ivory-deep">
                <th className="w-1/4 px-6 py-5 font-serif text-xl font-medium text-charcoal">
                  Category
                </th>
                <th className="w-1/4 px-6 py-5">
                  <div className="text-[11px] font-semibold tracking-[0.2em] text-muted uppercase">
                    Tier 1
                  </div>
                  <div className="font-serif text-2xl font-medium text-charcoal">Basic</div>
                </th>
                <th className="w-1/4 border-x border-brass/30 bg-brass/10 px-6 py-5">
                  <div className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
                    Most Balanced
                  </div>
                  <div className="font-serif text-2xl font-medium text-charcoal">Premium</div>
                </th>
                <th className="w-1/4 px-6 py-5">
                  <div className="text-[11px] font-semibold tracking-[0.2em] text-walnut uppercase">
                    Bespoke
                  </div>
                  <div className="font-serif text-2xl font-medium text-charcoal">Luxury</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MATERIAL_CATEGORIES.map((row) => (
                <tr key={row.name} className="align-top text-sm">
                  <td className="px-6 py-6">
                    <div className="font-serif text-xl font-medium text-charcoal">{row.name}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{row.description}</p>
                  </td>
                  <td className="px-6 py-6 leading-relaxed text-charcoal/85">{row.basic}</td>
                  <td className="border-x border-brass/25 bg-brass/5 px-6 py-6 font-medium leading-relaxed text-charcoal">
                    {row.premium}
                  </td>
                  <td className="px-6 py-6 leading-relaxed text-charcoal/90">{row.luxury}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 grid gap-6 rounded-sm border border-line bg-ivory-deep p-8 sm:grid-cols-3">
          {[
            "Mix BWP Marine ply in wet areas with economical matte laminates in guest rooms.",
            "Every material brand and thickness is written clearly in your final quotation BOQ.",
            "Samples are shown under your room's actual daylight before fabrication starts.",
          ].map((tip) => (
            <div key={tip} className="flex items-start gap-3 text-sm text-charcoal">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
              <span>{tip}</span>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/estimator"
            className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-ivory uppercase transition hover:bg-walnut"
          >
            Compare All 3 Tiers in Cost Estimator
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
