import {
  AdminUser,
  ContactMessageItem,
  DashboardSummary,
  ExperienceItem,
  MediaItem,
  MediaStorageStats,
  PaginationMeta,
  ProfileData,
  ProjectItem,
  ServiceItem,
  SiteSettingsData,
  SkillItem,
  TestimonialItem,
} from "@/types/admin";
import { adminRequest } from "./apiClient";

// Auth
export const loginAdmin = (payload: { email: string; password: string }) =>
  adminRequest<{ admin: AdminUser }>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthRefresh: true,
  });

export const logoutAdmin = () =>
  adminRequest<null>("/admin/auth/logout", {
    method: "POST",
    skipAuthRefresh: true,
  });

export const getCurrentAdmin = () =>
  adminRequest<{ admin: AdminUser }>("/admin/auth/me");

export const changeAdminPassword = (payload: {
  currentPassword: string;
  newPassword: string;
}) =>
  adminRequest<null>("/admin/auth/change-password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

// Dashboard
export const getDashboardSummary = () =>
  adminRequest<DashboardSummary>("/admin/dashboard");

// Profile & Settings
export const getAdminProfile = () =>
  adminRequest<{ profile: ProfileData | null }>("/admin/profile");

export const updateAdminProfile = (payload: Partial<ProfileData>) =>
  adminRequest<{ profile: ProfileData }>("/admin/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const getAdminSettings = () =>
  adminRequest<{ settings: SiteSettingsData | null }>("/admin/settings");

export const updateAdminSettings = (payload: Partial<SiteSettingsData>) =>
  adminRequest<{ settings: SiteSettingsData }>("/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

// Projects
export const getAdminProjects = (params: {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  search?: string;
  sort?: string;
}) => {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.category && params.category !== "all")
    sp.set("category", params.category);
  if (params.status && params.status !== "all") sp.set("status", params.status);
  if (params.search?.trim()) sp.set("search", params.search.trim());
  if (params.sort) sp.set("sort", params.sort);
  const qs = sp.toString();
  return adminRequest<{ projects: ProjectItem[]; pagination: PaginationMeta }>(
    `/admin/projects${qs ? `?${qs}` : ""}`
  );
};

export const createAdminProject = (payload: Partial<ProjectItem>) =>
  adminRequest<{ project: ProjectItem }>("/admin/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateAdminProject = (id: string, payload: Partial<ProjectItem>) =>
  adminRequest<{ project: ProjectItem }>(`/admin/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteAdminProject = (id: string) =>
  adminRequest<null>(`/admin/projects/${id}`, { method: "DELETE" });

// Skills
export const getAdminSkills = () =>
  adminRequest<{ skills: SkillItem[] }>("/admin/skills");

export const createAdminSkill = (payload: Partial<SkillItem>) =>
  adminRequest<{ skill: SkillItem }>("/admin/skills", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateAdminSkill = (id: string, payload: Partial<SkillItem>) =>
  adminRequest<{ skill: SkillItem }>(`/admin/skills/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteAdminSkill = (id: string) =>
  adminRequest<null>(`/admin/skills/${id}`, { method: "DELETE" });

// Experiences
export const getAdminExperiences = () =>
  adminRequest<{ experiences: ExperienceItem[] }>("/admin/experiences");

export const createAdminExperience = (payload: Partial<ExperienceItem>) =>
  adminRequest<{ experience: ExperienceItem }>("/admin/experiences", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateAdminExperience = (
  id: string,
  payload: Partial<ExperienceItem>
) =>
  adminRequest<{ experience: ExperienceItem }>(`/admin/experiences/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteAdminExperience = (id: string) =>
  adminRequest<null>(`/admin/experiences/${id}`, { method: "DELETE" });

// Services
export const getAdminServices = () =>
  adminRequest<{ services: ServiceItem[] }>("/admin/services");

export const createAdminService = (payload: Partial<ServiceItem>) =>
  adminRequest<{ service: ServiceItem }>("/admin/services", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateAdminService = (id: string, payload: Partial<ServiceItem>) =>
  adminRequest<{ service: ServiceItem }>(`/admin/services/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteAdminService = (id: string) =>
  adminRequest<null>(`/admin/services/${id}`, { method: "DELETE" });

// Testimonials
export const getAdminTestimonials = () =>
  adminRequest<{ testimonials: TestimonialItem[] }>("/admin/testimonials");

export const createAdminTestimonial = (payload: Partial<TestimonialItem>) =>
  adminRequest<{ testimonial: TestimonialItem }>("/admin/testimonials", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateAdminTestimonial = (
  id: string,
  payload: Partial<TestimonialItem>
) =>
  adminRequest<{ testimonial: TestimonialItem }>(`/admin/testimonials/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteAdminTestimonial = (id: string) =>
  adminRequest<null>(`/admin/testimonials/${id}`, { method: "DELETE" });

// Messages
export const getAdminMessages = (params: {
  page?: number;
  limit?: number;
  isRead?: string;
  search?: string;
}) => {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.isRead === "true" || params.isRead === "false") {
    sp.set("isRead", params.isRead);
  }
  if (params.search?.trim()) sp.set("search", params.search.trim());
  const qs = sp.toString();
  return adminRequest<{
    messages: ContactMessageItem[];
    pagination: PaginationMeta;
  }>(`/admin/messages${qs ? `?${qs}` : ""}`);
};

export const updateAdminMessage = (id: string, isRead: boolean) =>
  adminRequest<{ message: ContactMessageItem }>(`/admin/messages/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ isRead }),
  });

export const deleteAdminMessage = (id: string) =>
  adminRequest<null>(`/admin/messages/${id}`, { method: "DELETE" });

// Media
export const getAdminMedia = (params: { page?: number; limit?: number; resourceType?: string }) => {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.resourceType) sp.set("resourceType", params.resourceType);
  const qs = sp.toString();
  return adminRequest<{ media: MediaItem[]; pagination: PaginationMeta }>(
    `/admin/media${qs ? `?${qs}` : ""}`
  );
};

export const uploadAdminMedia = (
  file: File,
  folder = "portfolio",
  altText = ""
) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);
  formData.append("altText", altText);
  return adminRequest<{ media: MediaItem }>("/admin/media/upload", {
    method: "POST",
    body: formData,
  });
};

export const deleteAdminMedia = (id: string, force = false) =>
  adminRequest<null>(`/admin/media/${id}${force ? "?force=true" : ""}`, {
    method: "DELETE",
  });

export const getAdminMediaStats = () =>
  adminRequest<{ stats: MediaStorageStats }>("/admin/media/stats");

export const startAdminMediaMigration = () =>
  adminRequest<{ started: boolean; message: string }>("/admin/media/migrate", {
    method: "POST",
  });

export const retryAdminMediaMigration = () =>
  adminRequest<{ retriedCount: number }>("/admin/media/retry", {
    method: "POST",
  });

export const cleanupAdminOrphanMedia = () =>
  adminRequest<{
    scannedCount: number;
    removedCount: number;
    skippedReferencedCount: number;
  }>("/admin/media/cleanup", { method: "POST" });
