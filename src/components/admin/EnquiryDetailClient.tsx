"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Save,
  Upload,
} from "lucide-react";
import { ENQUIRY_STATUSES } from "@/lib/validation";
import { formatINR } from "@/lib/estimator";

interface EditableItem {
  roomLabel: string;
  name: string;
  unit: string;
  quantity: number;
  unitRate: number;
  lineTotal: number;
}

interface ProgressStageDTO {
  id: string;
  stageName: string;
  status: string;
  notes: string;
  photos: { id: string; caption: string }[];
}

interface Props {
  enquiryId: string;
  requestId: string;
  initialStatus: string;
  initialNotes: string;
  initialFollowUp: string;
  progressToken: string;
  initialItems: EditableItem[];
  designFeePct: number;
  labourPct: number;
  gstEnabled: boolean;
  gstPct: number;
  uploadedFiles: { id: string; originalName: string; mimeType: string; sizeBytes: number }[];
  progressStages: ProgressStageDTO[];
}

export function EnquiryDetailClient(props: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(props.initialStatus);
  const [adminNotes, setAdminNotes] = useState(props.initialNotes);
  const [followUpDate, setFollowUpDate] = useState(props.initialFollowUp);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  // Editable quotation override state
  const [items, setItems] = useState<EditableItem[]>(props.initialItems);
  const [savingQuote, setSavingQuote] = useState(false);
  const [quoteMsg, setQuoteMsg] = useState("");

  // Customer Progress stage management
  const [stages, setStages] = useState<ProgressStageDTO[]>(props.progressStages);
  const [copied, setCopied] = useState(false);

  const subtotal = items.reduce((s, i) => s + Math.round(i.quantity * i.unitRate), 0);
  const designFee = Math.round((subtotal * props.designFeePct) / 100);
  const labourFee = Math.round((subtotal * props.labourPct) / 100);
  const gstAmount = props.gstEnabled
    ? Math.round(((subtotal + designFee + labourFee) * props.gstPct) / 100)
    : 0;
  const total = subtotal + designFee + labourFee + gstAmount;

  const saveEnquiry = async () => {
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch(`/api/admin/enquiries/${props.enquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes, followUpDate }),
      });
      if (res.ok) {
        setSavedMsg("Saved!");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const saveFinalQuotation = async () => {
    setSavingQuote(true);
    setQuoteMsg("");
    try {
      const formattedItems = items.map((i) => ({
        ...i,
        lineTotal: Math.round(i.quantity * i.unitRate),
      }));
      const res = await fetch(`/api/admin/enquiries/${props.enquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          finalQuotation: {
            items: formattedItems,
            subtotal,
            designFee,
            labourFee,
            gstAmount,
            total,
          },
        }),
      });
      if (res.ok) {
        setQuoteMsg("Final quotation saved! Original estimate snapshot stays intact.");
        router.refresh();
      }
    } finally {
      setSavingQuote(false);
    }
  };

  const updateStage = async (stageId: string, nextStatus: string, notes: string) => {
    const res = await fetch("/api/admin/progress", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stageId, status: nextStatus, notes }),
    });
    if (res.ok) {
      setStages((prev) =>
        prev.map((s) => (s.id === stageId ? { ...s, status: nextStatus, notes } : s))
      );
    }
  };

  const uploadStagePhoto = async (stageId: string, file: File) => {
    const fd = new FormData();
    fd.append("stageId", stageId);
    fd.append("file", file);
    fd.append("caption", `Site update (${new Date().toLocaleDateString("en-IN")})`);
    const res = await fetch("/api/admin/progress", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.photo) {
      setStages((prev) =>
        prev.map((s) =>
          s.id === stageId
            ? { ...s, photos: [...s.photos, { id: data.photo.id, caption: data.photo.caption }] }
            : s
        )
      );
    }
  };

  const progressUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/progress/${props.progressToken}`
      : `/progress/${props.progressToken}`;

  return (
    <div className="space-y-8">
      {/* Status, Follow-Up & Notes */}
      <div className="luxury-card space-y-5 rounded-sm p-6">
        <h2 className="font-serif text-2xl font-medium text-charcoal">Lead Status & Follow-Up</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted uppercase">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
            >
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>{s.replace("_", " ")}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted uppercase">
              Follow-Up Date
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-muted uppercase">
            Internal Admin Notes (private)
          </label>
          <textarea
            rows={3}
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Call notes, site observations, quotation follow-up..."
            className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={saving}
            onClick={saveEnquiry}
            className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Status & Notes
          </button>
          {savedMsg && <span className="text-xs font-semibold text-sage">{savedMsg}</span>}
        </div>
      </div>

      {/* Private Uploaded Customer Files */}
      <div className="luxury-card rounded-sm p-6">
        <h2 className="font-serif text-2xl font-medium text-charcoal">
          Private Customer Files ({props.uploadedFiles.length})
        </h2>
        <p className="mt-1 text-xs text-muted">
          Protected routes — accessible only when signed in to Admin.
        </p>
        {props.uploadedFiles.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No floor plans or photos uploaded with this enquiry.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {props.uploadedFiles.map((f) => (
              <li key={f.id} className="flex items-center justify-between py-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-charcoal">
                  <FileText className="h-4 w-4 text-brass-dark" />
                  {f.originalName}
                  <span className="text-xs text-muted">({Math.round(f.sizeBytes / 1024)} KB)</span>
                </span>
                <a
                  href={`/api/admin/files/${f.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-sm border border-line bg-ivory px-3 py-1.5 text-xs font-semibold hover:border-brass"
                >
                  <Download className="h-3.5 w-3.5" /> Open
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Edit Estimate & Generate Final Quotation PDF */}
      <div className="luxury-card space-y-5 rounded-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              Edit Estimate & Final Quotation PDF
            </h2>
            <p className="text-xs text-muted">
              Adjust quantities or final negotiated rates here, save, and download a clean quotation PDF (with payment milestone schedule).
            </p>
          </div>
          <a
            href={`/api/pdf/${encodeURIComponent(props.requestId)}?mode=quotation`}
            className="inline-flex items-center gap-2 rounded-sm bg-brass px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-charcoal uppercase hover:bg-brass-light"
          >
            <Download className="h-4 w-4" />
            Download Quotation PDF
          </a>
        </div>

        {items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-line bg-ivory-deep text-[10px] font-semibold uppercase">
                <tr>
                  <th className="px-3 py-2.5">Room / Item</th>
                  <th className="px-3 py-2.5">Qty</th>
                  <th className="px-3 py-2.5">Rate (₹)</th>
                  <th className="px-3 py-2.5 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item, idx) => (
                  <tr key={`${item.roomLabel}-${item.name}-${idx}`}>
                    <td className="px-3 py-2.5 font-medium text-charcoal">
                      {item.roomLabel} — {item.name}
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => {
                          const qty = Number(e.target.value);
                          setItems((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, quantity: qty } : x))
                          );
                        }}
                        className="w-20 rounded-sm border border-line bg-ivory px-2 py-1"
                      />{" "}
                      {item.unit}
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        value={item.unitRate}
                        onChange={(e) => {
                          const rate = Number(e.target.value);
                          setItems((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, unitRate: rate } : x))
                          );
                        }}
                        className="w-28 rounded-sm border border-line bg-ivory px-2 py-1"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold">
                      {formatINR(item.quantity * item.unitRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 ml-auto max-w-sm space-y-1.5 rounded-sm bg-ivory p-4 text-xs">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
              <div className="flex justify-between"><span>Design Fee ({props.designFeePct}%)</span><span>{formatINR(designFee)}</span></div>
              <div className="flex justify-between"><span>Labour ({props.labourPct}%)</span><span>{formatINR(labourFee)}</span></div>
              {props.gstEnabled && (
                <div className="flex justify-between"><span>GST ({props.gstPct}%)</span><span>{formatINR(gstAmount)}</span></div>
              )}
              <div className="flex justify-between border-t border-line pt-2 text-sm font-semibold text-charcoal">
                <span>Quotation Total</span><span>{formatINR(total)}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={savingQuote}
                onClick={saveFinalQuotation}
                className="inline-flex items-center gap-2 rounded-sm bg-charcoal px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory uppercase"
              >
                {savingQuote ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Final Quotation
              </button>
              {quoteMsg && <span className="text-xs font-medium text-sage">{quoteMsg}</span>}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">
            No estimator line items were submitted with this enquiry.
          </p>
        )}
      </div>

      {/* Customer Progress Private View Manager */}
      <div className="luxury-card space-y-5 rounded-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              Customer Progress Tracker (Private Link)
            </h2>
            <p className="text-xs text-muted">
              Update work stages and upload site photos. Share this private link only with the client.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(progressUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="inline-flex items-center gap-1.5 rounded-sm border border-brass bg-ivory px-3.5 py-2 text-xs font-semibold text-charcoal"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-sage" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Link Copied!" : "Copy Private Link"}
          </button>
        </div>

        <div className="space-y-3">
          {stages.map((stage) => (
            <div key={stage.id} className="rounded-sm border border-line bg-ivory p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-serif text-lg font-medium text-charcoal">{stage.stageName}</div>
                <div className="flex items-center gap-2">
                  <select
                    value={stage.status}
                    onChange={(e) => updateStage(stage.id, e.target.value, stage.notes)}
                    className="rounded-sm border border-line bg-cream px-2.5 py-1.5 text-xs font-medium"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-charcoal px-2.5 py-1.5 text-[11px] font-semibold text-ivory">
                    <Upload className="h-3 w-3" /> Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadStagePhoto(stage.id, file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
              {stage.photos.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {stage.photos.map((p) => (
                    <img
                      key={p.id}
                      src={`/api/progress/${props.progressToken}/${p.id}`}
                      alt={p.caption}
                      className="h-16 w-20 rounded-sm border border-line object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
