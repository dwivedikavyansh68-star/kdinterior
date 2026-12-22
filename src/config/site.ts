// Single source of truth for KD Interior business defaults.
// These can also be edited at runtime from the Admin Panel (/admin/settings).

export const SITE_CONFIG = {
  brandName: "KD Interior",
  brandNameHi: "केडी इंटीरियर",
  tagline: "From Design to Complete Furnishing, Under One Roof",
  taglineHi: "डिज़ाइन से लेकर पूरी फ़र्निशिंग तक, एक ही छत के नीचे",
  phone: "+91 94150 74686",
  phoneRaw: "+919415074686",
  whatsappNumber: "919415074686",
  whatsappDefaultMessage:
    "Hello KD Interior, I would like to discuss an interior design and turnkey furnishing project.",
  email: "kdinterior789@gmail.com",
  city: "[FILL IN]",
  serviceArea: "[FILL IN]",
  address: "[FILL IN]",
  workingHours: "[FILL IN — e.g. Mon–Sat, 10:00 AM – 7:00 PM]",
  disclaimer:
    "This is an approximate estimate. The final quotation is given after a site measurement.",
  disclaimerHi:
    "यह एक अनुमानित लागत है। अंतिम कोटेशन साइट माप के बाद ही दिया जाएगा।",
  consentVersion: "2026-v1",
  consentText:
    "I agree to let KD Interior contact me by phone, WhatsApp, or email regarding my enquiry, and I have read the Privacy Policy.",
  defaultMilestones: [
    {
      stage: "Booking & Design Kick-off",
      percentage: 10,
      description: "Concept alignment, site measurement, and 2D layout planning.",
    },
    {
      stage: "3D Design Approval & Material Selection",
      percentage: 20,
      description: "Finalising 3D views, laminates, veneers, lighting, and finishes.",
    },
    {
      stage: "Material Procurement & Factory Start",
      percentage: 30,
      description: "Woodwork, modular units, false ceiling, and electrical prep begin.",
    },
    {
      stage: "On-Site Installation & Finishing",
      percentage: 30,
      description: "Assembly, painting, lighting fixtures, wall finishes, and soft furnishings.",
    },
    {
      stage: "Snag Check & Handover",
      percentage: 10,
      description: "Deep inspection, touch-ups, cleaning, and key handover.",
    },
  ],
  maxUploadBytes: 10 * 1024 * 1024, // 10 MB per file
  allowedUploadMimes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ],
} as const;

export function buildWhatsAppUrl(
  customMessage?: string,
  number: string = SITE_CONFIG.whatsappNumber
): string {
  const cleanNumber = number.replace(/\D/g, "");
  const message = customMessage || SITE_CONFIG.whatsappDefaultMessage;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string = SITE_CONFIG.phoneRaw): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function isPlaceholderValue(val: string | null | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  return !trimmed || trimmed.startsWith("[FILL IN");
}
