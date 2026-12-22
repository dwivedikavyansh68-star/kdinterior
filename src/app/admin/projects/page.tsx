import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SimpleCrudClient } from "@/components/admin/SimpleCrudClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const items = await prisma.project.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-medium text-charcoal">Projects & Concepts</h1>
      <SimpleCrudClient
        entity="project"
        items={items}
        titleKey="title"
        subtitleKey="propertyType"
        imageKey="heroImage"
        fields={[
          { key: "title", label: "Project Title", required: true },
          { key: "slug", label: "URL Slug (e.g. sharma-residence-2026)", required: true },
          { key: "propertyType", label: "Property Type", defaultValue: "3BHK Flat" },
          { key: "style", label: "Style", defaultValue: "Warm Contemporary" },
          { key: "duration", label: "Duration", defaultValue: "12 weeks" },
          { key: "areaSqft", label: "Area (sq ft)", type: "number", defaultValue: 1400 },
          { key: "heroImage", label: "Hero Photo", type: "image", required: true },
          { key: "scope", label: "Scope of Work", required: true },
          { key: "summary", label: "Short Summary", type: "textarea", required: true },
          { key: "description", label: "Full Description", type: "textarea", required: true },
          { key: "isSample", label: "Mark as Sample Concept", type: "checkbox", defaultValue: false },
          { key: "isFeatured", label: "Feature on Home Page", type: "checkbox", defaultValue: true },
          { key: "isPublished", label: "Published", type: "checkbox", defaultValue: true },
        ]}
      />
    </div>
  );
}
