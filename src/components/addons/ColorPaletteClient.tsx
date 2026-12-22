"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const WALL_COLORS = [
  { name: "Warm Ivory", hex: "#F7F3EC" },
  { name: "Sandstone Linen", hex: "#E6DAC7" },
  { name: "Soft Sage", hex: "#CFD8CC" },
  { name: "Muted Clay", hex: "#D9C3B4" },
  { name: "Warm Charcoal", hex: "#3A352E" },
];

const WOOD_TONES = [
  { name: "Natural Walnut", hex: "#5A3E2B" },
  { name: "Honey Teak", hex: "#9A6C43" },
  { name: "Light White Oak", hex: "#C8AC88" },
  { name: "Smoked Espresso", hex: "#2E231D" },
];

const ACCENT_FABRICS = [
  { name: "Brass Gold", hex: "#B8935A" },
  { name: "Sage Velvet", hex: "#8A9A86" },
  { name: "Terracotta", hex: "#A86448" },
  { name: "Slate Blue", hex: "#5E6E78" },
];

export function ColorPaletteClient() {
  const [wall, setWall] = useState(WALL_COLORS[0]);
  const [wood, setWood] = useState(WOOD_TONES[0]);
  const [accent, setAccent] = useState(ACCENT_FABRICS[0]);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Live Room Composition Preview */}
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-sm border border-line bg-cream shadow-lg">
          <div className="relative h-80 w-full transition-colors duration-500 sm:h-96" style={{ backgroundColor: wall.hex }}>
            {/* Ceiling strip */}
            <div className="h-8 w-full bg-white/40 backdrop-blur-xs" />

            {/* Left wood panelling */}
            <div
              className="absolute top-12 left-6 h-56 w-20 rounded-xs transition-colors duration-500 sm:w-28"
              style={{
                backgroundColor: wood.hex,
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 4px, transparent 4px, transparent 10px)",
              }}
            />

            {/* Framed artwork accent */}
            <div className="absolute top-16 left-1/2 h-24 w-32 -translate-x-1/2 border-4 bg-white/80 shadow-md transition-colors duration-500" style={{ borderColor: accent.hex }}>
              <div className="flex h-full items-center justify-center">
                <div className="h-12 w-12 rounded-full opacity-70" style={{ backgroundColor: accent.hex }} />
              </div>
            </div>

            {/* Sofa block */}
            <div className="absolute bottom-14 left-1/2 flex h-20 w-64 -translate-x-1/2 items-end justify-center gap-2 rounded-t-xl bg-[#EFECE6] p-2 shadow-lg sm:w-80">
              <div className="h-10 w-10 rounded-sm shadow-sm transition-colors duration-500" style={{ backgroundColor: accent.hex }} />
              <div className="h-11 w-10 rounded-sm bg-white/70 shadow-sm" />
              <div className="h-10 w-10 rounded-sm shadow-sm transition-colors duration-500" style={{ backgroundColor: accent.hex }} />
            </div>

            {/* Wooden floor */}
            <div
              className="absolute inset-x-0 bottom-0 h-14 transition-colors duration-500"
              style={{ backgroundColor: wood.hex, filter: "brightness(1.12)" }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-cream px-6 py-4 text-xs">
            <div className="flex flex-wrap gap-4">
              <span><strong>Wall:</strong> {wall.name}</span>
              <span><strong>Wood:</strong> {wood.name}</span>
              <span><strong>Accent:</strong> {accent.name}</span>
            </div>
            <span className="text-muted">Concept preview</span>
          </div>
        </div>
      </div>

      {/* Swatch Controls */}
      <div className="space-y-6 lg:col-span-5">
        <div className="luxury-card space-y-6 rounded-sm p-6">
          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
              1. Wall Paint / Limewash
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {WALL_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setWall(c)}
                  className={`flex items-center gap-2 rounded-sm border px-3 py-2 text-xs transition ${
                    wall.hex === c.hex ? "border-charcoal bg-ivory-deep font-semibold" : "border-line bg-ivory"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
              2. Wood / Veneer Tone
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {WOOD_TONES.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setWood(c)}
                  className={`flex items-center gap-2 rounded-sm border px-3 py-2 text-xs transition ${
                    wood.hex === c.hex ? "border-charcoal bg-ivory-deep font-semibold" : "border-line bg-ivory"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
              3. Brass / Cushion / Curtain Accent
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {ACCENT_FABRICS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setAccent(c)}
                  className={`flex items-center gap-2 rounded-sm border px-3 py-2 text-xs transition ${
                    accent.hex === c.hex ? "border-charcoal bg-ivory-deep font-semibold" : "border-line bg-ivory"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <Link
            href="/estimator"
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-charcoal px-5 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
          >
            Plan This Palette in Estimator
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
