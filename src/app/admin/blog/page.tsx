import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SimpleCrudClient } from "@/components/admin/SimpleCrudClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const items = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-medium text-charcoal">Blog / Design Ideas</h1>
      <SimpleCrudClient
        entity="blog"
        items={items}
        titleKey="title"
        subtitleKey="category"
        imageKey="coverImage"
        fields={[
          { key: "title", label: "Article Title", required: true },
          { key: "slug", label: "URL Slug", required: true },
          { key: "category", label: "Category", defaultValue: "Design Ideas" },
          { key: "readTime", label: "Read Time", defaultValue: "4 min read" },
          { key: "coverImage", label: "Cover Photo", type: "image", defaultValue: "/images/hero-living.jpg" },
          { key: "excerpt", label: "Short Excerpt", type: "textarea", required: true },
          { key: "content", label: "Full Article Content", type: "textarea", required: true },
          { key: "isPublished", label: "Published", type: "checkbox", defaultValue: true },
        ]}
      />
    </div>
  );
}
