export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  limit: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface MediaRef {
  url: string;
  publicId?: string;
  alt?: string;
  caption?: string;
}

export interface DashboardSummary {
  counts: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    totalSkills: number;
    totalExperiences: number;
    totalServices: number;
    totalTestimonials: number;
    unreadMessages: number;
    totalMessages: number;
  };
  recentMessages: Array<{
    _id: string;
    name: string;
    email: string;
    subject: string;
    projectType: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

export interface ProjectItem {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  overview?: string;
  detailedDescription?: string;
  objectives: string[];
  problemStatement?: string;
  solution?: string;
  features: string[];
  challenges: string[];
  solutionsImplemented: string[];
  results: string[];
  category: "frontend" | "backend" | "fullstack" | "mern" | "nextjs" | "other";
  projectType?: string;
  technologies: string[];
  thumbnail?: MediaRef;
  gallery: MediaRef[];
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  status: "draft" | "published";
  displayOrder: number;
  seo?: { metaTitle?: string; metaDescription?: string };
  createdAt: string;
}

export interface SkillItem {
  _id: string;
  name: string;
  category: "frontend" | "backend" | "database" | "tools" | "other";
  icon?: string;
  proficiency?: number | null;
  showProficiency: boolean;
  displayOrder: number;
  isEnabled: boolean;
}

export interface ExperienceItem {
  _id: string;
  companyName: string;
  position: string;
  employmentType:
    | "full-time"
    | "part-time"
    | "contract"
    | "freelance"
    | "internship";
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  location?: string;
  companyUrl?: string;
  responsibilities: string[];
  technologies: string[];
  displayOrder: number;
}

export interface ServiceItem {
  _id: string;
  title: string;
  slug: string;
  icon?: string;
  description: string;
  benefits: string[];
  ctaText?: string;
  displayOrder: number;
  isEnabled: boolean;
}

export interface TestimonialItem {
  _id: string;
  clientName: string;
  clientDesignation?: string;
  companyName?: string;
  avatar?: MediaRef;
  review: string;
  rating: number;
  isApproved: boolean;
  isPublished: boolean;
  displayOrder: number;
}

export interface ContactMessageItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  projectType: string;
  projectBudget?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface MediaItem {
  _id: string;
  url: string;
  publicId: string;
  resourceType: "image" | "raw";
  storageProvider?: "local" | "cloudinary";
  migrationStatus?: "LOCAL" | "PENDING" | "MIGRATING" | "MIGRATED" | "FAILED";
  lastMigrationError?: string;
  format?: string;
  bytes: number;
  width?: number | null;
  height?: number | null;
  folder: string;
  originalName: string;
  altText?: string;
  createdAt: string;
}

export interface MediaStorageStats {
  activeProvider: "local" | "cloudinary";
  cloudinaryConfigured: boolean;
  total: number;
  local: number;
  cloud: number;
  pending: number;
  migrating: number;
  migrated: number;
  failed: number;
  isRunning: boolean;
  failedItems: Array<{
    _id: string;
    originalName: string;
    publicId: string;
    migrationAttempts: number;
    lastMigrationError: string;
  }>;
}

export interface ProfileData {
  fullName: string;
  headline: string;
  rotatingTitles: string[];
  shortBio: string;
  aboutTitle: string;
  aboutDescription: string;
  developmentApproach: string;
  technicalInterests: string[];
  careerObjectives: string;
  avatar?: MediaRef;
  resume?: { url: string; publicId?: string; fileName?: string };
  email: string;
  phone: string;
  location: string;
  availabilityStatus: "available" | "busy" | "unavailable";
  availabilityText: string;
  stats: {
    yearsOfExperience: number;
    projectsCompleted: number;
    technologiesCount: number;
    happyClients: number;
  };
  socialLinks: {
    github: string;
    linkedin: string;
    twitter: string;
    website: string;
    youtube: string;
    dribbble: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string[];
    ogImage: string;
  };
}

export interface SiteSettingsData {
  siteTitle: string;
  siteDescription: string;
  logo?: MediaRef;
  favicon?: { url: string; publicId?: string };
  defaultTheme: "dark" | "light" | "system";
  footerText: string;
  copyrightText: string;
  availabilityStatus: "available" | "busy" | "unavailable";
  contactEmail: string;
  contactPhone: string;
  location: string;
  resumeUrl: string;
  socialLinks: {
    github: string;
    linkedin: string;
    twitter: string;
    website: string;
    youtube: string;
    dribbble: string;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImage: string;
    twitterHandle: string;
  };
}
