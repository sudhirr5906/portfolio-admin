export const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/", icon: "layout-dashboard" },
  { label: "Profile", href: "/profile", icon: "user" },
  { label: "Projects", href: "/projects", icon: "folder-kanban" },
  { label: "Skills", href: "/skills", icon: "cpu" },
  { label: "Experience", href: "/experiences", icon: "briefcase" },
  { label: "Services", href: "/services", icon: "layers" },
  { label: "Testimonials", href: "/testimonials", icon: "quote" },
  { label: "Messages", href: "/messages", icon: "mail" },
  { label: "Media Library", href: "/media", icon: "image" },
  { label: "Site Settings", href: "/settings", icon: "settings" },
] as const;

export const PROJECT_CATEGORIES = [
  "fullstack",
  "nextjs",
  "mern",
  "frontend",
  "backend",
  "other",
] as const;

export const SKILL_CATEGORIES = [
  "frontend",
  "backend",
  "database",
  "tools",
  "other",
] as const;

export const EMPLOYMENT_TYPES = [
  "full-time",
  "part-time",
  "contract",
  "freelance",
  "internship",
] as const;
