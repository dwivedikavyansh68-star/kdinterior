"use client";

import React, { useState } from "react";
import { Loader2, Save } from "lucide-react";

interface SettingsState {
  brandName: string;
  tagline: string;
  phone: string;
  phoneRaw: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  city: string;
  serviceArea: string;
  address: string;
  mapEmbedUrl: string;
  workingHours: string;
  aboutStory: string;
  publicStatsJson: string;
  teamMembersJson: string;
  paymentMilestonesJson: string;
}

export function SettingsClient({ initial }: { initial: SettingsState }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setMsg(res.ok ? "Settings saved! Live website updated." : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="luxury-card space-y-6 rounded-sm p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">Brand Name</label>
          <input
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">Tagline</label>
          <input
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">Phone (Display)</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">WhatsApp Digits (no +)</label>
          <input
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">Contact Email</label>
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">City</label>
          <input
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">Service Area</label>
          <input
            value={form.serviceArea}
            onChange={(e) => setForm({ ...form, serviceArea: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">Working Hours</label>
          <input
            value={form.workingHours}
            onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted uppercase">Full Address</label>
        <input
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted uppercase">
          Google Maps Embed URL (optional)
        </label>
        <input
          value={form.mapEmbedUrl}
          onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
          placeholder="https://www.google.com/maps/embed?..."
          className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted uppercase">
          Pre-filled WhatsApp Message
        </label>
        <input
          value={form.whatsappMessage}
          onChange={(e) => setForm({ ...form, whatsappMessage: e.target.value })}
          className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted uppercase">
          About Studio Story (leave blank to show editable placeholder notice)
        </label>
        <textarea
          rows={4}
          value={form.aboutStory}
          onChange={(e) => setForm({ ...form, aboutStory: e.target.value })}
          placeholder="Share your family interior business story in your own words..."
          className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">
            Real Public Stats (JSON — empty [] hides strip)
          </label>
          <textarea
            rows={4}
            value={form.publicStatsJson}
            onChange={(e) => setForm({ ...form, publicStatsJson: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 font-mono text-xs"
          />
          <p className="mt-1 text-[10px] text-muted">
            Example: {`[{"label":"Homes Handed Over","value":"24"}]`}
          </p>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">
            Team Members (JSON)
          </label>
          <textarea
            rows={4}
            value={form.teamMembersJson}
            onChange={(e) => setForm({ ...form, teamMembersJson: e.target.value })}
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 font-mono text-xs"
          />
          <p className="mt-1 text-[10px] text-muted">
            Example: {`[{"name":"Name","role":"Founder","bio":"Short intro"}]`}
          </p>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-muted uppercase">
          Payment Milestone Schedule (JSON, shown in Quotation PDF & About)
        </label>
        <textarea
          rows={4}
          value={form.paymentMilestonesJson}
          onChange={(e) => setForm({ ...form, paymentMilestonesJson: e.target.value })}
          className="w-full rounded-sm border border-line bg-ivory px-3 py-2 font-mono text-xs"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Settings
        </button>
        {msg && <span className="text-xs font-semibold text-sage">{msg}</span>}
      </div>
    </form>
  );
}
