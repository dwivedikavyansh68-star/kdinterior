"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function ContactForm() {
  const startedAt = useRef(Date.now());
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!consent) {
      setError("Please accept the privacy consent checkbox to submit.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "CONTACT",
          name,
          phone,
          email,
          city,
          requirements: message,
          consentAccepted: consent,
          website,
          formStartedAt: startedAt.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message. Please check your details.");
        return;
      }
      setRequestId(data.requestId);
    } catch {
      setError("Network error. Please call or WhatsApp us directly.");
    } finally {
      setLoading(false);
    }
  };

  if (requestId) {
    return (
      <div className="rounded-sm border border-sage bg-sage-light/60 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-walnut" />
        <h3 className="mt-4 font-serif text-3xl font-medium text-charcoal">
          Thank you, {name}
        </h3>
        <p className="mt-2 text-sm text-charcoal/80">
          Your message has been received. Our team will reach out shortly.
        </p>
        <div className="mx-auto mt-5 inline-block rounded-sm bg-charcoal px-5 py-2.5 text-sm font-semibold tracking-widest text-brass-light">
          Request ID: {requestId}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/track"
            className="rounded-sm border border-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase hover:bg-charcoal hover:text-ivory"
          >
            Track Request
          </Link>
          <button
            type="button"
            onClick={() => {
              setRequestId(null);
              setName("");
              setPhone("");
              setEmail("");
              setCity("");
              setMessage("");
              setConsent(false);
            }}
            className="rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot anti-spam trap */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            Phone / WhatsApp *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            Email (optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            City
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Your city"
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
          Tell us about your project *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Property type, approximate area, rooms you want to design, or preferred call time..."
          className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded-sm accent-brass"
          required
        />
        <span>
          {SITE_CONFIG.consentText}{" "}
          <Link href="/privacy-policy" className="text-brass-dark underline">
            Privacy Policy
          </Link>
        </span>
      </label>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-charcoal px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-ivory uppercase transition hover:bg-walnut disabled:opacity-60 sm:w-auto"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
