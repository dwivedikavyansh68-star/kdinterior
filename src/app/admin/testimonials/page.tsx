import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SimpleCrudClient } from "@/components/admin/SimpleCrudClient";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const items = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl font-medium text-charcoal">Real Client Testimonials</h1>
        <p className="mt-1 text-sm text-muted">
          The public Testimonials section automatically stays hidden until you publish at least one verified real review here.
        </p>
      </div>
      <SimpleCrudClient
        entity="testimonial"
        items={items}
        titleKey="clientName"
        subtitleKey="quote"
        fields={[
          { key: "clientName", label: "Client Name (real only)", required: true },
          { key: "location", label: "City / Area" },
          { key: "projectScope", label: "Project Scope (e.g. 2BHK Modular Kitchen)" },
          { key: "rating", label: "Rating (1–5)", type: "number", defaultValue: 5 },
          { key: "quote", label: "Verified Review Quote", type: "textarea", required: true },
          { key: "isVerifiedReal", label: "I confirm this is a real client review", type: "checkbox", defaultValue: true },
          { key: "isPublished", label: "Publish on public website", type: "checkbox", defaultValue: true },
        ]}
      />
    </div>
  );
}
