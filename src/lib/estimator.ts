export type QualityTier = "BASIC" | "PREMIUM" | "LUXURY";

export interface RateItemInput {
  code: string;
  roomKey: string;
  roomLabel: string;
  name: string;
  unit: string; // "sqft" | "rft" | "piece"
  basicRate: number;
  premiumRate: number;
  luxuryRate: number;
  isOptional?: boolean;
  savingsTip?: string;
}

export interface EstimatorSelection {
  rateCode: string;
  quantity: number;
  enabled: boolean;
}

export interface PricingSettings {
  designFeePct: number;
  labourPct: number;
  gstEnabled: boolean;
  gstPct: number;
  rangePct: number;
}

export interface CalculatedLineItem {
  rateCode: string;
  roomKey: string;
  roomLabel: string;
  name: string;
  unit: string;
  quantity: number;
  unitRate: number;
  lineTotal: number;
  isOptional: boolean;
  savingsTip: string;
}

export interface RoomBreakdown {
  roomKey: string;
  roomLabel: string;
  items: CalculatedLineItem[];
  roomSubtotal: number;
}

export interface TierSummary {
  tier: QualityTier;
  subtotal: number;
  designFee: number;
  labourFee: number;
  gstAmount: number;
  total: number;
  rangeLow: number;
  rangeHigh: number;
}

export interface SavingsSuggestion {
  id: string;
  type: "DOWNGRADE_TIER" | "REMOVE_OPTIONAL" | "REDUCE_QTY";
  title: string;
  description: string;
  estimatedSaving: number;
  targetTier?: QualityTier;
  targetRateCode?: string;
}

export interface BudgetComparison {
  budget: number;
  total: number;
  status: "WITHIN_BUDGET" | "OVER_BUDGET";
  difference: number; // positive = under budget, negative = over budget
  overBy: number; // 0 if within budget
  suggestions: SavingsSuggestion[];
}

export interface EstimateResult {
  tier: QualityTier;
  rooms: RoomBreakdown[];
  subtotal: number;
  designFeePct: number;
  designFee: number;
  labourPct: number;
  labourFee: number;
  gstEnabled: boolean;
  gstPct: number;
  gstAmount: number;
  total: number;
  rangePct: number;
  rangeLow: number;
  rangeHigh: number;
  tierComparison: TierSummary[];
  timelineLabel: string;
  budgetComparison: BudgetComparison | null;
}

/**
 * Formats a number in the Indian numbering system: ₹12,50,000
 */
export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const negative = safe < 0;
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Math.abs(safe));
  return `${negative ? "-" : ""}₹${formatted}`;
}

export function formatINRRange(low: number, high: number): string {
  return `${formatINR(low)} – ${formatINR(high)}`;
}

export function getRateForTier(item: RateItemInput, tier: QualityTier): number {
  switch (tier) {
    case "BASIC":
      return item.basicRate;
    case "LUXURY":
      return item.luxuryRate;
    case "PREMIUM":
    default:
      return item.premiumRate;
  }
}

export function estimateTimelineWeeks(roomCount: number, tier: QualityTier): string {
  const base = Math.max(3, Math.min(20, 2 + roomCount * 1.5));
  const multiplier = tier === "LUXURY" ? 1.25 : tier === "BASIC" ? 0.9 : 1;
  const minWeeks = Math.round(base * multiplier);
  const maxWeeks = minWeeks + Math.max(2, Math.round(roomCount * 0.5));
  return `${minWeeks}–${maxWeeks} weeks`;
}

function computeTotals(subtotal: number, settings: PricingSettings) {
  const safeSub = Math.max(0, subtotal);
  const designFee = Math.round((safeSub * settings.designFeePct) / 100);
  const labourFee = Math.round((safeSub * settings.labourPct) / 100);
  const preGstTotal = safeSub + designFee + labourFee;
  const gstAmount = settings.gstEnabled
    ? Math.round((preGstTotal * settings.gstPct) / 100)
    : 0;
  const total = Math.round(preGstTotal + gstAmount);
  const rangeFactor = Math.max(0, settings.rangePct) / 100;
  const rangeLow = Math.round(total * (1 - rangeFactor));
  const rangeHigh = Math.round(total * (1 + rangeFactor));
  return { subtotal: Math.round(safeSub), designFee, labourFee, gstAmount, total, rangeLow, rangeHigh };
}

/**
 * Pure server-side estimate calculator. Used by API routes, service price ranges, and unit tests.
 */
