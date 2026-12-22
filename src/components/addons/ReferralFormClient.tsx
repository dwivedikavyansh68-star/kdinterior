"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ReferralFormClient() {
  const startedAt = useRef(Date.now());
  const [referrerName, setReferrerName] = useState("");
  const [referrerPhone, setReferrerPhone] = useState("");
  const [friendName, setFriendName] = useState("");
  const [friendPhone, setFriendPhone] = useState("");
  const [friendCity, setFriendCity] = useState("");
  const [projectType, setProjectType] = useState("Full Home Turnkey");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/referrals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referrerName,
          referrerPhone,
          friendName,
          friendPhone,
          friendCity,
          projectType,
          notes,
          consentAccepted: consent,
          website,
          formStartedAt: startedAt.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit referral.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-sm border border-sage bg-sage-light/60 p-10 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-walnut" />
        <h3 className="mt-4 font-serif text-3xl font-medium text-charcoal">
          Thank you for the referral!
        </h3>
        <p className="mt-2 text-sm text-charcoal/80">
          We appreciate your trust in KD Interior and will reach out to {friendName} respectfully.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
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
          <label className="mb-1 block text-xs font-semibold text-charcoal uppercase">Your Name *</label>
          <input required value={referrerName} onChange={(e) => setReferrerName(e.target.value)} className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal uppercase">Your Phone *</label>
          <input required type="tel" value={referrerPhone} onChange={(e) => setReferrerPhone(e.target.value)} className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal uppercase">Friend&rsquo;s Name *</label>
          <input required value={friendName} onChange={(e) => setFriendName(e.target.value)} className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal uppercase">Friend&rsquo;s Phone *</label>
          <input required type="tel" value={friendPhone} onChange={(e) => setFriendPhone(e.target.value)} className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal uppercase">City</label>
          <input value={friendCity} onChange={(e) => setFriendCity(e.target.value)} className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal uppercase">Project Type</label>
          <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm">
            <option>Full Home Turnkey</option>
            <option>Modular Kitchen</option>
            <option>Bedroom / Wardrobe</option>
            <option>Office / Showroom</option>
            <option>Renovation</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-charcoal uppercase">Notes (optional)</label>
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm" />
      </div>
      <label className="flex items-start gap-2.5 text-xs text-muted">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brass" />
        <span>I confirm I have permission to share my friend&rsquo;s contact details with KD Interior.</span>
      </label>
      {error && <div className="rounded-sm bg-red-50 px-4 py-2.5 text-xs text-red-800">{error}</div>}
      <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? "Submitting..." : "Submit Referral"}
      </button>
    </form>
  );
}
