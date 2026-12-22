"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Loader2 } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const TIME_SLOTS = [
  "10:00 AM – 11:30 AM",
  "12:00 PM – 1:30 PM",
  "3:00 PM – 4:30 PM",
  "5:00 PM – 6:30 PM",
];

export function SiteVisitForm() {
  const startedAt = useRef(Date.now());
  const todayStr = new Date().toISOString().split("T")[0];
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [visitDate, setVisitDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<{ requestId: string; date: string; slot: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!consent) {
      setError("Please accept the privacy consent checkbox.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/site-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          visitDate,
          timeSlot,
          address,
          city,
          notes,
          consentAccepted: consent,
          website,
          formStartedAt: startedAt.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not book your site visit. Please review your details.");
        return;
      }
      setConfirmed({ requestId: data.requestId, date: visitDate, slot: timeSlot });
    } catch {
      setError("Network error. Please call us on +91 94150 74686.");
    } finally {
      setLoading(false);
    }
  };

  if (confirmed) {
    return (
      <div className="rounded-sm border border-sage bg-sage-light/60 p-8 text-center">
        <CheckCircle2 className="mx-auto h-11 w-11 text-walnut" />
        <h3 className="mt-4 font-serif text-3xl font-medium text-charcoal">
          Site Visit Requested
        </h3>
        <p className="mt-2 text-sm text-charcoal/85">
          We received your request for <strong>{confirmed.date}</strong> ({confirmed.slot}). Our
          team will confirm shortly by phone or WhatsApp.
        </p>
        <div className="mx-auto mt-5 inline-block rounded-sm bg-charcoal px-5 py-2.5 text-sm font-semibold tracking-widest text-brass-light">
          Request ID: {confirmed.requestId}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/track"
            className="rounded-sm border border-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase"
          >
            Track Request
          </Link>
          <Link
            href="/estimator"
            className="rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
          >
            Try Cost Estimator
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            Full Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            Phone Number *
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
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City / Locality"
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            Preferred Date *
          </label>
          <input
            type="date"
            required
            min={todayStr}
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
            Time Slot *
          </label>
          <select
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
          Site Address *
        </label>
        <textarea
          required
          rows={2}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Flat / house number, building name, landmark"
          className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
          Notes (optional)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Property size, key handover status, rooms you want to discuss..."
          className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brass"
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
        className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-charcoal px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-ivory uppercase transition hover:bg-walnut disabled:opacity-60 sm:w-auto"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4" />}
        {loading ? "Booking..." : "Request Site Visit"}
      </button>
    </form>
  );
}
