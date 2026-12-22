"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";

type StyleKey = "MODERN" | "CONTEMPORARY" | "TRADITIONAL" | "MINIMAL";

interface QuizQuestion {
  title: string;
  options: { label: string; image: string; style: StyleKey }[];
}

const QUESTIONS: QuizQuestion[] = [
  {
    title: "1. Which living room mood feels most like home?",
    options: [
      { label: "Clean & Architectural", image: "/images/hero-living.jpg", style: "MODERN" },
      { label: "Warm & Layered", image: "/images/hero-penthouse.jpg", style: "CONTEMPORARY" },
      { label: "Heritage & Graceful", image: "/images/pooja-room.jpg", style: "TRADITIONAL" },
      { label: "Calm & Uncluttered", image: "/images/wall-ceiling.jpg", style: "MINIMAL" },
    ],
  },
  {
    title: "2. Which dining setting appeals to you?",
    options: [
      { label: "Sleek Walnut & Linear Glow", image: "/images/dining-room.jpg", style: "CONTEMPORARY" },
      { label: "Minimal Open Space", image: "/images/hero-penthouse.jpg", style: "MINIMAL" },
      { label: "Warm Stone & Contrast", image: "/images/modular-kitchen.jpg", style: "MODERN" },
      { label: "Festive Classic Detail", image: "/images/pooja-room.jpg", style: "TRADITIONAL" },
    ],
  },
  {
    title: "3. Pick your favourite kitchen aesthetic",
    options: [
      { label: "Handleless Marble & Wood", image: "/images/modular-kitchen.jpg", style: "MODERN" },
      { label: "Soft Neutral Harmony", image: "/images/hero-living.jpg", style: "MINIMAL" },
      { label: "Balanced Warm Family Hub", image: "/images/dining-room.jpg", style: "CONTEMPORARY" },
      { label: "Carved & Rich Warmth", image: "/images/pooja-room.jpg", style: "TRADITIONAL" },
    ],
  },
  {
    title: "4. How should your bedroom feel at night?",
    options: [
      { label: "Boutique Hotel Fluted Wood", image: "/images/master-bedroom.jpg", style: "CONTEMPORARY" },
      { label: "Whisper-Quiet Linen", image: "/images/wall-ceiling.jpg", style: "MINIMAL" },
      { label: "Crisp Backlit Lines", image: "/images/bathroom-luxury.jpg", style: "MODERN" },
      { label: "Classic Brass & Teak", image: "/images/pooja-room.jpg", style: "TRADITIONAL" },
    ],
  },
  {
    title: "5. Which wall & ceiling detail draws your eye?",
    options: [
      { label: "Subtle Cove & Limewash", image: "/images/wall-ceiling.jpg", style: "MINIMAL" },
      { label: "Fluted Walnut Slats", image: "/images/hero-living.jpg", style: "CONTEMPORARY" },
      { label: "Travertine & Brass", image: "/images/bathroom-luxury.jpg", style: "MODERN" },
      { label: "Intricate Jali Craft", image: "/images/pooja-room.jpg", style: "TRADITIONAL" },
    ],
  },
  {
    title: "6. Pick your ideal sanctuary vibe",
    options: [
      { label: "Spa Stone Serenity", image: "/images/bathroom-luxury.jpg", style: "MINIMAL" },
      { label: "Editorial Open-Plan", image: "/images/hero-penthouse.jpg", style: "CONTEMPORARY" },
      { label: "Crisp Contemporary Edge", image: "/images/modular-kitchen.jpg", style: "MODERN" },
      { label: "Spiritual Warmth", image: "/images/pooja-room.jpg", style: "TRADITIONAL" },
    ],
  },
];

const STYLE_RESULTS: Record<StyleKey, { title: string; desc: string; palette: string[]; image: string }> = {
  MODERN: {
    title: "Modern Warm",
    desc: "You love crisp geometry, handleless cabinetry, stone countertops, and purposeful warm lighting with zero visual clutter.",
    palette: ["#1C1A17", "#F7F3EC", "#B8935A", "#5A3E2B"],
    image: "/images/modular-kitchen.jpg",
  },
  CONTEMPORARY: {
    title: "Warm Contemporary",
    desc: "You are drawn to inviting editorial spaces — curved bouclé seating, fluted walnut timber, soft layered drapery, and ambient cove glow.",
    palette: ["#F7F3EC", "#5A3E2B", "#8A9A86", "#B8935A"],
    image: "/images/hero-living.jpg",
  },
  TRADITIONAL: {
    title: "Refined Traditional",
    desc: "You appreciate Indian craftsmanship reimagined calmly: warm teakwood jali, ivory marble, brushed brass accents, and timeless symmetry.",
    palette: ["#5A3E2B", "#B8935A", "#F7F3EC", "#1C1A17"],
    image: "/images/pooja-room.jpg",
  },
  MINIMAL: {
    title: "Minimal Luxury",
    desc: "You find peace in quiet textures — limewash walls, travertine stone, concealed storage, generous daylight, and breathing room.",
    palette: ["#F7F3EC", "#E5EAE4", "#8A9A86", "#B8935A"],
    image: "/images/wall-ceiling.jpg",
  },
};

export function StyleQuizClient() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<StyleKey, number>>({
    MODERN: 0,
    CONTEMPORARY: 0,
    TRADITIONAL: 0,
    MINIMAL: 0,
  });

  const isDone = step >= QUESTIONS.length;
  const winner: StyleKey = (Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "CONTEMPORARY") as StyleKey;

  const choose = (style: StyleKey) => {
    setScores((prev) => ({ ...prev, [style]: prev[style] + 1 }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setScores({ MODERN: 0, CONTEMPORARY: 0, TRADITIONAL: 0, MINIMAL: 0 });
    setStep(0);
  };

  if (isDone) {
    const res = STYLE_RESULTS[winner];
    return (
      <div className="luxury-card overflow-hidden rounded-sm">
        <div className="grid lg:grid-cols-2">
          <div className="relative bg-charcoal">
            <img src={res.image} alt={res.title} className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-brass-dark uppercase">
              <Sparkles className="h-4 w-4" /> Your Matched Style
            </div>
            <h2 className="mt-3 font-serif text-4xl font-medium text-charcoal sm:text-5xl">
              {res.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">{res.desc}</p>
            <div className="mt-6 flex items-center gap-3">
              {res.palette.map((hex) => (
                <div key={hex} className="text-center">
                  <div
                    className="h-10 w-10 rounded-full border border-line shadow-sm"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="mt-1 block text-[10px] text-muted">{hex}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/estimator?style=${winner}`}
                className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
              >
                Pre-fill Cost Estimator
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-sm border border-line bg-ivory px-5 py-3.5 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const q = QUESTIONS[step];
  return (
    <div className="space-y-6">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory-deep">
        <div
          className="h-full bg-brass transition-all duration-500"
          style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
        />
      </div>
      <div className="luxury-card rounded-sm p-6 sm:p-8">
        <div className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
          Question {step + 1} of {QUESTIONS.length}
        </div>
        <h2 className="mt-2 font-serif text-3xl font-medium text-charcoal">{q.title}</h2>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {q.options.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => choose(opt.style)}
              className="group overflow-hidden rounded-sm border border-line bg-ivory text-left transition hover:border-brass"
            >
              <div className="aspect-[16/10] overflow-hidden bg-ivory-deep">
                <img
                  src={opt.image}
                  alt={opt.label}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4 font-serif text-xl font-medium text-charcoal group-hover:text-brass-dark">
                {opt.label}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
