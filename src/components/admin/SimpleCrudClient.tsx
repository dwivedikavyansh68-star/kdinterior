"use client";

import React, { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";

export interface SimpleField {
  key: string;
  label: string;
  type?: "text" | "textarea" | "select" | "checkbox" | "number" | "image";
  options?: string[];
  required?: boolean;
  defaultValue?: string | number | boolean;
}

export function SimpleCrudClient({
  entity,
  items,
  fields,
  titleKey,
  subtitleKey,
  allowCreate = true,
  allowDelete = true,
  imageKey,
}: {
  entity: "gallery" | "testimonial" | "blog" | "faq" | "project" | "service" | "referral";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: Record<string, any>[];
  fields: SimpleField[];
  titleKey: string;
  subtitleKey?: string;
  allowCreate?: boolean;
  allowDelete?: boolean;
  imageKey?: string;
}) {
  const router = useRouter();
  const [list, setList] = useState(items);
  const [draft, setDraft] = useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const f of fields) {
      init[f.key] = f.defaultValue ?? (f.type === "checkbox" ? false : f.type === "number" ? 0 : "");
    }
    return init;
  });
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const handleUpload = async (key: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/content", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setDraft((prev) => ({ ...prev, [key]: data.url }));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, action: "create", data: draft }),
      });
      const json = await res.json();
      if (res.ok && json.item) {
        setList((prev) => [json.item, ...prev]);
        setShowNew(false);
        setMsg("Added successfully!");
        router.refresh();
      } else {
        setMsg(json.error || "Could not create item.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (id: string, key: string, current: boolean) => {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, action: "update", id, data: { [key]: !current } }),
    });
    if (res.ok) {
      setList((prev) => prev.map((x) => (x.id === id ? { ...x, [key]: !current } : x)));
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this item permanently?")) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, action: "delete", id }),
    });
    if (res.ok) {
      setList((prev) => prev.filter((x) => x.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-muted">
          Showing <strong>{list.length}</strong> record(s)
          {msg && <span className="ml-3 font-semibold text-sage">{msg}</span>}
        </div>
        {allowCreate && (
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-sm bg-charcoal px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-ivory uppercase hover:bg-walnut"
          >
            <Plus className="h-4 w-4" />
            {showNew ? "Close Form" : "Add New"}
          </button>
        )}
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="luxury-card grid gap-4 rounded-sm p-6 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
              {f.type === "checkbox" ? (
                <label className="flex items-center gap-2 pt-3 text-sm font-medium text-charcoal">
                  <input
                    type="checkbox"
                    checked={Boolean(draft[f.key])}
                    onChange={(e) => setDraft({ ...draft, [f.key]: e.target.checked })}
                    className="h-4 w-4 accent-brass"
                  />
                  {f.label}
                </label>
              ) : f.type === "textarea" ? (
                <>
                  <label className="mb-1 block text-xs font-semibold text-muted uppercase">{f.label}</label>
                  <textarea
                    required={f.required}
                    rows={3}
                    value={String(draft[f.key] ?? "")}
                    onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                    className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
                  />
                </>
              ) : f.type === "select" ? (
                <>
                  <label className="mb-1 block text-xs font-semibold text-muted uppercase">{f.label}</label>
                  <select
                    value={String(draft[f.key] ?? "")}
                    onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                    className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
                  >
                    {f.options?.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </>
              ) : f.type === "image" ? (
                <>
                  <label className="mb-1 block text-xs font-semibold text-muted uppercase">{f.label}</label>
                  <div className="flex gap-2">
                    <input
                      value={String(draft[f.key] ?? "")}
                      onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                      placeholder="/images/hero-living.jpg or upload"
                      className="flex-1 rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-brass bg-ivory px-3 py-2 text-xs font-semibold">
                      <Upload className="h-3.5 w-3.5" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUpload(f.key, file);
                        }}
                      />
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <label className="mb-1 block text-xs font-semibold text-muted uppercase">{f.label}</label>
                  <input
                    required={f.required}
                    type={f.type === "number" ? "number" : "text"}
                    value={String(draft[f.key] ?? "")}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value,
                      })
                    }
                    className="w-full rounded-sm border border-line bg-ivory px-3 py-2 text-sm"
                  />
                </>
              )}
            </div>
          ))}
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-sm bg-brass px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase"
            >
              {busy ? "Saving..." : "Save Record"}
            </button>
          </div>
        </form>
      )}

      {list.length === 0 ? (
        <div className="luxury-card rounded-sm p-10 text-center text-sm text-muted">
          Nothing here yet. Click &ldquo;Add New&rdquo; above when you have real entries to publish.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((item) => (
            <div key={item.id} className="luxury-card flex gap-4 rounded-sm p-4">
              {imageKey && item[imageKey] && (
                <img
                  src={String(item[imageKey])}
                  alt={String(item[titleKey])}
                  className="h-20 w-24 shrink-0 rounded-sm border border-line object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate font-serif text-xl font-medium text-charcoal">
                  {String(item[titleKey])}
                </div>
                {subtitleKey && (
                  <div className="mt-0.5 truncate text-xs text-muted">
                    {String(item[subtitleKey] || "")}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {"isPublished" in item && (
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id, "isPublished", Boolean(item.isPublished))}
                      className={`rounded-sm px-2.5 py-1 text-[10px] font-semibold uppercase ${
                        item.isPublished ? "bg-sage-light text-charcoal" : "bg-ivory-deep text-muted"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Draft"}
                    </button>
                  )}
                  {"isSample" in item && (
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id, "isSample", Boolean(item.isSample))}
                      className={`rounded-sm px-2.5 py-1 text-[10px] font-semibold uppercase ${
                        item.isSample ? "bg-amber-100 text-walnut" : "bg-sage-light text-charcoal"
                      }`}
                    >
                      {item.isSample ? "Sample" : "Real"}
                    </button>
                  )}
                  {"isActive" in item && (
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id, "isActive", Boolean(item.isActive))}
                      className={`rounded-sm px-2.5 py-1 text-[10px] font-semibold uppercase ${
                        item.isActive ? "bg-sage-light text-charcoal" : "bg-ivory-deep text-muted"
                      }`}
                    >
                      {item.isActive ? "Active" : "Hidden"}
                    </button>
                  )}
                  {allowDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="ml-auto inline-flex items-center gap-1 rounded-sm border border-line px-2.5 py-1 text-[10px] text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
