"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  FileUp,
  HelpCircle,
  Loader2,
  MessageCircle,
  Paperclip,
  Ruler,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/config/site";
import { useMoodBoard } from "@/components/providers/MoodBoardContext";
import {
  formatINR,
  formatINRRange,
  unitLabel,
  type EstimateResult,
  type QualityTier,
} from "@/lib/estimator";

export interface RateCatalogItem {
  code: string;
  roomKey: string;
  roomLabel: string;
  name: string;
  nameHi: string;
  unit: string;
  defaultQty: number;
  minQty: number;
  maxQty: number;
  isOptional: boolean;
  savingsTip: string;
}

interface UploadedRef {
  id: string;
  originalName: string;
  sizeBytes: number;
  category: string;
}

const STEPS = [
  "Property",
  "Rooms",
  "Items & Sizes",
  "Tier & Style",
  "Budget & Date",
  "Notes & Files",
  "Your Details",
  "Result",
];

const PROPERTY_TYPES = ["Flat / Apartment", "Independent House", "Villa", "Office", "Shop / Showroom"];
const BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4+ BHK", "Commercial"];
const STYLES = [
  { key: "MODERN", label: "Modern", desc: "Clean lines, handleless fronts, warm stone & contrast." },
  { key: "CONTEMPORARY", label: "Contemporary", desc: "Curved forms, layered lighting, walnut & soft linen." },
  { key: "TRADITIONAL", label: "Traditional", desc: "Carved wood, brass accents, warm Indian warmth." },
  { key: "MINIMAL", label: "Minimal", desc: "Calm neutral walls, uncluttered planes, quiet luxury." },
] as const;

const TIERS: { key: QualityTier; label: string; tag: string; desc: string }[] = [
  {
    key: "BASIC",
    label: "Basic",
    tag: "Smart Essentials",
    desc: "ISI commercial/BWR ply, matte laminates, dependable standard fittings.",
  },
  {
    key: "PREMIUM",
    label: "Premium",
    tag: "Most Popular",
    desc: "BWP marine kitchen, HDHMR shutters, soft-close hardware, designer textures & layered lights.",
  },
  {
    key: "LUXURY",
    label: "Luxury",
    tag: "Bespoke Craft",
    desc: "Natural veneer, PU/acrylic finishes, fluted glass, European fittings & custom bouclé furnishings.",
  },
];

