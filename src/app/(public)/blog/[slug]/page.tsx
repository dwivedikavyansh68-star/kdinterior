import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SampleBadge } from "@/components/ui/SampleBadge";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Article Not Found" };
  return { title: post.title, description: post.excerpt };
}

function renderSimpleMarkdown(content: string) {
  const lines = content.split("\n");
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-3" />;
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={i} className="mt-8 mb-3 font-serif text-3xl font-medium text-charcoal">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={i} className="mt-6 mb-2 font-serif text-2xl font-medium text-charcoal">
          {trimmed.slice(4)}
        </h3>
      );
    }
    if (/^\d+\.\s/.test(trimmed) || trimmed.startsWith("- ")) {
      return (
        <li key={i} className="ml-5 list-disc py-1 text-[15px] leading-relaxed text-charcoal/85">
          {trimmed.replace(/^(\d+\.\s|-\s)/, "").replace(/\*\*/g, "")}
        </li>
      );
    }
    return (
      <p key={i} className="text-[15px] leading-relaxed text-charcoal/85">
        {trimmed.replace(/\*\*/g, "")}
      </p>
    );
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  return (
    <article>
      <div className="bg-charcoal py-16 text-ivory">
        <div className="mx-auto max-w-3xl px-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-brass-light uppercase hover:text-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Design Ideas
          </Link>
          <div className="mt-6 flex items-center gap-4 text-[11px] font-semibold tracking-[0.2em] text-brass-light uppercase">
            <span>{post.category}</span>
            <span className="inline-flex items-center gap-1 text-ivory/70">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
          </div>
          <h1 className="mt-3 font-serif text-4xl leading-tight font-medium sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-base text-ivory/75">{post.excerpt}</p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="relative mb-10 overflow-hidden rounded-sm border border-line">
          <img
            src={post.coverImage}
            alt={post.title}
            className="aspect-[16/10] w-full object-cover"
          />
          <SampleBadge className="absolute top-3 left-3" />
        </div>
        <div className="space-y-2">{renderSimpleMarkdown(post.content)}</div>

        <div className="mt-14 rounded-sm border border-brass/50 bg-cream p-8 text-center">
          <h3 className="font-serif text-2xl font-medium text-charcoal">
            Planning your home or commercial space?
          </h3>
          <p className="mt-2 text-sm text-muted">
            Get a personalised room-wise estimate or schedule a conversation with our team.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/estimator"
              className="rounded-sm bg-charcoal px-6 py-3 text-xs font-semibold tracking-[0.14em] text-ivory uppercase hover:bg-walnut"
            >
              Get Free Estimate
            </Link>
            <Link
              href="/site-visit"
              className="rounded-sm border border-line bg-ivory px-6 py-3 text-xs font-semibold tracking-[0.14em] text-charcoal uppercase hover:border-brass"
            >
              Book Site Visit
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