export function calculateEstimate(
  selections: EstimatorSelection[],
  rateCatalog: RateItemInput[],
  tier: QualityTier,
  settings: PricingSettings,
  budget?: number | null
): EstimateResult {
  const rateMap = new Map<string, RateItemInput>();
  for (const r of rateCatalog) {
    rateMap.set(r.code, r);
  }

  const activeItems = selections.filter((s) => s.enabled && s.quantity > 0 && rateMap.has(s.rateCode));

  // Build selected tier room-wise breakdown
  const roomMap = new Map<string, RoomBreakdown>();
  let subtotal = 0;

  for (const sel of activeItems) {
    const rate = rateMap.get(sel.rateCode)!;
    const unitRate = getRateForTier(rate, tier);
    const qty = Math.max(0, Number(sel.quantity.toFixed(2)));
    const lineTotal = Math.round(qty * unitRate);
    subtotal += lineTotal;

    const line: CalculatedLineItem = {
      rateCode: rate.code,
      roomKey: rate.roomKey,
      roomLabel: rate.roomLabel,
      name: rate.name,
      unit: rate.unit,
      quantity: qty,
      unitRate,
      lineTotal,
      isOptional: Boolean(rate.isOptional),
      savingsTip: rate.savingsTip || "",
    };

    const existing = roomMap.get(rate.roomKey);
    if (existing) {
      existing.items.push(line);
      existing.roomSubtotal += lineTotal;
    } else {
      roomMap.set(rate.roomKey, {
        roomKey: rate.roomKey,
        roomLabel: rate.roomLabel,
        items: [line],
        roomSubtotal: lineTotal,
      });
    }
  }

  const rooms = Array.from(roomMap.values());
  const totals = computeTotals(subtotal, settings);

  // Build 3-tier comparison side by side
  const tiers: QualityTier[] = ["BASIC", "PREMIUM", "LUXURY"];
  const tierComparison: TierSummary[] = tiers.map((t) => {
    let tierSub = 0;
    for (const sel of activeItems) {
      const rate = rateMap.get(sel.rateCode)!;
      tierSub += Math.round(Math.max(0, Number(sel.quantity.toFixed(2))) * getRateForTier(rate, t));
    }
    const ct = computeTotals(tierSub, settings);
    return {
      tier: t,
      subtotal: ct.subtotal,
      designFee: ct.designFee,
      labourFee: ct.labourFee,
      gstAmount: ct.gstAmount,
      total: ct.total,
      rangeLow: ct.rangeLow,
      rangeHigh: ct.rangeHigh,
    };
  });

  // Budget comparison & actionable savings suggestions
  let budgetComparison: BudgetComparison | null = null;
  if (typeof budget === "number" && budget > 0) {
    const difference = Math.round(budget - totals.total);
    const overBy = difference < 0 ? Math.abs(difference) : 0;
    const suggestions: SavingsSuggestion[] = [];

    if (overBy > 0) {
      // Suggest tier downgrade first
      if (tier === "LUXURY") {
        const prem = tierComparison.find((t) => t.tier === "PREMIUM");
        if (prem && prem.total < totals.total) {
          suggestions.push({
            id: "tier-premium",
            type: "DOWNGRADE_TIER",
            title: "Switch to Premium Finish Tier",
            description: "Keep all selected rooms and items while upgrading selectively on laminates and hardware.",
            estimatedSaving: totals.total - prem.total,
            targetTier: "PREMIUM",
          });
        }
      }
      if (tier === "PREMIUM" || tier === "LUXURY") {
        const basic = tierComparison.find((t) => t.tier === "BASIC");
        if (basic && basic.total < totals.total) {
          suggestions.push({
            id: "tier-basic",
            type: "DOWNGRADE_TIER",
            title: "Switch to Basic Essential Tier",
            description: "Uses durable commercial plywood, matte laminates, and essential fittings to bring cost down significantly.",
            estimatedSaving: totals.total - basic.total,
            targetTier: "BASIC",
          });
        }
      }

      // Suggest removing highest-value optional items (up to 4)
      const optionalLines = rooms
        .flatMap((r) => r.items)
        .filter((i) => i.isOptional)
        .sort((a, b) => b.lineTotal - a.lineTotal)
        .slice(0, 4);

      for (const opt of optionalLines) {
        const withoutSub = subtotal - opt.lineTotal;
        const withoutTotal = computeTotals(withoutSub, settings).total;
        const saving = Math.max(0, totals.total - withoutTotal);
        if (saving > 0) {
          suggestions.push({
            id: `remove-${opt.rateCode}`,
            type: "REMOVE_OPTIONAL",
            title: `Defer "${opt.name}" (${opt.roomLabel})`,
            description: opt.savingsTip || `Can be added in Phase 2 after moving in to stay closer to your budget.`,
            estimatedSaving: saving,
            targetRateCode: opt.rateCode,
          });
        }
      }
    }

    budgetComparison = {
      budget: Math.round(budget),
      total: totals.total,
      status: overBy > 0 ? "OVER_BUDGET" : "WITHIN_BUDGET",
      difference,
      overBy,
      suggestions,
    };
  }

  return {
    tier,
    rooms,
    subtotal: totals.subtotal,
    designFeePct: settings.designFeePct,
    designFee: totals.designFee,
    labourPct: settings.labourPct,
    labourFee: totals.labourFee,
    gstEnabled: settings.gstEnabled,
    gstPct: settings.gstPct,
    gstAmount: totals.gstAmount,
    total: totals.total,
    rangePct: settings.rangePct,
    rangeLow: totals.rangeLow,
    rangeHigh: totals.rangeHigh,
    tierComparison,
    timelineLabel: estimateTimelineWeeks(rooms.length || 1, tier),
    budgetComparison,
  };
}

export function unitLabel(unit: string): string {
  switch (unit) {
    case "sqft":
      return "sq ft";
    case "rft":
      return "running ft";
    case "piece":
      return "piece";
    default:
      return unit;
  }
}
