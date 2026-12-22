import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl, isPlaceholderValue } from "@/config/site";
import type { ResolvedSiteSettings } from "@/lib/settings";

export function SiteFooter({ settings }: { settings: ResolvedSiteSettings }) {
  const year = new Date().getFullYear();
  const waUrl = buildWhatsAppUrl(settings.whatsappMessage, settings.whatsappNumber);
  const hasAddress = !isPlaceholderValue(settings.address) || !isPlaceholderValue(settings.city);

  return (
    <footer className="border-t border-brass/30 bg-charcoal pb-24 text-ivory/85 md:pb-0">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-brass bg-charcoal-soft font-serif text-lg font-semibold text-brass-light">
                KD
              </span>
              <div>
                <div className="font-serif text-2xl font-medium text-ivory">
                  {settings.brandName}
                </div>
                <div className="text-[10px] tracking-[0.2em] text-brass-light uppercase">
                  Turnkey Studio
                </div>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-ivory/70">
              {settings.tagline}
            </p>
            <div className="brass-rule-left mt-6 w-24" />
            <p className="mt-4 text-xs text-ivory/55">
              Placeholder gallery imagery on this site is clearly marked &ldquo;Sample design&rdquo;
              and can be updated from the studio admin panel.
            </p>
          </div>

          {/* Studio links */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.22em] text-brass-light uppercase">
              Studio
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><Link href="/" className="transition hover:text-brass-light">Home</Link></li>
              <li><Link href="/about" className="transition hover:text-brass-light">About Us</Link></li>
              <li><Link href="/services" className="transition hover:text-brass-light">All 19 Services</Link></li>
              <li><Link href="/gallery" className="transition hover:text-brass-light">Design Gallery</Link></li>
              <li><Link href="/projects" className="transition hover:text-brass-light">Projects</Link></li>
              <li><Link href="/materials" className="transition hover:text-brass-light">Materials & Finishes</Link></li>
              <li><Link href="/blog" className="transition hover:text-brass-light">Blog / Design Ideas</Link></li>
              <li><Link href="/faq" className="transition hover:text-brass-light">FAQ</Link></li>
            </ul>
          </div>

          {/* Tools & Planning */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.22em] text-brass-light uppercase">
              Planning Tools
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><Link href="/estimator" className="transition hover:text-brass-light">Smart Cost Estimator</Link></li>
              <li><Link href="/site-visit" className="transition hover:text-brass-light">Book a Site Visit</Link></li>
              <li><Link href="/track" className="transition hover:text-brass-light">Track My Request</Link></li>
              <li><Link href="/style-quiz" className="transition hover:text-brass-light">Style Quiz</Link></li>
              <li><Link href="/mood-board" className="transition hover:text-brass-light">My Mood Board</Link></li>
              <li><Link href="/color-palette" className="transition hover:text-brass-light">Colour Palette Previewer</Link></li>
              <li><Link href="/referral" className="transition hover:text-brass-light">Refer a Friend</Link></li>
              <li><Link href="/contact" className="transition hover:text-brass-light">Contact</Link></li>
            </ul>
          </div>

          {/* Direct contact */}
          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.22em] text-brass-light uppercase">
              Get in Touch
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm">
              <li>
                <a
                  href={buildTelUrl(settings.phoneRaw)}
                  className="flex items-start gap-2.5 transition hover:text-brass-light"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 transition hover:text-brass-light"
                >
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
                  <span>Chat on WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-2.5 transition hover:text-brass-light"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
                  <span className="break-all">{settings.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-ivory/70">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
                <span>
                  {hasAddress
                    ? [settings.address, settings.city].filter((v) => !isPlaceholderValue(v)).join(", ")
                    : "City / Address: [FILL IN] — editable in Admin → Settings"}
                </span>
              </li>
            </ul>
            <div className="mt-6">
              <Link
                href="/estimator"
                className="inline-flex w-full items-center justify-center rounded-sm border border-brass bg-brass/10 px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-brass-light uppercase transition hover:bg-brass hover:text-charcoal"
              >
                Get Free Estimate
              </Link>
            </div>
          </div>
        </div>

        <div className="brass-rule mt-14 opacity-40" />

        <div className="mt-6 flex flex-col items-start justify-between gap-4 text-xs text-ivory/55 sm:flex-row sm:items-center">
          <p>© {year} {settings.brandName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="transition hover:text-ivory">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-ivory">
              Terms & Conditions
            </Link>
            <Link href="/admin" className="transition hover:text-brass-light">
              Owner Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
