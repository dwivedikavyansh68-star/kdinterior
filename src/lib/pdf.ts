import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { SITE_CONFIG } from "@/config/site";
import { formatINR } from "./estimator";
import type { PaymentMilestone } from "./settings";

// pdf-lib StandardFonts (WinAnsi) don't include the ₹ glyph (U+20B9),
// so inside PDFs we safely format Indian numbers as "Rs. 12,50,000".
function formatRs(amount: number): string {
  return formatINR(amount).replace("₹", "Rs. ");
}

function safeAscii(str: string): string {
  return (str || "")
    .replace(/₹/g, "Rs. ")
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E]/g, "");
}

export interface PdfLineItem {
  roomLabel: string;
  name: string;
  unit: string;
  quantity: number;
  unitRate?: number;
  lineTotal?: number;
}

export interface EstimatePdfInput {
  requestId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city?: string;
  propertyType?: string;
  bhk?: string;
  tier: string;
  style?: string;
  timelineLabel?: string;
  showPrices: boolean;
  isFinalQuotation?: boolean;
  items: PdfLineItem[];
  subtotal?: number;
  designFeePct?: number;
  designFee?: number;
  labourPct?: number;
  labourFee?: number;
  gstEnabled?: boolean;
  gstPct?: number;
  gstAmount?: number;
  total?: number;
  rangeLow?: number;
  rangeHigh?: number;
  milestones?: PaymentMilestone[];
  brandName?: string;
  phone?: string;
  email?: string;
}

