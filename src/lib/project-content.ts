import type { Project } from "@/types/project";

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

export function publicLinks(links: Project["links"]) {
  const live = links.live === "tps://www.roman-shrestha.info/" ? "https://www.roman-shrestha.info/" : links.live;
  return {
    ...(live && validProjectLink(live) && { live }),
    ...(links.code && validProjectLink(links.code) && { code: links.code }),
  };
}

export function studySections(study: Project["caseStudy"]) {
  // Older records contain plain paragraphs with no individual titles.
  return study.sections.map((body, index) => ({
    title: study.headings?.[index]?.trim() || "",
    body,
  }));
}
