"use client";

import React, { useState } from "react";
import { Loader2, Search, ShieldCheck } from "lucide-react";

const STATUS_ORDER = [
  { key: "NEW", label: "Received" },
  { key: "CONTACTED", label: "Contacted" },
  { key: "SITE_VISIT", label: "Site Visit" },
  { key: "QUOTED", label: "Quoted" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "COMPLETED", label: "Completed" },
];

interface TrackResult {
  requestId: string;
  status: string;
  statusLabel: string;
  updatedAt: string;
  source: string;
}

export function TrackRequestForm() {
  const [requestId, setRequestId] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not find a matching request.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = result
    ? STATUS_ORDER.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
              Request ID *
            </label>
            <input
              required
              value={requestId}
              onChange={(e) => setRequestId(e.target.value.toUpperCase())}
              placeholder="e.g. KD-2026-48219"
              className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm uppercase focus:border-brass focus:outline-none"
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
              placeholder="Registered 10-digit number"
              className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
            />
          </div>
        </div>

        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 text-sage" />
          Protected and rate-limited. Displays only request status — never personal details, files, or pricing.
        </p>

        {error && (
          <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-7 py-3 text-xs font-semibold tracking-[0.16em] text-ivory uppercase transition hover:bg-walnut disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {loading ? "Checking..." : "Check Status"}
        </button>
      </form>

      {result && (
        <div className="rounded-sm border border-brass/50 bg-ivory p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.2em] text-muted uppercase">
                Request ID
              </div>
              <div className="mt-0.5 font-serif text-2xl font-semibold text-charcoal">
                {result.requestId}
              </div>
            </div>
            <span className="rounded-sm bg-charcoal px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-brass-light uppercase">
              {result.statusLabel}
            </span>
          </div>

          {result.status !== "LOST" && (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-7">
              {STATUS_ORDER.map((step, idx) => {
                const done = currentIdx >= idx;
                return (
                  <div key={step.key} className="text-center">
                    <div
                      className={`mx-auto h-2 w-full rounded-full ${
                        done ? "bg-brass" : "bg-line"
                      }`}
                    />
                    <div
                      className={`mt-2 text-[10px] font-semibold tracking-wide uppercase ${
                        done ? "text-charcoal" : "text-muted"
                      }`}
                    >
                      {step.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="mt-6 text-xs text-muted">
            Last updated:{" "}
            <strong>
              {new Date(result.updatedAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </strong>
          </p>
        </div>
      )}
    </div>
  );
}
