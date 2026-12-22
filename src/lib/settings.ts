import { prisma } from "./prisma";
import { SITE_CONFIG } from "@/config/site";
import { safeJsonParse } from "./security";

export interface PaymentMilestone {
  stage: string;
  percentage: number;
  description: string;
}

export interface PublicStat {
  label: string;
  value: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

export interface ResolvedSiteSettings {
  brandName: string;
  tagline: string;
  phone: string;
  phoneRaw: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  city: string;
  serviceArea: string;
  address: string;
  mapEmbedUrl: string;
  workingHours: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  showPublicPrices: boolean;
  designFeePct: number;
  labourPct: number;
  gstEnabled: boolean;
  gstPct: number;
  rangePct: number;
  paymentMilestones: PaymentMilestone[];
  publicStats: PublicStat[];
  aboutStory: string;
  teamMembers: TeamMember[];
}

export async function getSiteSettings(): Promise<ResolvedSiteSettings> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (!row) {
      return {
        brandName: SITE_CONFIG.brandName,
        tagline: SITE_CONFIG.tagline,
        phone: SITE_CONFIG.phone,
        phoneRaw: SITE_CONFIG.phoneRaw,
        whatsappNumber: SITE_CONFIG.whatsappNumber,
        whatsappMessage: SITE_CONFIG.whatsappDefaultMessage,
        email: SITE_CONFIG.email,
        city: SITE_CONFIG.city,
        serviceArea: SITE_CONFIG.serviceArea,
        address: SITE_CONFIG.address,
        mapEmbedUrl: "",
        workingHours: SITE_CONFIG.workingHours,
        instagramUrl: "",
        facebookUrl: "",
        youtubeUrl: "",
        showPublicPrices: false,
        designFeePct: 10,
        labourPct: 12,
        gstEnabled: true,
        gstPct: 18,
        rangePct: 10,
        paymentMilestones: [...SITE_CONFIG.defaultMilestones],
        publicStats: [],
        aboutStory: "",
        teamMembers: [],
      };
    }

    const milestones = safeJsonParse<PaymentMilestone[]>(
      row.paymentMilestonesJson,
      [...SITE_CONFIG.defaultMilestones]
    );
    const stats = safeJsonParse<PublicStat[]>(row.publicStatsJson, []).filter(
      (s) => s && s.label?.trim() && s.value?.trim()
    );
    const team = safeJsonParse<TeamMember[]>(row.teamMembersJson, []).filter(
      (m) => m && m.name?.trim()
    );

    return {
      brandName: row.brandName,
      tagline: row.tagline,
      phone: row.phone,
      phoneRaw: row.phoneRaw,
      whatsappNumber: row.whatsappNumber,
      whatsappMessage: row.whatsappMessage,
      email: row.email,
      city: row.city,
      serviceArea: row.serviceArea,
      address: row.address,
      mapEmbedUrl: row.mapEmbedUrl,
      workingHours: row.workingHours,
      instagramUrl: row.instagramUrl,
      facebookUrl: row.facebookUrl,
      youtubeUrl: row.youtubeUrl,
      showPublicPrices: row.showPublicPrices,
      designFeePct: row.designFeePct,
      labourPct: row.labourPct,
      gstEnabled: row.gstEnabled,
      gstPct: row.gstPct,
      rangePct: row.rangePct,
      paymentMilestones: milestones.length > 0 ? milestones : [...SITE_CONFIG.defaultMilestones],
      publicStats: stats,
      aboutStory: row.aboutStory,
      teamMembers: team,
    };
  } catch {
    return {
      brandName: SITE_CONFIG.brandName,
      tagline: SITE_CONFIG.tagline,
      phone: SITE_CONFIG.phone,
      phoneRaw: SITE_CONFIG.phoneRaw,
      whatsappNumber: SITE_CONFIG.whatsappNumber,
      whatsappMessage: SITE_CONFIG.whatsappDefaultMessage,
      email: SITE_CONFIG.email,
      city: SITE_CONFIG.city,
      serviceArea: SITE_CONFIG.serviceArea,
      address: SITE_CONFIG.address,
      mapEmbedUrl: "",
      workingHours: SITE_CONFIG.workingHours,
      instagramUrl: "",
      facebookUrl: "",
      youtubeUrl: "",
      showPublicPrices: false,
      designFeePct: 10,
      labourPct: 12,
      gstEnabled: true,
      gstPct: 18,
      rangePct: 10,
      paymentMilestones: [...SITE_CONFIG.defaultMilestones],
      publicStats: [],
      aboutStory: "",
      teamMembers: [],
    };
  }
}
