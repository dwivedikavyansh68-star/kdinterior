import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SimpleCrudClient } from "@/components/admin/SimpleCrudClient";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const items = await prisma.galleryImage.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-medium text-charcoal">Gallery Images</h1>
      <SimpleCrudClient
        entity="gallery"
        items={items}
        titleKey="title"
        subtitleKey="room"
        imageKey="imageUrl"
        fields={[
          { key: "title", label: "Title", required: true },
          { key: "room", label: "Room", defaultValue: "Living Room", required: true },
          { key: "style", label: "Style", type: "select", options: ["Modern", "Contemporary", "Traditional", "Minimal"], defaultValue: "Contemporary" },
          { key: "budgetTier", label: "Budget Tier", type: "select", options: ["Basic", "Premium", "Luxury"], defaultValue: "Premium" },
          { key: "imageUrl", label: "Photo (URL or Upload)", type: "image", required: true },
          { key: "altText", label: "Alt Text (for SEO/accessibility)", required: true },
          { key: "isSample", label: "Show 'Sample design' badge", type: "checkbox", defaultValue: true },
        ]}
      />
    </div>
  );
}
