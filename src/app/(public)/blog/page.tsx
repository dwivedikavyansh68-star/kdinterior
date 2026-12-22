import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SampleBadge, SectionHeading } from "@/components/ui/SampleBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & Design Ideas",
  description:
    "Practical guides on turnkey interiors, plywood selection, warm lighting, budgeting, and modern Indian home design.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <section className="bg-charcoal py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="Journal"
            title="Blog & Design Ideas"
            subtitle="Clear, practical reading to help you plan materials, lighting, storage, and turnkey budgets with confidence."
            dark
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {posts.length === 0 ? (
          <div className="rounded-sm border border-line bg-cream p-16 text-center text-sm text-muted">
            No articles published yet. Add design guides from Admin → Blog.
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group luxury-card flex flex-col overflow-hidden rounded-sm transition hover:border-brass"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-ivory-deep">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <SampleBadge className="absolute top-3 left-3" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] text-brass-dark uppercase">
                    <span>{post.category}</span>
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-serif text-2xl font-medium text-charcoal group-hover:text-brass-dark">
                    {post.title}
                  </h2>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal">
                    Read Article <ArrowRight className="h-3.5 w-3.5 text-brass-dark" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
