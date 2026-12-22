import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";

const PRIVATE_DIR = path.join(process.cwd(), "private_uploads");
const PUBLIC_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function initCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function extensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "application/pdf":
      return ".pdf";
    default:
      return ".bin";
  }
}

export interface StoredFileResult {
  storageKey: string;
  provider: "LOCAL_PRIVATE" | "CLOUDINARY_PRIVATE";
}

/**
 * Save a PRIVATE customer file (floor plan, room photo, reference, progress photo).
 * Files saved locally live in `private_uploads/` outside `public/`, so they are
 * NEVER reachable via a public URL and must be streamed via an authenticated route.
 */
export async function savePrivateFile(
  buffer: Buffer,
  mimeType: string
): Promise<StoredFileResult> {
  const randomKey = `${Date.now()}-${crypto.randomUUID()}${extensionFromMime(mimeType)}`;

  if (isCloudinaryConfigured()) {
    initCloudinary();
    const result = await new Promise<{ public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "kd-interior-private",
          public_id: randomKey.replace(/\.[^.]+$/, ""),
          type: "authenticated",
          resource_type: mimeType === "application/pdf" ? "raw" : "image",
        },
        (err, res) => {
          if (err || !res) reject(err || new Error("Cloudinary upload failed"));
          else resolve(res);
        }
      );
      stream.end(buffer);
    });
    return {
      storageKey: result.public_id,
      provider: "CLOUDINARY_PRIVATE",
    };
  }

  await fs.mkdir(PRIVATE_DIR, { recursive: true });
  const targetPath = path.join(PRIVATE_DIR, randomKey);
  await fs.writeFile(targetPath, buffer);
  return {
    storageKey: randomKey,
    provider: "LOCAL_PRIVATE",
  };
}

/**
 * Read a private file back as a Buffer (for authorized admin or token-verified customer progress view).
 */
export async function readPrivateFile(
  storageKey: string,
  provider: string
): Promise<Buffer | null> {
  // Prevent path traversal
  if (provider === "LOCAL_PRIVATE") {
    const safeName = path.basename(storageKey);
    const fullPath = path.join(PRIVATE_DIR, safeName);
    if (!fullPath.startsWith(PRIVATE_DIR)) return null;
    try {
      return await fs.readFile(fullPath);
    } catch {
      return null;
    }
  }

  if (provider === "CLOUDINARY_PRIVATE" && isCloudinaryConfigured()) {
    initCloudinary();
    const url = cloudinary.url(storageKey, {
      type: "authenticated",
      sign_url: true,
      secure: true,
    });
    const res = await fetch(url);
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  }

  return null;
}

/**
 * Save a PUBLIC portfolio/gallery/blog image (only callable by authenticated admin).
 */
export async function savePublicImage(
  buffer: Buffer,
  mimeType: string
): Promise<{ url: string }> {
  const randomKey = `${Date.now()}-${crypto.randomUUID()}${extensionFromMime(mimeType)}`;

  if (isCloudinaryConfigured()) {
    initCloudinary();
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "kd-interior-public",
          public_id: randomKey.replace(/\.[^.]+$/, ""),
          resource_type: "image",
        },
        (err, res) => {
          if (err || !res) reject(err || new Error("Cloudinary upload failed"));
          else resolve(res);
        }
      );
      stream.end(buffer);
    });
    return { url: result.secure_url };
  }

  await fs.mkdir(PUBLIC_UPLOAD_DIR, { recursive: true });
  const targetPath = path.join(PUBLIC_UPLOAD_DIR, randomKey);
  await fs.writeFile(targetPath, buffer);
  return { url: `/uploads/${randomKey}` };
}
