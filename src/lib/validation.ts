import { z } from "zod";

export const phoneSchema = z
  .string()
  .trim()
  .min(10, "Please enter a valid 10-digit phone number.")
  .max(20, "Phone number is too long.")
  .refine((v) => v.replace(/\D/g, "").length >= 10, {
    message: "Please enter at least 10 digits.",
  });

export const emailOptionalSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address.")
  .or(z.literal(""));

export const tierEnum = z.enum(["BASIC", "PREMIUM", "LUXURY"]);
export const styleEnum = z.enum(["MODERN", "CONTEMPORARY", "TRADITIONAL", "MINIMAL"]);

export const estimatorItemSelectionSchema = z.object({
  rateCode: z.string().min(1).max(80),
  quantity: z.number().finite().min(0).max(5000),
  enabled: z.boolean().default(true),
});

export const estimatorCalculateSchema = z.object({
  tier: tierEnum.default("PREMIUM"),
  budget: z.number().finite().min(0).max(500000000).optional().nullable(),
  items: z.array(estimatorItemSelectionSchema).min(1, "Please select at least one room item."),
});

export const enquirySubmissionSchema = z.object({
  source: z.enum(["ESTIMATOR", "CONTACT", "SITE_VISIT", "DESIGN"]).default("ESTIMATOR"),
  name: z.string().trim().min(2, "Please enter your full name.").max(100),
  phone: phoneSchema,
  email: emailOptionalSchema.optional().default(""),
  city: z.string().trim().max(100).optional().default(""),
  propertyType: z.string().trim().max(60).optional().default(""),
  carpetArea: z.number().finite().min(50).max(100000).optional().nullable(),
  bhk: z.string().trim().max(40).optional().default(""),
  tier: tierEnum.optional().default("PREMIUM"),
  style: styleEnum.optional().default("CONTEMPORARY"),
  budget: z.number().finite().min(0).max(500000000).optional().nullable(),
  expectedStartDate: z.string().trim().max(60).optional().default(""),
  requirements: z.string().trim().max(3000).optional().default(""),
  rooms: z
    .array(
      z.object({
        roomKey: z.string().min(1).max(60),
        roomLabel: z.string().min(1).max(100),
      })
    )
    .optional()
    .default([]),
  items: z.array(estimatorItemSelectionSchema).optional().default([]),
  attachedDesignIds: z.array(z.string().max(80)).max(20).optional().default([]),
  moodBoardItems: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        room: z.string(),
        imageUrl: z.string(),
      })
    )
    .max(25)
    .optional()
    .default([]),
  uploadedFileIds: z.array(z.string().max(80)).max(10).optional().default([]),
  consentAccepted: z.boolean().refine((v) => v === true, {
    message: "Please accept the privacy consent checkbox to continue.",
  }),
  website: z.string().max(200).optional().default(""),
  formStartedAt: z.number().optional(),
});

export const siteVisitSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  phone: phoneSchema,
  email: emailOptionalSchema.optional().default(""),
  visitDate: z.string().trim().min(8, "Please choose a preferred date."),
  timeSlot: z.string().trim().min(2, "Please choose a time slot.").max(60),
  address: z.string().trim().min(5, "Please enter the site address.").max(400),
  city: z.string().trim().max(100).optional().default(""),
  notes: z.string().trim().max(1500).optional().default(""),
  consentAccepted: z.boolean().refine((v) => v === true, {
    message: "Please accept the consent checkbox to book your visit.",
  }),
  website: z.string().max(200).optional().default(""),
  formStartedAt: z.number().optional(),
});

export const trackRequestSchema = z.object({
  requestId: z.string().trim().min(5, "Please enter a valid Request ID.").max(40),
  phone: phoneSchema,
});

export const referralSchema = z.object({
  referrerName: z.string().trim().min(2, "Please enter your name.").max(100),
  referrerPhone: phoneSchema,
  friendName: z.string().trim().min(2, "Please enter your friend's name.").max(100),
  friendPhone: phoneSchema,
  friendCity: z.string().trim().max(100).optional().default(""),
  projectType: z.string().trim().max(100).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
  consentAccepted: z.boolean().refine((v) => v === true, {
    message: "Please confirm you have permission to share your friend's contact.",
  }),
  website: z.string().max(200).optional().default(""),
  formStartedAt: z.number().optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Enter your password.").max(200),
});

export const ENQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "SITE_VISIT",
  "QUOTED",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "LOST",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];
