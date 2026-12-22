"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Calculator } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { SampleBadge } from "@/components/ui/SampleBadge";

const HERO_SLIDES = [
  {
    image: "/images/hero-living.jpg",
    alt: "Warm luxury contemporary living room with walnut wood panelling and ivory bouclé sofa",
    label: "Living Spaces",
  },
  {
    image: "/images/hero-penthouse.jpg",
    alt: "Open-plan warm luxury villa living and dining interior at golden hour",
    label: "Full Home Turnkey",
  },
  {
    image: "/images/dining-room.jpg",
    alt: "Solid walnut dining room with sculptural brass chandelier and arched doorway",
    label: "Dining & Hosting",
  },
];

export function HomeHero() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[index];

  return (
    <section className="relative flex min-h-[84vh] items-end overflow-hidden bg-charcoal sm:min-h-[88vh]">
      {/* Slow crossfading background imagery */}
      <AnimatePresence mode="sync">
        <motion.div
          key={current.image}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img
            src={current.image}
            alt={current.alt}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {/* Warm luxury dark vignette gradient for crisp readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/40 to-charcoal/20" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-charcoal/75 via-charcoal/25 to-transparent" />

      {/* Top right honest badge */}
      <div className="absolute top-6 right-6 z-10">
        <SampleBadge label={t.hero.sampleBadge} />
      </div>

      {/* Editorial hero copy */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-24 pb-16 sm:px-8 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-brass" />
            <span className="text-[11px] font-semibold tracking-[0.26em] text-brass-light uppercase">
              {t.hero.eyebrow}
            </span>
          </div>

          <h1 className="font-serif text-4xl leading-[1.06] font-medium tracking-tight text-ivory sm:text-6xl lg:text-[4.5rem]">
            {t.hero.title}
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-ivory/82 sm:text-base">
            {t.hero.subtitle}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href="/estimator"
              className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-brass px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-charcoal uppercase shadow-lg transition hover:bg-brass-light"
            >
              <Calculator className="h-4 w-4" />
              {t.hero.ctaPrimary}
            </Link>
            <Link
              href="/gallery"
              className="inline-flex items-center justify-center gap-2.5 rounded-sm border border-ivory/45 bg-charcoal/35 px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-ivory uppercase backdrop-blur-sm transition hover:border-brass-light hover:bg-charcoal/60"
            >
              {t.hero.ctaSecondary}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Slide indicators */}
          <div className="mt-12 flex items-center gap-4">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.image}
                type="button"
                onClick={() => setIndex(idx)}
                className="group flex items-center gap-2 py-1"
                aria-label={`View slide ${idx + 1}: ${slide.label}`}
              >
                <span
                  className={`h-[2px] transition-all duration-500 ${
                    idx === index ? "w-10 bg-brass" : "w-5 bg-ivory/35 group-hover:bg-ivory/60"
                  }`}
                />
                <span
                  className={`hidden text-[10px] tracking-[0.18em] uppercase sm:inline ${
                    idx === index ? "text-brass-light" : "text-ivory/50"
                  }`}
                >
                  {slide.label}
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