export async function generateEstimatePdf(input: EstimatePdfInput): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const charcoal = rgb(0.11, 0.10, 0.09);
  const brass = rgb(0.72, 0.58, 0.35);
  const ivory = rgb(0.97, 0.95, 0.93);
  const muted = rgb(0.42, 0.38, 0.34);
  const lineCol = rgb(0.85, 0.81, 0.75);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 42;

  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight;

  const ensureSpace = (needed: number) => {
    if (y - needed < 56) {
      page = doc.addPage([pageWidth, pageHeight]);
      y = pageHeight - 48;
    }
  };

  // Header Banner
  page.drawRectangle({
    x: 0,
    y: pageHeight - 98,
    width: pageWidth,
    height: 98,
    color: charcoal,
  });
  page.drawRectangle({
    x: 0,
    y: pageHeight - 101,
    width: pageWidth,
    height: 3,
    color: brass,
  });

  page.drawText(safeAscii(input.brandName || SITE_CONFIG.brandName), {
    x: margin,
    y: pageHeight - 48,
    size: 24,
    font: serifBold,
    color: ivory,
  });
  page.drawText(
    safeAscii(
      input.isFinalQuotation
        ? "FINAL QUOTATION PROPOSAL"
        : input.showPrices
          ? "APPROXIMATE ESTIMATE SUMMARY"
          : "PROJECT REQUIREMENT SUMMARY"
    ),
    {
      x: margin,
      y: pageHeight - 72,
      size: 9,
      font: sansBold,
      color: brass,
    }
  );
  page.drawText(safeAscii(`Ref: ${input.requestId}`), {
    x: pageWidth - margin - 135,
    y: pageHeight - 46,
    size: 10,
    font: sansBold,
    color: ivory,
  });
  page.drawText(safeAscii(`Date: ${new Date().toLocaleDateString("en-IN")}`), {
    x: pageWidth - margin - 135,
    y: pageHeight - 64,
    size: 9,
    font: sans,
    color: rgb(0.82, 0.78, 0.72),
  });

  y = pageHeight - 128;

  // Client Details Box
  page.drawRectangle({
    x: margin,
    y: y - 68,
    width: pageWidth - margin * 2,
    height: 68,
    color: ivory,
    borderColor: lineCol,
    borderWidth: 1,
  });

  page.drawText(safeAscii(`Client: ${input.customerName}`), {
    x: margin + 14,
    y: y - 22,
    size: 10,
    font: sansBold,
    color: charcoal,
  });
  page.drawText(safeAscii(`Phone: ${input.customerPhone}`), {
    x: margin + 14,
    y: y - 38,
    size: 9,
    font: sans,
    color: muted,
  });
  if (input.customerEmail) {
    page.drawText(safeAscii(`Email: ${input.customerEmail}`), {
      x: margin + 14,
      y: y - 53,
      size: 9,
      font: sans,
      color: muted,
    });
  }

  page.drawText(
    safeAscii(`Tier: ${input.tier}${input.style ? `  |  Style: ${input.style}` : ""}`),
    { x: margin + 275, y: y - 22, size: 9, font: sansBold, color: charcoal }
  );
  page.drawText(
    safeAscii(
      `Property: ${[input.propertyType, input.bhk, input.city].filter(Boolean).join(" • ") || "Custom"}`
    ),
    { x: margin + 275, y: y - 38, size: 9, font: sans, color: muted }
  );
  if (input.timelineLabel) {
    page.drawText(safeAscii(`Est. Timeline: ${input.timelineLabel}`), {
      x: margin + 275,
      y: y - 53,
      size: 9,
      font: sans,
      color: muted,
    });
  }

  y -= 92;

  // Table header
  page.drawText("SCOPE BREAKDOWN", {
    x: margin,
    y,
    size: 9,
    font: sansBold,
    color: brass,
  });
  y -= 14;

  page.drawRectangle({
    x: margin,
    y: y - 20,
    width: pageWidth - margin * 2,
    height: 22,
    color: charcoal,
  });
  page.drawText("Room / Item", { x: margin + 8, y: y - 13, size: 8.5, font: sansBold, color: ivory });
  page.drawText("Qty", { x: margin + 290, y: y - 13, size: 8.5, font: sansBold, color: ivory });
  if (input.showPrices) {
    page.drawText("Rate", { x: margin + 355, y: y - 13, size: 8.5, font: sansBold, color: ivory });
    page.drawText("Amount", { x: margin + 432, y: y - 13, size: 8.5, font: sansBold, color: ivory });
  }
  y -= 26;

  // Table rows
  for (const item of input.items) {
    ensureSpace(24);
    const label = safeAscii(`${item.roomLabel} - ${item.name}`).slice(0, 52);
    page.drawText(label, { x: margin + 8, y: y - 8, size: 8.5, font: sans, color: charcoal });
    page.drawText(safeAscii(`${item.quantity} ${item.unit}`), {
      x: margin + 290,
      y: y - 8,
      size: 8.5,
      font: sans,
      color: muted,
    });
    if (input.showPrices && typeof item.unitRate === "number" && typeof item.lineTotal === "number") {
      page.drawText(safeAscii(formatRs(item.unitRate)), {
        x: margin + 355,
        y: y - 8,
        size: 8.5,
        font: sans,
        color: muted,
      });
      page.drawText(safeAscii(formatRs(item.lineTotal)), {
        x: margin + 432,
        y: y - 8,
        size: 8.5,
        font: sansBold,
        color: charcoal,
      });
    }
    page.drawLine({
      start: { x: margin, y: y - 14 },
      end: { x: pageWidth - margin, y: y - 14 },
      thickness: 0.5,
      color: lineCol,
    });
    y -= 20;
  }

  y -= 10;

  // Totals block (only when prices enabled or final quotation)
  if (input.showPrices && typeof input.total === "number") {
    ensureSpace(125);
    const bx = pageWidth - margin - 230;
    const drawRow = (lbl: string, val: string, bold = false) => {
      page.drawText(safeAscii(lbl), { x: bx, y, size: 9, font: bold ? sansBold : sans, color: bold ? charcoal : muted });
      page.drawText(safeAscii(val), { x: bx + 135, y, size: 9, font: bold ? sansBold : sans, color: charcoal });
      y -= 16;
    };
    if (typeof input.subtotal === "number") drawRow("Work Subtotal", formatRs(input.subtotal));
    if (typeof input.designFee === "number")
      drawRow(`Design Fee (${input.designFeePct ?? 0}%)`, formatRs(input.designFee));
    if (typeof input.labourFee === "number")
      drawRow(`Labour & Supervision (${input.labourPct ?? 0}%)`, formatRs(input.labourFee));
    if (input.gstEnabled && typeof input.gstAmount === "number")
      drawRow(`GST (${input.gstPct ?? 18}%)`, formatRs(input.gstAmount));

    page.drawLine({ start: { x: bx, y: y + 6 }, end: { x: pageWidth - margin, y: y + 6 }, thickness: 1, color: brass });
    drawRow(input.isFinalQuotation ? "Quotation Total" : "Estimated Total", formatRs(input.total), true);
    if (!input.isFinalQuotation && typeof input.rangeLow === "number" && typeof input.rangeHigh === "number") {
      page.drawText(
        safeAscii(`Approx Range: ${formatRs(input.rangeLow)} to ${formatRs(input.rangeHigh)}`),
        { x: bx, y, size: 8, font: sansBold, color: brass }
      );
      y -= 16;
    }
  } else {
    ensureSpace(48);
    page.drawRectangle({
      x: margin,
      y: y - 34,
      width: pageWidth - margin * 2,
      height: 36,
      color: ivory,
      borderColor: brass,
      borderWidth: 1,
    });
    page.drawText(
      "Our team is reviewing your exact requirements and will share a personalised estimate shortly.",
      { x: margin + 12, y: y - 20, size: 9, font: sans, color: charcoal }
    );
    y -= 48;
  }

  // Payment Milestones Schedule (shown on final quotation or info summary)
  if (input.milestones && input.milestones.length > 0) {
    ensureSpace(110);
    y -= 12;
    page.drawText("PAYMENT MILESTONE SCHEDULE (INFORMATION ONLY)", {
      x: margin,
      y,
      size: 9,
      font: sansBold,
      color: brass,
    });
    y -= 16;
    for (const m of input.milestones) {
      ensureSpace(18);
      page.drawText(safeAscii(`${m.percentage}%  -  ${m.stage}`), {
        x: margin + 6,
        y,
        size: 8.5,
        font: sansBold,
        color: charcoal,
      });
      page.drawText(safeAscii(m.description).slice(0, 72), {
        x: margin + 215,
        y,
        size: 8,
        font: sans,
        color: muted,
      });
      y -= 15;
    }
  }

  // Disclaimer & Footer
  ensureSpace(64);
  y = Math.max(66, y - 16);
  page.drawLine({
    start: { x: margin, y },
    end: { x: pageWidth - margin, y },
    thickness: 0.75,
    color: brass,
  });
  page.drawText(safeAscii(SITE_CONFIG.disclaimer), {
    x: margin,
    y: y - 15,
    size: 8.5,
    font: serif,
    color: muted,
  });
  page.drawText(
    safeAscii(
      `${input.brandName || SITE_CONFIG.brandName}  |  Phone: ${input.phone || SITE_CONFIG.phone}  |  Email: ${input.email || SITE_CONFIG.email}`
    ),
    {
      x: margin,
      y: y - 30,
      size: 8,
      font: sans,
      color: charcoal,
    }
  );

  const bytes = await doc.save();
  return Buffer.from(bytes);
}
