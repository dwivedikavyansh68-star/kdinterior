import { describe, it, expect } from "vitest";
import {
  calculateEstimate,
  formatINR,
  formatINRRange,
  type PricingSettings,
  type RateItemInput,
} from "../src/lib/estimator";

const SAMPLE_RATES: RateItemInput[] = [
  {
    code: "KIT_BASE",
    roomKey: "kitchen",
    roomLabel: "Modular Kitchen",
    name: "Base Cabinets",
    unit: "sqft",
    basicRate: 1500,
    premiumRate: 2000,
    luxuryRate: 3000,
    isOptional: false,
  },
  {
    code: "KIT_COUNTER",
    roomKey: "kitchen",
    roomLabel: "Modular Kitchen",
    name: "Countertop",
    unit: "rft",
    basicRate: 1000,
    premiumRate: 2000,
    luxuryRate: 3500,
    isOptional: false,
  },
  {
    code: "LIV_PANEL",
    roomKey: "living",
    roomLabel: "Living Room",
    name: "Decorative Wall Panelling",
    unit: "sqft",
    basicRate: 300,
    premiumRate: 500,
    luxuryRate: 900,
    isOptional: true,
    savingsTip: "Use textured paint instead.",
  },
  {
    code: "LIV_SOFA",
    roomKey: "living",
    roomLabel: "Living Room",
    name: "Custom Sofa",
    unit: "piece",
    basicRate: 50000,
    premiumRate: 80000,
    luxuryRate: 140000,
    isOptional: true,
    savingsTip: "Pick linen over bouclé.",
  },
];

const SETTINGS_GST_ON: PricingSettings = {
  designFeePct: 10,
  labourPct: 10,
  gstEnabled: true,
  gstPct: 18,
  rangePct: 10,
};

const SETTINGS_GST_OFF: PricingSettings = {
  ...SETTINGS_GST_ON,
  gstEnabled: false,
};

describe("formatINR", () => {
  it("formats values using the Indian numbering system", () => {
    expect(formatINR(1250000)).toBe("₹12,50,000");
    expect(formatINR(85000)).toBe("₹85,000");
    expect(formatINR(0)).toBe("₹0");
    expect(formatINR(-5000)).toBe("-₹5,000");
  });

  it("formats estimate ranges clearly", () => {
    expect(formatINRRange(1000000, 1250000)).toBe("₹10,00,000 – ₹12,50,000");
  });
});

describe("calculateEstimate", () => {
  it("calculates subtotal, fees, GST, total, and ±range accurately", () => {
    const result = calculateEstimate(
      [
        { rateCode: "KIT_BASE", quantity: 40, enabled: true }, // 40 * 2000 = 80,000
        { rateCode: "KIT_COUNTER", quantity: 10, enabled: true }, // 10 * 2000 = 20,000
      ],
      SAMPLE_RATES,
      "PREMIUM",
      SETTINGS_GST_ON
    );

    expect(result.subtotal).toBe(100000);
    expect(result.designFee).toBe(10000); // 10%
    expect(result.labourFee).toBe(10000); // 10%
    // preGst = 120,000 -> GST 18% = 21,600
    expect(result.gstAmount).toBe(21600);
    expect(result.total).toBe(141600);
    expect(result.rangeLow).toBe(Math.round(141600 * 0.9));
    expect(result.rangeHigh).toBe(Math.round(141600 * 1.1));
    expect(result.rooms).toHaveLength(1);
    expect(result.rooms[0].items).toHaveLength(2);
  });

  it("respects GST disabled toggle", () => {
    const result = calculateEstimate(
      [{ rateCode: "KIT_BASE", quantity: 40, enabled: true }],
      SAMPLE_RATES,
      "PREMIUM",
      SETTINGS_GST_OFF
    );

    expect(result.gstAmount).toBe(0);
    expect(result.total).toBe(80000 + 8000 + 8000);
  });

  it("ignores disabled items and zero quantities", () => {
    const result = calculateEstimate(
      [
        { rateCode: "KIT_BASE", quantity: 10, enabled: true },
        { rateCode: "LIV_SOFA", quantity: 1, enabled: false },
        { rateCode: "LIV_PANEL", quantity: 0, enabled: true },
      ],
      SAMPLE_RATES,
      "BASIC",
      SETTINGS_GST_OFF
    );

    expect(result.subtotal).toBe(15000);
    expect(result.rooms).toHaveLength(1);
  });

  it("builds accurate 3-tier side-by-side comparison", () => {
    const result = calculateEstimate(
      [{ rateCode: "KIT_BASE", quantity: 10, enabled: true }],
      SAMPLE_RATES,
      "PREMIUM",
      SETTINGS_GST_OFF
    );

    const basic = result.tierComparison.find((t) => t.tier === "BASIC")!;
    const premium = result.tierComparison.find((t) => t.tier === "PREMIUM")!;
    const luxury = result.tierComparison.find((t) => t.tier === "LUXURY")!;

    expect(basic.subtotal).toBe(15000);
    expect(premium.subtotal).toBe(20000);
    expect(luxury.subtotal).toBe(30000);
    expect(basic.total).toBeLessThan(premium.total);
    expect(premium.total).toBeLessThan(luxury.total);
  });

  it("flags over-budget estimates and generates savings suggestions", () => {
    const result = calculateEstimate(
      [
        { rateCode: "KIT_BASE", quantity: 40, enabled: true },
        { rateCode: "LIV_PANEL", quantity: 100, enabled: true },
        { rateCode: "LIV_SOFA", quantity: 1, enabled: true },
      ],
      SAMPLE_RATES,
      "LUXURY",
      SETTINGS_GST_ON,
      150000
    );

    expect(result.budgetComparison).not.toBeNull();
    expect(result.budgetComparison?.status).toBe("OVER_BUDGET");
    expect(result.budgetComparison!.overBy).toBeGreaterThan(0);

    const types = result.budgetComparison!.suggestions.map((s) => s.type);
    expect(types).toContain("DOWNGRADE_TIER");
    expect(types).toContain("REMOVE_OPTIONAL");
  });

  it("reports WITHIN_BUDGET when budget covers the total", () => {
    const result = calculateEstimate(
      [{ rateCode: "KIT_BASE", quantity: 10, enabled: true }],
      SAMPLE_RATES,
      "BASIC",
      SETTINGS_GST_OFF,
      100000
    );

    expect(result.budgetComparison?.status).toBe("WITHIN_BUDGET");
    expect(result.budgetComparison?.overBy).toBe(0);
    expect(result.budgetComparison?.suggestions).toHaveLength(0);
  });
});
