"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Heart, Trash2 } from "lucide-react";
import { useMoodBoard } from "@/components/providers/MoodBoardContext";

export function MoodBoardClient() {
  const { items, removeItem, clearBoard } = useMoodBoard();

  if (items.length === 0) {
    return (
      <div className="luxury-card rounded-sm p-14 text-center">
        <Heart className="mx-auto h-10 w-10 text-brass" />
        <h2 className="mt-4 font-serif text-3xl font-medium text-charcoal">
          Your Mood Board is Empty
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Tap the heart icon on any design inside our Design Gallery to collect favourites here
          and attach them straight to your enquiry.
        </p>
        <Link
          href="/gallery"
          className="mt-7 inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
        >
          Explore Design Gallery
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-brass/50 bg-cream p-5">
        <div className="text-sm text-charcoal">
          <strong>{items.length}</strong> saved design(s) ready to share with our team.
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={clearBoard}
            className="rounded-sm border border-line bg-ivory px-4 py-2.5 text-xs font-semibold text-muted hover:text-red-700"
          >
            Clear All
          </button>
          <Link
            href="/estimator?moodboard=1"
            className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
          >
            <Calculator className="h-4 w-4" />
            Attach to My Estimate
          </Link>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="luxury-card overflow-hidden rounded-sm">
            <img src={item.imageUrl} alt={item.title} className="aspect-[4/3] w-full object-cover" />
            <div className="flex items-center justify-between p-4">
              <div>
                <div className="text-[10px] font-semibold tracking-[0.18em] text-brass-dark uppercase">
                  {item.room}
                </div>
                <div className="font-serif text-lg font-medium text-charcoal">{item.title}</div>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="rounded-sm p-2 text-muted hover:bg-red-50 hover:text-red-700"
                aria-label={`Remove ${item.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
