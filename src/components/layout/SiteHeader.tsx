"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Globe,
  Heart,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useMoodBoard } from "@/components/providers/MoodBoardContext";
import { buildTelUrl } from "@/config/site";

interface HeaderProps {
  brandName: string;
  phone: string;
  phoneRaw: string;
  services: { slug: string; title: string; titleHi: string }[];
}

export function SiteHeader({ brandName, phone, phoneRaw, services }: HeaderProps) {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLanguage();
  const { items: moodItems } = useMoodBoard();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ivory/95 backdrop-blur-md">
      {/* Subtle top announcement bar */}
      <div className="hidden bg-charcoal text-ivory/85 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-[11px] tracking-[0.12em]">
          <span className="uppercase">
            {locale === "hi"
              ? "डिज़ाइन से पूरी फ़र्निशिंग तक, एक ही छत के नीचे"
              : "From Design to Complete Furnishing, Under One Roof"}
          </span>
          <div className="flex items-center gap-5">
            <Link href="/track" className="transition hover:text-brass-light">
              {t.nav.track}
            </Link>
            <Link href="/site-visit" className="transition hover:text-brass-light">
              {t.nav.siteVisit}
            </Link>
            <a
              href={buildTelUrl(phoneRaw)}
              className="inline-flex items-center gap-1.5 text-brass-light transition hover:text-ivory"
            >
              <Phone className="h-3 w-3" />
              {phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand mark */}
        <Link href="/" className="group flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-brass bg-charcoal font-serif text-lg font-semibold tracking-wider text-brass-light transition group-hover:bg-walnut">
            KD
          </span>
          <div className="leading-tight">
            <div className="font-serif text-xl font-semibold tracking-wide text-charcoal sm:text-2xl">
              {brandName}
            </div>
            <div className="text-[9px] font-medium tracking-[0.22em] text-brass-dark uppercase">
              Turnkey Interiors
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          <Link
            href="/"
            className={`text-[13px] font-medium tracking-wide transition hover:text-brass-dark ${
              isActive("/") ? "text-brass-dark" : "text-charcoal/85"
            }`}
          >
            {t.nav.home}
          </Link>

          <Link
            href="/about"
            className={`text-[13px] font-medium tracking-wide transition hover:text-brass-dark ${
              isActive("/about") ? "text-brass-dark" : "text-charcoal/85"
            }`}
          >
            {t.nav.about}
          </Link>

          {/* Services mega menu */}
          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((v) => !v)}
              className={`inline-flex items-center gap-1 text-[13px] font-medium tracking-wide transition hover:text-brass-dark ${
                isActive("/services") ? "text-brass-dark" : "text-charcoal/85"
              }`}
              aria-expanded={servicesOpen}
            >
              {t.nav.services}
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {servicesOpen && (
              <div className="absolute top-full left-1/2 w-[660px] -translate-x-1/2 pt-3">
                <div className="rounded-sm border border-line bg-cream p-6 shadow-2xl">
                  <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                    <span className="text-[11px] font-semibold tracking-[0.18em] text-brass-dark uppercase">
                      All 19 Turnkey Services
                    </span>
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="text-xs font-medium text-charcoal underline decoration-brass underline-offset-4 hover:text-brass-dark"
                    >
                      Overview →
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                    {services.map((s) => (
                      <Link
                        key={s.slug}
                        href={`/services/${s.slug}`}
                        onClick={() => setServicesOpen(false)}
                        className="rounded-sm px-2 py-1.5 text-[13px] text-charcoal/85 transition hover:bg-ivory-deep hover:text-charcoal"
                      >
                        {locale === "hi" ? s.titleHi : s.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/gallery"
            className={`text-[13px] font-medium tracking-wide transition hover:text-brass-dark ${
              isActive("/gallery") ? "text-brass-dark" : "text-charcoal/85"
            }`}
          >
            {t.nav.gallery}
          </Link>

          <Link
            href="/projects"
            className={`text-[13px] font-medium tracking-wide transition hover:text-brass-dark ${
              isActive("/projects") ? "text-brass-dark" : "text-charcoal/85"
            }`}
          >
            {t.nav.projects}
          </Link>

          <Link
            href="/materials"
            className={`text-[13px] font-medium tracking-wide transition hover:text-brass-dark ${
              isActive("/materials") ? "text-brass-dark" : "text-charcoal/85"
            }`}
          >
            {t.nav.materials}
          </Link>

          <Link
            href="/contact"
            className={`text-[13px] font-medium tracking-wide transition hover:text-brass-dark ${
              isActive("/contact") ? "text-brass-dark" : "text-charcoal/85"
            }`}
          >
            {t.nav.contact}
          </Link>
        </nav>

        {/* Right utility actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1 rounded-sm border border-line bg-cream px-2.5 py-1.5 text-xs font-medium text-charcoal transition hover:border-brass"
            aria-label="Switch language between English and Hindi"
          >
            <Globe className="h-3.5 w-3.5 text-brass-dark" />
            <span>{t.switchLangLabel}</span>
          </button>

          <Link
            href="/mood-board"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-sm border border-line bg-cream text-charcoal transition hover:border-brass"
            aria-label="Open saved mood board"
          >
            <Heart className="h-4 w-4" />
            {moodItems.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 text-[10px] font-semibold text-charcoal">
                {moodItems.length}
              </span>
            )}
          </Link>

          <Link
            href="/estimator"
            className="hidden rounded-sm bg-charcoal px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-ivory uppercase transition hover:bg-walnut sm:inline-flex"
          >
            {t.nav.getEstimate}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-line bg-cream text-charcoal lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-cream lg:hidden">
          <div className="max-h-[calc(100vh-80px)] overflow-y-auto px-5 py-6">
            <div className="flex flex-col gap-1">
              {[
                { href: "/", label: t.nav.home },
                { href: "/about", label: t.nav.about },
                { href: "/services", label: `${t.nav.services} (All 19)` },
                { href: "/gallery", label: t.nav.gallery },
                { href: "/projects", label: t.nav.projects },
                { href: "/materials", label: t.nav.materials },
                { href: "/estimator", label: t.nav.estimator },
                { href: "/site-visit", label: t.nav.siteVisit },
                { href: "/track", label: t.nav.track },
                { href: "/style-quiz", label: t.nav.styleQuiz },
                { href: "/mood-board", label: `${t.nav.moodBoard} (${moodItems.length})` },
                { href: "/color-palette", label: t.nav.colorPalette },
                { href: "/blog", label: t.nav.blog },
                { href: "/faq", label: t.nav.faq },
                { href: "/referral", label: t.nav.referral },
                { href: "/contact", label: t.nav.contact },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-sm px-3 py-2.5 text-sm font-medium text-charcoal transition hover:bg-ivory-deep"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <Link
                href="/estimator"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-sm bg-charcoal px-4 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
              >
                {t.nav.getEstimate}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
