import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { savePublicImage } from "@/lib/storage";

// Unified protected CRUD endpoint for Gallery, Projects, Testimonials, Blog, FAQs, Referrals, and Services
export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      const file = fd.get("file");
      if (!(file instanceof File) || file.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: "Valid image under 10 MB required." }, { status: 400 });
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return NextResponse.json({ error: "Only JPG, PNG, WebP allowed." }, { status: 400 });
      }
      const res = await savePublicImage(Buffer.from(await file.arrayBuffer()), file.type);
      return NextResponse.json({ success: true, url: res.url });
    }

    const body = await request.json();
    const { entity, action, id, data } = body;

    if (entity === "gallery") {
      if (action === "create") {
        const rec = await prisma.galleryImage.create({ data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "update") {
        const rec = await prisma.galleryImage.update({ where: { id }, data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "delete") {
        await prisma.galleryImage.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }
    }

    if (entity === "testimonial") {
      if (action === "create") {
        const rec = await prisma.testimonial.create({ data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "update") {
        const rec = await prisma.testimonial.update({ where: { id }, data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "delete") {
        await prisma.testimonial.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }
    }

    if (entity === "blog") {
      if (action === "create") {
        const rec = await prisma.blogPost.create({ data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "update") {
        const rec = await prisma.blogPost.update({ where: { id }, data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "delete") {
        await prisma.blogPost.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }
    }

    if (entity === "faq") {
      if (action === "create") {
        const rec = await prisma.fAQ.create({ data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "update") {
        const rec = await prisma.fAQ.update({ where: { id }, data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "delete") {
        await prisma.fAQ.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }
    }

    if (entity === "project") {
      if (action === "create") {
        const rec = await prisma.project.create({ data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "update") {
        const rec = await prisma.project.update({ where: { id }, data });
        return NextResponse.json({ success: true, item: rec });
      }
      if (action === "delete") {
        await prisma.project.delete({ where: { id } });
        return NextResponse.json({ success: true });
      }
    }

    if (entity === "service" && action === "update") {
      const rec = await prisma.service.update({ where: { id }, data });
      return NextResponse.json({ success: true, item: rec });
    }

    if (entity === "referral" && action === "update") {
      const rec = await prisma.referral.update({ where: { id }, data });
      return NextResponse.json({ success: true, item: rec });
    }

    return NextResponse.json({ error: "Unsupported entity or action." }, { status: 400 });
  } catch (err) {
    console.error("[api/admin/content] Error:", err);
    return NextResponse.json({ error: "Content operation failed." }, { status: 500 });
  }
}