export function CostEstimatorWizard({
  rateCatalog,
  initialShowPublicPrices,
  whatsappNumber,
}: {
  rateCatalog: RateCatalogItem[];
  initialShowPublicPrices: boolean;
  whatsappNumber: string;
}) {
  const searchParams = useSearchParams();
  const { items: moodItems } = useMoodBoard();
  const formStartedAt = useRef(Date.now());

  const prefillRoom = searchParams.get("room") || "";
  const prefillStyle = (searchParams.get("style") || "").toUpperCase();
  const prefillDesignId = searchParams.get("design") || "";
  const prefillDesignTitle = searchParams.get("designTitle") || "";
  const attachMood = searchParams.get("moodboard") === "1";

  // Group rate items by room
  const roomGroups = useMemo(() => {
    const map = new Map<string, { roomKey: string; roomLabel: string; items: RateCatalogItem[] }>();
    for (const r of rateCatalog) {
      const existing = map.get(r.roomKey);
      if (existing) existing.items.push(r);
      else map.set(r.roomKey, { roomKey: r.roomKey, roomLabel: r.roomLabel, items: [r] });
    }
    return Array.from(map.values());
  }, [rateCatalog]);

  const [step, setStep] = useState(0);
  const [measureGuideOpen, setMeasureGuideOpen] = useState(false);

  // Step 1: Property
  const [propertyType, setPropertyType] = useState("Flat / Apartment");
  const [city, setCity] = useState("");
  const [carpetArea, setCarpetArea] = useState("1200");
  const [bhk, setBhk] = useState("3 BHK");

  // Step 2: Rooms
  const [selectedRooms, setSelectedRooms] = useState<string[]>(() => {
    const defaults = ["living", "kitchen", "bedroom"];
    if (prefillRoom && !defaults.includes(prefillRoom)) return [...defaults, prefillRoom];
    return defaults;
  });

  // Step 3: Per-item selections (enabled + qty)
  const [itemState, setItemState] = useState<Record<string, { enabled: boolean; quantity: number }>>(() => {
    const init: Record<string, { enabled: boolean; quantity: number }> = {};
    for (const r of rateCatalog) {
      init[r.code] = { enabled: !r.isOptional || r.roomKey === "living", quantity: r.defaultQty };
    }
    return init;
  });

  // Step 4: Tier & style
  const [tier, setTier] = useState<QualityTier>("PREMIUM");
  const [style, setStyle] = useState<"MODERN" | "CONTEMPORARY" | "TRADITIONAL" | "MINIMAL">(
    ["MODERN", "CONTEMPORARY", "TRADITIONAL", "MINIMAL"].includes(prefillStyle)
      ? (prefillStyle as "MODERN" | "CONTEMPORARY" | "TRADITIONAL" | "MINIMAL")
      : "CONTEMPORARY"
  );

  // Step 5: Budget & Start Date
  const [budgetInput, setBudgetInput] = useState("800000");
  const [expectedStartDate, setExpectedStartDate] = useState("");

  // Step 6: Notes & Private Uploads
  const [requirements, setRequirements] = useState(() =>
    prefillDesignTitle ? `Interested in design reference: ${prefillDesignTitle}\n` : ""
  );
  const [includeMoodBoard, setIncludeMoodBoard] = useState(attachMood && moodItems.length > 0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedRef[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Step 7: Contact & Consent
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  // Result state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [requestId, setRequestId] = useState<string | null>(null);
  const [showPublicPrices, setShowPublicPrices] = useState(initialShowPublicPrices);
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [timelineLabel, setTimelineLabel] = useState<string | null>(null);
  const [recalculating, setRecalculating] = useState(false);

  const toggleRoom = (roomKey: string) => {
    setSelectedRooms((prev) =>
      prev.includes(roomKey) ? prev.filter((k) => k !== roomKey) : [...prev, roomKey]
    );
  };

  const activeItemsPayload = (
    overrideState = itemState,
    overrideRooms = selectedRooms
  ) =>
    rateCatalog
      .filter((r) => overrideRooms.includes(r.roomKey))
      .map((r) => ({
        rateCode: r.code,
        quantity: Number(overrideState[r.code]?.quantity ?? r.defaultQty),
        enabled: Boolean(overrideState[r.code]?.enabled),
      }))
      .filter((i) => i.enabled && i.quantity > 0);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, category: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    if (file.size > SITE_CONFIG.maxUploadBytes) {
      setUploadError("Please upload files smaller than 10 MB.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Upload failed.");
        return;
      }
      setUploadedFiles((prev) => [...prev, data.file]);
    } catch {
      setUploadError("Network error while uploading file.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmitFinal = async () => {
    setSubmitError("");
    if (!name.trim() || phone.replace(/\D/g, "").length < 10) {
      setSubmitError("Please enter your full name and a valid 10-digit phone number.");
      return;
    }
    if (!consent) {
      setSubmitError("Please accept the privacy consent checkbox to continue.");
      return;
    }

    const items = activeItemsPayload();
    if (items.length === 0) {
      setSubmitError("Please select at least one room item in Step 3.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: prefillDesignId ? "DESIGN" : "ESTIMATOR",
          name,
          phone,
          email,
          city,
          propertyType,
          carpetArea: carpetArea ? Number(carpetArea) : null,
          bhk,
          tier,
          style,
          budget: budgetInput ? Number(budgetInput) : null,
          expectedStartDate,
          requirements,
          rooms: roomGroups
            .filter((g) => selectedRooms.includes(g.roomKey))
            .map((g) => ({ roomKey: g.roomKey, roomLabel: g.roomLabel })),
          items,
          attachedDesignIds: prefillDesignId ? [prefillDesignId] : [],
          moodBoardItems: includeMoodBoard
            ? moodItems.map((m) => ({
                id: m.id,
                title: m.title,
                room: m.room,
                imageUrl: m.imageUrl,
              }))
            : [],
          uploadedFileIds: uploadedFiles.map((f) => f.id),
          consentAccepted: consent,
          website,
          formStartedAt: formStartedAt.current,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Could not submit your estimate request.");
        return;
      }

      setRequestId(data.requestId);
      setShowPublicPrices(Boolean(data.showPublicPrices));
      setEstimate(data.estimate || null);
      setTimelineLabel(data.timelineLabel || null);
      setStep(7);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Live recalculation when customer applies a savings suggestion or switches tier on Result screen
  const recalculateLive = async (nextTier: QualityTier, nextItemState = itemState) => {
    setRecalculating(true);
    try {
      const res = await fetch("/api/estimator/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: nextTier,
          budget: budgetInput ? Number(budgetInput) : null,
          items: activeItemsPayload(nextItemState),
        }),
      });
      const data = await res.json();
      if (res.ok && data.showPublicPrices && data.estimate) {
        setTier(nextTier);
        setItemState(nextItemState);
        setEstimate(data.estimate);
      }
    } finally {
      setRecalculating(false);
    }
  };

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="space-y-8">
      {/* Progress Bar */}
      <div className="luxury-card rounded-sm p-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold tracking-[0.16em] text-brass-dark uppercase">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </span>
          <span className="text-muted">{Math.round(progressPct)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory-deep">
          <div
            className="h-full bg-brass transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="mt-4 hidden grid-cols-8 gap-2 sm:grid">
          {STEPS.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              disabled={step === 7 || idx > step}
              onClick={() => idx < step && setStep(idx)}
              className={`truncate text-left text-[10px] font-semibold tracking-wider uppercase transition ${
                idx === step
                  ? "text-charcoal"
                  : idx < step
                    ? "text-brass-dark hover:underline"
                    : "text-muted/60"
              }`}
            >
              {idx + 1}. {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Attached reference notice */}
      {(prefillDesignTitle || (includeMoodBoard && moodItems.length > 0)) && step < 7 && (
        <div className="flex flex-wrap items-center gap-3 rounded-sm border border-brass/40 bg-cream px-5 py-3 text-xs text-walnut">
          <Paperclip className="h-4 w-4 text-brass-dark" />
          {prefillDesignTitle && (
            <span>
              Attached Design: <strong>{prefillDesignTitle}</strong>
            </span>
          )}
          {includeMoodBoard && moodItems.length > 0 && (
            <span>
              • Attached Mood Board: <strong>{moodItems.length} saved design(s)</strong>
            </span>
          )}
        </div>
      )}

      {/* Wizard Card */}
      <div className="luxury-card rounded-sm p-6 sm:p-10">
        {/* STEP 1: Property */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-medium text-charcoal">
                Tell us about your property
              </h2>
              <p className="mt-1 text-sm text-muted">
                All answers are saved automatically as you move back and forth.
              </p>
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                Property Type
              </label>
              <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {PROPERTY_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setPropertyType(type)}
                    className={`rounded-sm border px-3 py-3 text-xs font-semibold transition ${
                      propertyType === type
                        ? "border-charcoal bg-charcoal text-ivory"
                        : "border-line bg-ivory text-charcoal hover:border-brass"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                  City
                </label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter your city"
                  className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                  Carpet Area (sq ft)
                </label>
                <input
                  type="number"
                  min={100}
                  max={50000}
                  value={carpetArea}
                  onChange={(e) => setCarpetArea(e.target.value)}
                  placeholder="e.g. 1200"
                  className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                  Configuration (BHK)
                </label>
                <select
                  value={bhk}
                  onChange={(e) => setBhk(e.target.value)}
                  className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
                >
                  {BHK_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Rooms */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-medium text-charcoal">
                Which rooms or areas should we include?
              </h2>
              <p className="mt-1 text-sm text-muted">
                Select one, several, or a complete home turnkey package.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {roomGroups.map((group) => {
                const active = selectedRooms.includes(group.roomKey);
                return (
                  <button
                    key={group.roomKey}
                    type="button"
                    onClick={() => toggleRoom(group.roomKey)}
                    className={`flex items-center justify-between rounded-sm border px-4 py-4 text-left transition ${
                      active
                        ? "border-brass bg-charcoal text-ivory"
                        : "border-line bg-ivory text-charcoal hover:border-brass"
                    }`}
                  >
                    <div>
                      <div className="font-serif text-lg font-medium">{group.roomLabel}</div>
                      <div className={`text-[11px] ${active ? "text-ivory/70" : "text-muted"}`}>
                        {group.items.length} configurable item(s)
                      </div>
                    </div>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                        active ? "border-brass bg-brass text-charcoal" : "border-line"
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
            {selectedRooms.length === 0 && (
              <p className="text-xs text-red-700">Please pick at least one room to proceed.</p>
            )}
          </div>
        )}

        {/* STEP 3: Items & Sizes */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-medium text-charcoal">
                  Choose items & approximate sizes
                </h2>
                <p className="mt-1 text-sm text-muted">
                  We have filled in sensible defaults — adjust numbers anytime or keep them as rough guides.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMeasureGuideOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-sm border border-brass bg-ivory px-3.5 py-2 text-xs font-semibold text-charcoal hover:bg-brass/15"
              >
                <HelpCircle className="h-4 w-4 text-brass-dark" />
                Help me measure
              </button>
            </div>

            <div className="space-y-6">
              {roomGroups
                .filter((g) => selectedRooms.includes(g.roomKey))
                .map((group) => (
                  <div key={group.roomKey} className="rounded-sm border border-line bg-ivory p-5">
                    <h3 className="mb-4 border-b border-line pb-2 font-serif text-2xl font-medium text-charcoal">
                      {group.roomLabel}
                    </h3>
                    <div className="space-y-3">
                      {group.items.map((item) => {
                        const state = itemState[item.code] || { enabled: false, quantity: item.defaultQty };
                        return (
                          <div
                            key={item.code}
                            className={`flex flex-col justify-between gap-3 rounded-sm border p-3.5 sm:flex-row sm:items-center ${
                              state.enabled ? "border-brass/50 bg-cream" : "border-line/70 bg-ivory opacity-75"
                            }`}
                          >
                            <label className="flex cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                checked={state.enabled}
                                onChange={(e) =>
                                  setItemState((prev) => ({
                                    ...prev,
                                    [item.code]: { ...state, enabled: e.target.checked },
                                  }))
                                }
                                className="mt-1 h-4 w-4 accent-brass"
                              />
                              <div>
                                <div className="text-sm font-medium text-charcoal">
                                  {item.name}
                                  {item.isOptional && (
                                    <span className="ml-2 rounded-sm bg-ivory-deep px-1.5 py-0.5 text-[10px] text-muted uppercase">
                                      Optional
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-muted">
                                  Measured in {unitLabel(item.unit)} (default: {item.defaultQty})
                                </div>
                              </div>
                            </label>

                            <div className="flex items-center gap-2 pl-7 sm:pl-0">
                              <input
                                type="number"
                                min={item.minQty}
                                max={item.maxQty}
                                disabled={!state.enabled}
                                value={state.quantity}
                                onChange={(e) =>
                                  setItemState((prev) => ({
                                    ...prev,
                                    [item.code]: {
                                      ...state,
                                      quantity: Math.max(0, Number(e.target.value)),
                                    },
                                  }))
                                }
                                className="w-24 rounded-sm border border-line bg-ivory px-2.5 py-1.5 text-sm font-medium disabled:opacity-50"
                              />
                              <span className="w-16 text-xs text-muted">{unitLabel(item.unit)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* STEP 4: Quality Tier & Style */}
        {step === 3 && (
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-3xl font-medium text-charcoal">
                Select finish quality & design style
              </h2>
              <p className="mt-1 text-sm text-muted">
                You will be able to compare all three tiers once your estimate is prepared.
              </p>
            </div>

            <div>
              <div className="mb-3 text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
                Quality Tier
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {TIERS.map((t) => {
                  const active = tier === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setTier(t.key)}
                      className={`rounded-sm border p-6 text-left transition ${
                        active
                          ? "border-brass bg-charcoal text-ivory shadow-lg"
                          : "border-line bg-ivory text-charcoal hover:border-brass"
                      }`}
                    >
                      <div className={`text-[10px] font-semibold tracking-[0.2em] uppercase ${active ? "text-brass-light" : "text-brass-dark"}`}>
                        {t.tag}
                      </div>
                      <div className="mt-1 font-serif text-3xl font-medium">{t.label}</div>
                      <p className={`mt-2 text-xs leading-relaxed ${active ? "text-ivory/80" : "text-muted"}`}>
                        {t.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-3 text-xs font-semibold tracking-[0.18em] text-brass-dark uppercase">
                Preferred Style
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {STYLES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setStyle(s.key)}
                    className={`rounded-sm border p-4 text-left transition ${
                      style === s.key
                        ? "border-charcoal bg-ivory-deep"
                        : "border-line bg-ivory hover:border-brass"
                    }`}
                  >
                    <div className="font-serif text-xl font-medium text-charcoal">{s.label}</div>
                    <p className="mt-1 text-xs text-muted">{s.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: Budget & Start Date */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-medium text-charcoal">
                Your target budget & timeline
              </h2>
              <p className="mt-1 text-sm text-muted">
                This helps us flag if your selection exceeds budget and suggest practical savings options.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                  Approximate Budget (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step={25000}
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  placeholder="e.g. 800000"
                  className="w-full rounded-sm border border-line bg-ivory px-3.5 py-3 text-base font-medium focus:border-brass focus:outline-none"
                />
                {Number(budgetInput) > 0 && (
                  <div className="mt-1.5 text-xs text-brass-dark">
                    Formatted: <strong>{formatINR(Number(budgetInput))}</strong>
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                  Expected Start Date
                </label>
                <input
                  type="date"
                  value={expectedStartDate}
                  onChange={(e) => setExpectedStartDate(e.target.value)}
                  className="w-full rounded-sm border border-line bg-ivory px-3.5 py-3 text-sm focus:border-brass focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: Notes & Private File Uploads */}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-medium text-charcoal">
                Special requirements & private uploads
              </h2>
              <p className="mt-1 text-sm text-muted">
                Floor plans, room photos, and reference images are kept strictly private and are only viewable by our admin team.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                Special Notes (optional)
              </label>
              <textarea
                rows={4}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Tell us about Vastu preferences, storage priorities, pets/kids, appliances, or favourite colours..."
                className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
              />
            </div>

            {moodItems.length > 0 && (
              <label className="flex items-center gap-2.5 rounded-sm border border-brass/40 bg-ivory px-4 py-3 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={includeMoodBoard}
                  onChange={(e) => setIncludeMoodBoard(e.target.checked)}
                  className="h-4 w-4 accent-brass"
                />
                <span>
                  Attach my saved Mood Board (<strong>{moodItems.length} designs</strong>) to this enquiry
                </span>
              </label>
            )}

            <div className="rounded-sm border border-dashed border-brass/60 bg-ivory p-6">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="text-sm font-semibold text-charcoal">
                    Upload Floor Plan, Room Photos or References
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    JPG, PNG, WebP, or PDF • Max 10 MB per file • Stored privately
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-charcoal px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-ivory uppercase hover:bg-walnut">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
                  {uploading ? "Uploading..." : "Choose File"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => handleUpload(e, "FLOOR_PLAN")}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
              </div>

              {uploadError && (
                <p className="mt-3 text-xs text-red-700">{uploadError}</p>
              )}

              {uploadedFiles.length > 0 && (
                <ul className="mt-4 divide-y divide-line border-t border-line">
                  {uploadedFiles.map((f) => (
                    <li key={f.id} className="flex items-center justify-between py-2.5 text-xs">
                      <span className="truncate font-medium text-charcoal">
                        {f.originalName} ({Math.round(f.sizeBytes / 1024)} KB)
                      </span>
                      <button
                        type="button"
                        onClick={() => setUploadedFiles((prev) => prev.filter((x) => x.id !== f.id))}
                        className="ml-3 text-red-700 hover:underline"
                        aria-label={`Remove ${f.originalName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* STEP 7: Contact & Consent */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-medium text-charcoal">
                Where should we save your estimate?
              </h2>
              <p className="mt-1 text-sm text-muted">
                You will get a unique Request ID, PDF summary download, and next-step options immediately.
              </p>
            </div>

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

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-charcoal uppercase">
                Email (optional — for confirmation & copy)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-sm border border-line bg-ivory px-3.5 py-2.5 text-sm focus:border-brass focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
              <input
                type="checkbox"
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

            {submitError && (
              <div className="flex items-start gap-2 rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
          </div>
        )}

        {/* STEP 8: RESULT */}
        {step === 7 && requestId && (
          <div className="space-y-8">
            <div className="rounded-sm border border-sage bg-sage-light/60 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-9 w-9 text-walnut" />
                  <div>
                    <div className="text-[11px] font-semibold tracking-[0.2em] text-walnut uppercase">
                      Request Saved
                    </div>
                    <h2 className="font-serif text-3xl font-medium text-charcoal">
                      Reference ID: {requestId}
                    </h2>
                  </div>
                </div>
                {timelineLabel && (
                  <div className="rounded-sm border border-line bg-cream px-4 py-2 text-xs">
                    Estimated Timeline: <strong>{timelineLabel}</strong>
                  </div>
                )}
              </div>

              {!showPublicPrices && (
                <p className="mt-4 text-sm leading-relaxed text-charcoal/85">
                  Thank you, <strong>{name}</strong>. Your room selections and requirements have
                  been saved securely. Because our public rate card is currently under owner review,
                  <strong> our team will send your personalised estimate directly.</strong>
                </p>
              )}
            </div>

            {/* Public prices ON: full server-calculated breakdown */}
            {showPublicPrices && estimate && (
              <div className="space-y-8">
                {/* Headline range */}
                <div className="rounded-sm bg-charcoal p-7 text-ivory sm:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-[11px] font-semibold tracking-[0.22em] text-brass-light uppercase">
                        Approximate Estimate Range ({estimate.tier} Tier, ±{estimate.rangePct}%)
                      </div>
                      <div className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
                        {formatINRRange(estimate.rangeLow, estimate.rangeHigh)}
                      </div>
                      <div className="mt-2 text-xs text-ivory/70">
                        Midpoint: {formatINR(estimate.total)} • Timeline: {estimate.timelineLabel}
                      </div>
                    </div>
                    {recalculating && (
                      <Loader2 className="h-6 w-6 animate-spin text-brass-light" />
                    )}
                  </div>
                </div>

                {/* Budget Comparison & Live Savings Suggestions */}
                {estimate.budgetComparison && (
                  <div
                    className={`rounded-sm border p-6 ${
                      estimate.budgetComparison.status === "WITHIN_BUDGET"
                        ? "border-sage bg-sage-light/50"
                        : "border-brass bg-amber-50/70"
                    }`}
                  >
                    <h3 className="font-serif text-2xl font-medium text-charcoal">
                      {estimate.budgetComparison.status === "WITHIN_BUDGET"
                        ? `Within your budget of ${formatINR(estimate.budgetComparison.budget)}`
                        : `Over your budget by ${formatINR(estimate.budgetComparison.overBy)}`}
                    </h3>
                    <p className="mt-1 text-sm text-charcoal/80">
                      {estimate.budgetComparison.status === "WITHIN_BUDGET"
                        ? `Estimated cushion of ${formatINR(estimate.budgetComparison.difference)} for decor or contingency.`
                        : "Click any suggestion below to recalculate your estimate live."}
                    </p>

                    {estimate.budgetComparison.suggestions.length > 0 && (
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {estimate.budgetComparison.suggestions.map((sug) => (
                          <div
                            key={sug.id}
                            className="flex flex-col justify-between rounded-sm border border-line bg-cream p-4"
                          >
                            <div>
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-brass-dark">
                                <Sparkles className="h-3.5 w-3.5" />
                                Save approx. {formatINR(sug.estimatedSaving)}
                              </div>
                              <div className="mt-1 text-sm font-semibold text-charcoal">
                                {sug.title}
                              </div>
                              <p className="mt-1 text-xs text-muted">{sug.description}</p>
                            </div>
                            <button
                              type="button"
                              disabled={recalculating}
                              onClick={() => {
                                if (sug.type === "DOWNGRADE_TIER" && sug.targetTier) {
                                  recalculateLive(sug.targetTier);
                                } else if (sug.type === "REMOVE_OPTIONAL" && sug.targetRateCode) {
                                  const nextState = {
                                    ...itemState,
                                    [sug.targetRateCode]: {
                                      ...(itemState[sug.targetRateCode] || { quantity: 1, enabled: false }),
                                      enabled: false,
                                    },
                                  };
                                  recalculateLive(tier, nextState);
                                }
                              }}
                              className="mt-3 rounded-sm bg-charcoal px-3 py-2 text-[11px] font-semibold tracking-[0.12em] text-ivory uppercase hover:bg-walnut"
                            >
                              Apply & Recalculate
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 3-Tier Side-by-Side Comparison */}
                <div>
                  <h3 className="mb-4 font-serif text-2xl font-medium text-charcoal">
                    3-Tier Comparison
                  </h3>
                  <div className="grid gap-4 md:grid-cols-3">
                    {estimate.tierComparison.map((tc) => {
                      const active = tc.tier === estimate.tier;
                      return (
                        <button
                          key={tc.tier}
                          type="button"
                          onClick={() => recalculateLive(tc.tier)}
                          className={`rounded-sm border p-5 text-left transition ${
                            active
                              ? "border-brass bg-charcoal text-ivory"
                              : "border-line bg-ivory text-charcoal hover:border-brass"
                          }`}
                        >
                          <div className={`text-[10px] font-semibold tracking-[0.2em] uppercase ${active ? "text-brass-light" : "text-brass-dark"}`}>
                            {tc.tier} {active ? "• Selected" : ""}
                          </div>
                          <div className="mt-2 font-serif text-2xl font-medium">
                            {formatINR(tc.total)}
                          </div>
                          <div className={`mt-1 text-xs ${active ? "text-ivory/75" : "text-muted"}`}>
                            Range: {formatINRRange(tc.rangeLow, tc.rangeHigh)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Room-wise & Item-wise breakdown */}
                <div className="space-y-4">
                  <h3 className="font-serif text-2xl font-medium text-charcoal">
                    Room-wise Breakdown
                  </h3>
                  {estimate.rooms.map((room) => (
                    <div key={room.roomKey} className="overflow-x-auto rounded-sm border border-line bg-ivory">
                      <div className="flex items-center justify-between border-b border-line bg-ivory-deep px-4 py-3">
                        <span className="font-serif text-xl font-medium text-charcoal">
                          {room.roomLabel}
                        </span>
                        <span className="text-sm font-semibold text-charcoal">
                          {formatINR(room.roomSubtotal)}
                        </span>
                      </div>
                      <table className="w-full min-w-[520px] text-left text-xs">
                        <tbody className="divide-y divide-line/70">
                          {room.items.map((item) => (
                            <tr key={item.rateCode}>
                              <td className="px-4 py-2.5 font-medium text-charcoal">{item.name}</td>
                              <td className="px-4 py-2.5 text-muted">
                                {item.quantity} {unitLabel(item.unit)} × {formatINR(item.unitRate)}
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold text-charcoal">
                                {formatINR(item.lineTotal)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}

                  {/* Fees & GST summary */}
                  <div className="ml-auto max-w-md space-y-2 rounded-sm border border-line bg-cream p-5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">Work Subtotal</span>
                      <span>{formatINR(estimate.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Design Fee ({estimate.designFeePct}%)</span>
                      <span>{formatINR(estimate.designFee)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Labour & Supervision ({estimate.labourPct}%)</span>
                      <span>{formatINR(estimate.labourFee)}</span>
                    </div>
                    {estimate.gstEnabled && (
                      <div className="flex justify-between">
                        <span className="text-muted">GST ({estimate.gstPct}%)</span>
                        <span>{formatINR(estimate.gstAmount)}</span>
                      </div>
                    )}
                    <div className="brass-rule-left my-2" />
                    <div className="flex justify-between text-base font-semibold text-charcoal">
                      <span>Estimated Total</span>
                      <span>{formatINR(estimate.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Required Disclaimer */}
            <div className="rounded-sm border border-brass/50 bg-ivory-deep p-4 text-xs font-medium text-walnut">
              {SITE_CONFIG.disclaimer}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              <a
                href={`/api/pdf/${encodeURIComponent(requestId)}?phone=${encodeURIComponent(phone)}`}
                className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
              <a
                href={buildWhatsAppUrl(
                  `Hello KD Interior, my estimate Request ID is ${requestId} (${propertyType}, ${bhk}, ${tier} tier).${
                    showPublicPrices && estimate ? ` Approx total: ${formatINRRange(estimate.rangeLow, estimate.rangeHigh)}.` : ""
                  } Please help me with the next steps.`,
                  whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-[#25D366] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:brightness-95"
              >
                <MessageCircle className="h-4 w-4" />
                Share on WhatsApp
              </a>
              <Link
                href="/site-visit"
                className="inline-flex items-center gap-2 rounded-sm border border-brass bg-brass/15 px-6 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase hover:bg-brass"
              >
                <Calendar className="h-4 w-4" />
                Book a Site Visit
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-sm border border-line bg-ivory px-6 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase hover:border-brass"
              >
                Track My Request
              </Link>
            </div>
          </div>
        )}

        {/* Wizard Navigation Footer (steps 0..6) */}
        {step < 7 && (
          <div className="mt-10 flex items-center justify-between border-t border-line pt-6">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => {
                setStep((s) => Math.max(0, s - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 rounded-sm border border-line bg-ivory px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            {step < 6 ? (
              <button
                type="button"
                disabled={step === 1 && selectedRooms.length === 0}
                onClick={() => {
                  setStep((s) => s + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase transition hover:bg-walnut disabled:opacity-40"
              >
                Next Step
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitFinal}
                className="inline-flex items-center gap-2 rounded-sm bg-brass px-7 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase shadow-md transition hover:bg-brass-light disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Calculating..." : "Get My Estimate"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Help Me Measure Guide Modal */}
      {measureGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-sm border border-brass bg-cream p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Ruler className="h-5 w-5 text-brass-dark" />
                <h3 className="font-serif text-2xl font-medium text-charcoal">Help Me Measure</h3>
              </div>
              <button
                type="button"
                onClick={() => setMeasureGuideOpen(false)}
                className="text-muted hover:text-charcoal"
                aria-label="Close guide"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 space-y-3 text-xs leading-relaxed text-charcoal/85 sm:text-sm">
              <p><strong>Square Feet (sq ft):</strong> Multiply Length × Height for walls, wardrobes, and cabinets (e.g., 10 ft wide × 7 ft tall wardrobe = 70 sq ft).</p>
              <p><strong>Running Feet (rft):</strong> Measure length along the edge (e.g., kitchen granite countertop length = 14 rft).</p>
              <p><strong>Piece:</strong> Count standalone items like a bed unit, dining table, sofa set, or vanity mirror.</p>
              <p className="rounded-sm bg-ivory-deep p-3 text-xs text-walnut">
                Don&rsquo;t have a tape measure handy? Simply keep our default numbers — we always take exact laser/tape measurements during the site visit.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMeasureGuideOpen(false)}
              className="mt-6 w-full rounded-sm bg-charcoal py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
