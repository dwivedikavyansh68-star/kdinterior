"use client";

import React from "react";
import { MessageCircle, Phone } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/config/site";

export function FloatingActions({
  phoneRaw,
  whatsappNumber,
  whatsappMessage,
}: {
  phoneRaw: string;
  whatsappNumber: string;
  whatsappMessage: string;
}) {
  const waUrl = buildWhatsAppUrl(whatsappMessage, whatsappNumber);

  return (
    <div className="fixed right-6 bottom-6 z-30 hidden flex-col gap-3 md:flex">
      <a
        href={buildTelUrl(phoneRaw)}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-brass/50 bg-charcoal text-ivory shadow-xl transition hover:scale-105 hover:bg-walnut"
        aria-label="Call KD Interior"
        title="Call KD Interior"
      >
        <Phone className="h-5 w-5" />
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105 hover:brightness-95"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </div>
  );
}
