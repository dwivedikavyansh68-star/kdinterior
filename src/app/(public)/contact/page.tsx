import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { buildTelUrl, buildWhatsAppUrl, isPlaceholderValue } from "@/config/site";
import { SectionHeading } from "@/components/ui/SampleBadge";
import { ContactForm } from "@/components/forms/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Call, WhatsApp, email, or message KD Interior for turnkey interior design and furnishing.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const waUrl = buildWhatsAppUrl(settings.whatsappMessage, settings.whatsappNumber);
  const showMap = Boolean(settings.mapEmbedUrl && settings.mapEmbedUrl.startsWith("https://"));

  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Reach Out"
            title="Contact KD Interior"
            subtitle="Have a floor plan ready or just exploring ideas? Speak directly with our family studio team."
            dark
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="luxury-card space-y-5 rounded-sm p-7">
              <h2 className="font-serif text-2xl font-medium text-charcoal">Direct Details</h2>
              <div className="space-y-4 text-sm">
                <a
                  href={buildTelUrl(settings.phoneRaw)}
                  className="flex items-start gap-3 transition hover:text-brass-dark"
                >
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brass-dark" />
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Phone</div>
                    <div className="font-semibold text-charcoal">{settings.phone}</div>
                  </div>
                </a>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 transition hover:text-brass-dark"
                >
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-sage" />
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">WhatsApp</div>
                    <div className="font-semibold text-charcoal">Chat directly with pre-filled message</div>
                  </div>
                </a>

                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-3 transition hover:text-brass-dark"
                >
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brass-dark" />
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Email</div>
                    <div className="font-semibold text-charcoal break-all">{settings.email}</div>
                  </div>
                </a>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brass-dark" />
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
                      Studio Address / Service Area
                    </div>
                    <div className="text-charcoal/85">
                      {!isPlaceholderValue(settings.address) ? settings.address : "[FILL IN — Address]"}
                      {" • "}
                      {!isPlaceholderValue(settings.city) ? settings.city : "[FILL IN — City]"}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brass-dark" />
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Hours</div>
                    <div className="text-charcoal/85">{settings.workingHours}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Map placeholder or real embed */}
            <div className="overflow-hidden rounded-sm border border-line bg-cream">
              {showMap ? (
                <iframe
                  src={settings.mapEmbedUrl}
                  title="KD Interior Location Map"
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex h-52 flex-col items-center justify-center p-6 text-center">
                  <MapPin className="h-8 w-8 text-brass" />
                  <p className="mt-3 font-serif text-xl text-charcoal">Map Location [FILL IN]</p>
                  <p className="mt-1 text-xs text-muted">
                    Paste your Google Maps embed URL inside <strong>Admin → Settings</strong> to show
                    an interactive map here.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="luxury-card rounded-sm p-7 sm:p-10">
              <h2 className="font-serif text-3xl font-medium text-charcoal">Send an Enquiry</h2>
              <p className="mt-2 mb-7 text-sm text-muted">
                Every enquiry receives a unique Request ID so you can track its status online.
              </p>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
