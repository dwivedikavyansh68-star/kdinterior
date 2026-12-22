"use client";

import React from "react";
import Link from "next/link";
import { Calculator, MessageCircle, Phone } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/config/site";
import { useLanguage } from "@/components/providers/LanguageContext";

export function MobileBottomBar({
  phoneRaw,
  whatsappNumber,
  whatsappMessage,
}: {
  phoneRaw: string;
  whatsappNumber: string;
  whatsappMessage: string;
}) {
  const { t } = useLanguage();
  const waUrl = buildWhatsAppUrl(whatsappMessage, whatsappNumber);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-brass/40 bg-charcoal text-ivory shadow-[0_-8px_24px_rgba(28,26,23,0.3)] md:hidden"
      role="navigation"
      aria-label="Quick contact actions"
    >
      <a
        href={buildTelUrl(phoneRaw)}
        className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium tracking-wide transition active:bg-charcoal-soft"
      >
        <Phone className="h-4 w-4 text-brass-light" />
        <span>{t.mobileBar.call}</span>
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center justify-center gap-1 border-x border-ivory/10 py-3 text-[11px] font-medium tracking-wide transition active:bg-charcoal-soft"
      >
        <MessageCircle className="h-4 w-4 text-sage" />
        <span>{t.mobileBar.whatsapp}</span>
      </a>
      <Link
        href="/estimator"
        className="flex flex-col items-center justify-center gap-1 bg-brass py-3 text-[11px] font-semibold tracking-wide text-charcoal transition active:bg-brass-dark"
      >
        <Calculator className="h-4 w-4" />
        <span>{t.mobileBar.estimate}</span>
      </Link>
    </div>
  );
}
