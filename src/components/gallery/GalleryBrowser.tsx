"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, Heart, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useMoodBoard } from "@/components/providers/MoodBoardContext";
import { SampleBadge } from "@/components/ui/SampleBadge";

export interface GalleryItemDTO {
  id: string;
  title: string;
  room: string;
  style: string;
  budgetTier: string;
  imageUrl: string;
  altText: string;
  caption: string;
  isSample: boolean;
}

export function GalleryBrowser({ items }: { items: GalleryItemDTO[] }) {
  const { isSaved, toggleItem } = useMoodBoard();
  const [roomFilter, setRoomFilter] = useState("All");
  const [styleFilter, setStyleFilter] = useState("All");
  const [budgetFilter, setBudgetFilter] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const rooms = useMemo(
    () => ["All", ...Array.from(new Set(items.map((i) => i.room)))],
    [items]
  );
  const styles = useMemo(
    () => ["All", ...Array.from(new Set(items.map((i) => i.style)))],
    [items]
  );
  const budgets = ["All", "Basic", "Premium", "Luxury"];

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        if (roomFilter !== "All" && item.room !== roomFilter) return false;
        if (styleFilter !== "All" && item.style !== styleFilter) return false;
        if (budgetFilter !== "All" && item.budgetTier !== budgetFilter) return false;
        return true;
      }),
    [items, roomFilter, styleFilter, budgetFilter]
  );

  const activeLightbox = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div>
      {/* Filter bar */}
      <div className="mb-10 grid gap-4 rounded-sm border border-line bg-cream p-5 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] text-muted uppercase">
            Room / Space
          </label>
          <select
            value={roomFilter}
            onChange={(e) => {
              setRoomFilter(e.target.value);
              setLightboxIdx(null);
            }}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-charcoal focus:border-brass focus:outline-none"
          >
            {rooms.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] text-muted uppercase">
            Design Style
          </label>
          <select
            value={styleFilter}
            onChange={(e) => {
              setStyleFilter(e.target.value);
              setLightboxIdx(null);
            }}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-charcoal focus:border-brass focus:outline-none"
          >
            {styles.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.2em] text-muted uppercase">
            Budget Tier
          </label>
          <div className="flex flex-wrap gap-1.5">
            {budgets.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => {
                  setBudgetFilter(b);
                  setLightboxIdx(null);
                }}
                className={`rounded-sm px-3 py-2 text-xs font-medium transition ${
                  budgetFilter === b
                    ? "bg-charcoal text-ivory"
                    : "border border-line bg-ivory text-charcoal hover:border-brass"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="mb-6 flex items-center justify-between text-xs text-muted">
        <span>
          Showing <strong>{filtered.length}</strong> of {items.length} designs
        </span>
        {(roomFilter !== "All" || styleFilter !== "All" || budgetFilter !== "All") && (
          <button
            type="button"
            onClick={() => {
              setRoomFilter("All");
              setStyleFilter("All");
              setBudgetFilter("All");
            }}
            className="font-medium text-brass-dark underline underline-offset-4"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-sm border border-line bg-cream p-16 text-center">
          <p className="font-serif text-2xl text-charcoal">No designs match these filters</p>
          <p className="mt-2 text-sm text-muted">
            Try switching to &ldquo;All&rdquo; rooms or styles to explore more inspiration.
          </p>
          <button
            type="button"
            onClick={() => {
              setRoomFilter("All");
              setStyleFilter("All");
              setBudgetFilter("All");
            }}
            className="mt-5 rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
          >
            Show All Designs
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => {
            const saved = isSaved(item.id);
            return (
              <div
                key={item.id}
                className="group luxury-card flex flex-col overflow-hidden rounded-sm transition hover:border-brass"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-ivory-deep text-left"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.altText}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  {item.isSample && (
                    <SampleBadge className="absolute top-3 left-3" />
                  )}
                  <span className="absolute right-3 bottom-3 rounded-sm bg-charcoal/75 px-2.5 py-1 text-[10px] tracking-[0.14em] text-ivory uppercase backdrop-blur-sm">
                    View
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.18em] text-brass-dark uppercase">
                    <span>{item.room}</span>
                    <span className="text-muted">{item.budgetTier}</span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-medium text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted">{item.style} Style</p>

                  <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
                    <Link
                      href={`/estimator?design=${encodeURIComponent(item.id)}&designTitle=${encodeURIComponent(item.title)}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-charcoal px-3 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-ivory uppercase transition hover:bg-walnut"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      I want this design
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        toggleItem({
                          id: item.id,
                          title: item.title,
                          room: item.room,
                          style: item.style,
                          budgetTier: item.budgetTier,
                          imageUrl: item.imageUrl,
                        })
                      }
                      aria-label={saved ? "Remove from mood board" : "Save to mood board"}
                      className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-sm border transition ${
                        saved
                          ? "border-brass bg-brass text-charcoal"
                          : "border-line bg-ivory text-charcoal hover:border-brass"
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeLightbox && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/92 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 bg-charcoal text-ivory hover:border-brass"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
                }
                className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full border border-ivory/30 bg-charcoal/70 text-ivory hover:border-brass"
                aria-label="Previous design"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
                className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full border border-ivory/30 bg-charcoal/70 text-ivory hover:border-brass"
                aria-label="Next design"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-sm border border-brass/40 bg-cream shadow-2xl">
            <div className="relative bg-charcoal">
              <img
                src={activeLightbox.imageUrl}
                alt={activeLightbox.altText}
                className="mx-auto max-h-[64vh] w-full object-contain"
              />
              {activeLightbox.isSample && (
                <SampleBadge className="absolute top-4 left-4" />
              )}
            </div>
            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <div className="text-[11px] font-semibold tracking-[0.2em] text-brass-dark uppercase">
                  {activeLightbox.room} • {activeLightbox.style} • {activeLightbox.budgetTier}
                </div>
                <h3 className="mt-1 font-serif text-2xl font-medium text-charcoal">
                  {activeLightbox.title}
                </h3>
                {activeLightbox.caption && (
                  <p className="mt-1 text-xs text-muted">{activeLightbox.caption}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    toggleItem({
                      id: activeLightbox.id,
                      title: activeLightbox.title,
                      room: activeLightbox.room,
                      style: activeLightbox.style,
                      budgetTier: activeLightbox.budgetTier,
                      imageUrl: activeLightbox.imageUrl,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-sm border border-line bg-ivory px-4 py-2.5 text-xs font-semibold text-charcoal uppercase hover:border-brass"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${isSaved(activeLightbox.id) ? "fill-brass text-brass" : ""}`}
                  />
                  {isSaved(activeLightbox.id) ? "Saved" : "Save"}
                </button>
                <Link
                  href={`/estimator?design=${encodeURIComponent(activeLightbox.id)}&designTitle=${encodeURIComponent(activeLightbox.title)}`}
                  className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-ivory uppercase hover:bg-walnut"
                >
                  I want this design
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
