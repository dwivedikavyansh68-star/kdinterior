"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (items.length === 0) {
    return (
      <div className="rounded-sm border border-line bg-cream p-8 text-center text-sm text-muted">
        No FAQs have been published yet. Add them from Admin → FAQs.
      </div>
    );
  }

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-brass-dark"
              aria-expanded={isOpen}
            >
              <span className="font-serif text-xl font-medium text-charcoal sm:text-[1.35rem]">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-brass-dark transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="pb-6 pr-8 text-sm leading-relaxed text-muted sm:text-[15px]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
