"use client";

import React, { useState } from "react";
import { Calendar, MapPin, Phone } from "lucide-react";

interface VisitRow {
  id: string;
  name: string;
  phone: string;
  visitDate: string;
  timeSlot: string;
  address: string;
  city: string;
  notes: string;
  status: string;
}

export function VisitsClient({ initialVisits }: { initialVisits: VisitRow[] }) {
  const [visits, setVisits] = useState(initialVisits);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/visits", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setVisits((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
    }
  };

  if (visits.length === 0) {
    return (
      <div className="luxury-card rounded-sm p-12 text-center text-sm text-muted">
        No site visits scheduled yet. Bookings from the public Site Visit page appear here.
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {visits.map((v) => (
        <div key={v.id} className="luxury-card space-y-3 rounded-sm p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-brass-dark">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(v.visitDate).toLocaleDateString("en-IN", { dateStyle: "full" })}
              </div>
              <div className="mt-1 text-xs font-medium text-charcoal">{v.timeSlot}</div>
              <h3 className="mt-2 font-serif text-2xl font-medium text-charcoal">{v.name}</h3>
            </div>
            <select
              value={v.status}
              onChange={(e) => updateStatus(v.id, e.target.value)}
              className="rounded-sm border border-line bg-ivory px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="REQUESTED">Requested</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <Phone className="h-3.5 w-3.5" /> {v.phone}
          </div>
          <div className="flex items-start gap-2 text-xs text-charcoal/85">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass-dark" />
            <span>{[v.address, v.city].filter(Boolean).join(", ")}</span>
          </div>
          {v.notes && <p className="rounded-sm bg-ivory p-3 text-xs text-muted">{v.notes}</p>}
        </div>
      ))}
    </div>
  );
}
