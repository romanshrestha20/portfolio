import type { Project } from "@/types/project";
import { SITE_URL } from "./seo";

export const demos = {
  jobpilot: "JobPilot",
  "clean-sync": "CleanSync",
  "community-help-platform": "Community Help",
  "restaurant-platform": "Restaurant Platform",
  "portfolio-cms": "Portfolio CMS",
} as const;

export const stages = ["In development", "Testing", "Released", "Maintained", "Archived"] as const;

export function defaultDemo(project: Pick<Project, "slug" | "id">) {
  const slug = project.slug ?? project.id;
  return slug === "roman-shrestha-portfolio" ? "portfolio-cms" : slug;
}

export function demoFor(project: Pick<Project, "slug" | "id" | "caseStudy">) {
  const key = project.caseStudy.demo ?? defaultDemo(project);
  return Object.hasOwn(demos, key) ? key as keyof typeof demos : null;
}

export function projectGroups(projects: Project[]) {
  const visible = projects.filter(p => p.status !== "draft")
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || a.id.localeCompare(b.id));
  return {
    featured: visible.filter(p => p.featured),
    archive: visible.filter(p => !p.featured),
  };
}

export function validProjectLink(value: string) {
  if (!/^https?:\/\/[^/\s]/i.test(value) || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname && !url.username && !url.password);
  } catch {
    return false;
  }
}

// Normalize saved CMS links from the retired domain without altering external links.
function migratedPortfolioLink(value: string | undefined) {
  if (!value) return undefined;
  if (value === "tps://www.roman-shrestha.info/") return `${SITE_URL}/`;
  if (!validProjectLink(value)) return undefined;
  const url = new URL(value);
  if (["roman-shrestha.info", "www.roman-shrestha.info"].includes(url.hostname)) {
    return `${SITE_URL}${url.pathname}${url.search}${url.hash}`;
  }
  return value;
}

export function publicLinks(links: Project["links"]) {
  const live = migratedPortfolioLink(links.live);
  const code = migratedPortfolioLink(links.code);
  return {
    ...(live && { live }),
    ...(code && { code }),
  };
}

export function studySections(study: Project["caseStudy"]) {
  // Older records contain plain paragraphs with no individual titles.
  return study.sections.map((body, index) => ({
    title: study.headings?.[index]?.trim() || "",
    body,
  }));
}
