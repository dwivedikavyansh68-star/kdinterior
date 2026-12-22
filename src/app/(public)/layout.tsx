import React from "react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { isPlaceholderValue } from "@/config/site";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  let navServices: { slug: string; title: string; titleHi: string }[] = [];
  try {
    navServices = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, title: true, titleHi: true },
    });
  } catch {
    navServices = [];
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: settings.brandName,
    description: settings.tagline,
    url: siteUrl,
    telephone: settings.phone,
    email: settings.email,
    image: `${siteUrl}/images/hero-living.jpg`,
    ...(isPlaceholderValue(settings.address)
      ? {}
      : {
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.address,
            addressLocality: isPlaceholderValue(settings.city) ? undefined : settings.city,
            addressCountry: "IN",
          },
        }),
  };

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <SiteHeader
        brandName={settings.brandName}
        phone={settings.phone}
        phoneRaw={settings.phoneRaw}
        services={navServices}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <FloatingActions
        phoneRaw={settings.phoneRaw}
        whatsappNumber={settings.whatsappNumber}
        whatsappMessage={settings.whatsappMessage}
      />
      <MobileBottomBar
        phoneRaw={settings.phoneRaw}
        whatsappNumber={settings.whatsappNumber}
        whatsappMessage={settings.whatsappMessage}
      />
    </div>
  );
}
