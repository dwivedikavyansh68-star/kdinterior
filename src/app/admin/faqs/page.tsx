import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SimpleCrudClient } from "@/components/admin/SimpleCrudClient";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const items = await prisma.fAQ.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-medium text-charcoal">FAQs</h1>
      <SimpleCrudClient
        entity="faq"
        items={items}
        titleKey="question"
        subtitleKey="category"
        fields={[
          { key: "category", label: "Category", defaultValue: "General", required: true },
          { key: "question", label: "Question", required: true },
          { key: "answer", label: "Answer", type: "textarea", required: true },
          { key: "sortOrder", label: "Sort Order", type: "number", defaultValue: 10 },
          { key: "isActive", label: "Visible on website", type: "checkbox", defaultValue: true },
        ]}
      />
    </div>
  );
}
