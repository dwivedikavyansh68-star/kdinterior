"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Loader2, Save } from "lucide-react";

interface RateRow {
  id: string;
  code: string;
  roomLabel: string;
  name: string;
  unit: string;
  defaultQty: number;
  basicRate: number;
  premiumRate: number;
  luxuryRate: number;
  isOptional: boolean;
  isSample: boolean;
  isActive: boolean;
}

interface PricingConfig {
  showPublicPrices: boolean;
  designFeePct: number;
  labourPct: number;
  gstEnabled: boolean;
  gstPct: number;
  rangePct: number;
}

export function RatesManagerClient({
  initialRates,
  initialConfig,
}: {
  initialRates: RateRow[];
  initialConfig: PricingConfig;
}) {
  const [config, setConfig] = useState(initialConfig);
  const [rates, setRates] = useState(initialRates);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const saveConfig = async (override?: PricingConfig) => {
    const payload = override || config;
    setSavingConfig(true);
    setConfigMsg("");
    try {
      const res = await fetch("/api/admin/rates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "SETTINGS", ...payload }),
      });
      if (res.ok) {
        setConfig(payload);
        setConfigMsg("Pricing rules saved!");
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const saveRateRow = async (row: RateRow) => {
    setSavingId(row.id);
    setSavedId(null);
    try {
      const res = await fetch("/api/admin/rates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(row),
      });
      if (res.ok) setSavedId(row.id);
    } finally {
      setSavingId(null);
    }
  };

  const updateRowField = <K extends keyof RateRow>(id: string, key: K, value: RateRow[K]) => {
    setRates((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  };

  return (
    <div className="space-y-8">
      {/* Master Toggle & Fee Rules */}
      <div className="luxury-card space-y-6 rounded-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              Public Estimate Display Control
            </h2>
            <p className="mt-1 text-xs text-muted">
              Keep this OFF until you review every SAMPLE rate below and replace it with your real prices.
            </p>
          </div>
          <button
            type="button"
            disabled={savingConfig}
            onClick={() => saveConfig({ ...config, showPublicPrices: !config.showPublicPrices })}
            className={`inline-flex items-center gap-2 rounded-sm px-5 py-3 text-xs font-semibold tracking-[0.14em] uppercase transition ${
              config.showPublicPrices
                ? "bg-sage text-charcoal hover:brightness-95"
                : "bg-charcoal text-brass-light hover:bg-walnut"
            }`}
          >
            {config.showPublicPrices ? (
              <>
                <Eye className="h-4 w-4" /> Public Prices: ON
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4" /> Public Prices: OFF
              </>
            )}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted uppercase">Design Fee (%)</label>
            <input
              type="number"
              value={config.designFeePct}
              onChange={(e) => setConfig({ ...config, designFeePct: Number(e.target.value) })}
              className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted uppercase">Labour (%)</label>
            <input
              type="number"
              value={config.labourPct}
              onChange={(e) => setConfig({ ...config, labourPct: Number(e.target.value) })}
              className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted uppercase">GST (%)</label>
            <input
              type="number"
              value={config.gstPct}
              onChange={(e) => setConfig({ ...config, gstPct: Number(e.target.value) })}
              className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted uppercase">Range (±%)</label>
            <input
              type="number"
              value={config.rangePct}
              onChange={(e) => setConfig({ ...config, rangePct: Number(e.target.value) })}
              className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 pt-5 text-sm font-medium text-charcoal">
            <input
              type="checkbox"
              checked={config.gstEnabled}
              onChange={(e) => setConfig({ ...config, gstEnabled: e.target.checked })}
              className="h-4 w-4 accent-brass"
            />
            Include GST
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={savingConfig}
            onClick={() => saveConfig()}
            className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
          >
            {savingConfig ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Fee & GST Rules
          </button>
          {configMsg && <span className="text-xs font-semibold text-sage">{configMsg}</span>}
        </div>
      </div>

      {/* Editable Rate Card Table */}
      <div className="luxury-card overflow-x-auto rounded-sm">
        <table className="w-full min-w-[980px] text-left text-xs">
          <thead className="border-b border-line bg-ivory-deep text-[10px] font-semibold tracking-wider text-muted uppercase">
            <tr>
              <th className="px-3 py-3">Room / Item</th>
              <th className="px-3 py-3">Unit</th>
              <th className="px-3 py-3">Default Qty</th>
              <th className="px-3 py-3">Basic (₹)</th>
              <th className="px-3 py-3">Premium (₹)</th>
              <th className="px-3 py-3">Luxury (₹)</th>
              <th className="px-3 py-3">Sample Tag</th>
              <th className="px-3 py-3">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rates.map((r) => (
              <tr key={r.id} className="hover:bg-ivory">
                <td className="px-3 py-2.5">
                  <div className="text-[10px] font-semibold text-brass-dark uppercase">{r.roomLabel}</div>
                  <input
                    value={r.name}
                    onChange={(e) => updateRowField(r.id, "name", e.target.value)}
                    className="mt-0.5 w-60 rounded-sm border border-line bg-cream px-2 py-1 text-xs font-medium"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <select
                    value={r.unit}
                    onChange={(e) => updateRowField(r.id, "unit", e.target.value)}
                    className="rounded-sm border border-line bg-cream px-2 py-1 text-xs"
                  >
                    <option value="sqft">sq ft</option>
                    <option value="rft">rft</option>
                    <option value="piece">piece</option>
                  </select>
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    value={r.defaultQty}
                    onChange={(e) => updateRowField(r.id, "defaultQty", Number(e.target.value))}
                    className="w-16 rounded-sm border border-line bg-cream px-2 py-1"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    value={r.basicRate}
                    onChange={(e) => updateRowField(r.id, "basicRate", Number(e.target.value))}
                    className="w-24 rounded-sm border border-line bg-cream px-2 py-1"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    value={r.premiumRate}
                    onChange={(e) => updateRowField(r.id, "premiumRate", Number(e.target.value))}
                    className="w-24 rounded-sm border border-line bg-cream px-2 py-1 font-medium"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    value={r.luxuryRate}
                    onChange={(e) => updateRowField(r.id, "luxuryRate", Number(e.target.value))}
                    className="w-24 rounded-sm border border-line bg-cream px-2 py-1"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={r.isSample}
                      onChange={(e) => updateRowField(r.id, "isSample", e.target.checked)}
                      className="accent-brass"
                    />
                    <span className="text-[10px] uppercase">Sample</span>
                  </label>
                </td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    disabled={savingId === r.id}
                    onClick={() => saveRateRow(r)}
                    className="rounded-sm bg-charcoal px-3 py-1.5 text-[11px] font-semibold text-ivory hover:bg-walnut"
                  >
                    {savingId === r.id ? "..." : savedId === r.id ? "Saved" : "Save"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
