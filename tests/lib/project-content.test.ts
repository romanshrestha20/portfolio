import { expect, it } from "vitest";
import { projects } from "@/data/projects";
import { demoFor, projectGroups, publicLinks, studySections } from "@/lib/project-content";
import { projectPayload } from "@/lib/project-form";

it("orders all featured projects and excludes drafts from both groups", () => {
  const { featured, archive } = projectGroups([...projects, { ...projects[0], id: "hidden", status: "draft" }]);
  expect(featured.map(p => p.id)).toEqual(["jobpilot", "community-help-platform", "clean-sync", "restaurant-platform"]);
  expect(archive).toHaveLength(projects.length - 4);
  expect(projectGroups(projects.map(p => ({ ...p, featured: false }))).featured).toEqual([]);
});

it("respects explicit demo choices and matches legacy portfolio slugs", () => {
  const project = { ...projects[0], slug: "roman-shrestha-portfolio" };
  expect(demoFor(project)).toBe("portfolio-cms");
  expect(demoFor({ ...project, caseStudy: { ...project.caseStudy, demo: "none" } })).toBeNull();
  expect(demoFor({ ...project, caseStudy: { ...project.caseStudy, demo: "clean-sync" } })).toBe("clean-sync");
});

it("repairs only the known broken URL and omits other invalid links", () => {
  expect(publicLinks({ live: "tps://www.roman-shrestha.info/", code: "javascript:alert(1)" }))
    .toEqual({ live: "https://romanshrestha.info.np/" });
  expect(publicLinks({ live: "tps://other.test" })).toEqual({});
});

it.each(["http://roman-shrestha.info", "https://www.roman-shrestha.info"])("migrates saved links from %s", origin => {
  expect(publicLinks({ live: origin + "/projects/example?ref=portfolio#details", code: "https://github.com/example" }))
    .toEqual({ live: "https://romanshrestha.info.np/projects/example?ref=portfolio#details", code: "https://github.com/example" });
  expect(publicLinks({ live: "https://roman-shrestha.info.example.com/" }))
    .toEqual({ live: "https://roman-shrestha.info.example.com/" });
});

const study = {
  demo: "jobpilot", stage: "Testing", gallery: [{ url: "/sample.png", caption: "Data flow", kind: "Architecture" }],
  metrics: [{ result: "Three checks passed", evidence: "Test fixture" }],
  sections: [{ title: "Architecture", body: "Line one\nLine two" }],
};
function form() {
  const f = new FormData();
  for (const key of ["name", "id", "slug", "issue", "dek", "role", "focus", "format", "kicker", "headline", "tags"]) f.set(key, "test");
  Object.entries({ image: "/sample.png", liveUrl: "", codeUrl: "https://example.com", displayOrder: "4", status: "draft",
    featured: "on", study: JSON.stringify(study) }).forEach(([key, value]) => f.set(key, value));
  return f;
}

it("round-trips headings, multiline text, diagrams, results and preview settings", () => {
  const row = projectPayload(form());
  expect(row).toMatchObject({ featured: true, display_order: 4, status: "draft", case_study: { demo: study.demo, gallery: study.gallery, metrics: study.metrics } });
  expect(studySections(row.case_study)).toEqual(study.sections);
  expect(studySections({ ...row.case_study, headings: undefined })[0].body).toBe(study.sections[0].body);
});

it.each(["tps://www.roman-shrestha.info/", "https://", "javascript:alert(1)", "//example.com", "https://user:pass@example.com"])("rejects %s on save", url => {
  const f = form();
  f.set("liveUrl", url);
  expect(() => projectPayload(f)).toThrow();
});

it("saves a legacy portfolio link using the new origin", () => {
  const f = form();
  f.set("liveUrl", "https://www.roman-shrestha.info/");
  expect(projectPayload(f).links.live).toBe("https://romanshrestha.info.np/");
});

it("rejects incomplete evidence and unregistered demos", () => {
  for (const patch of [{ metrics: [{ result: "100%", evidence: "" }] }, { demo: "external" }]) {
    const f = form();
    f.set("study", JSON.stringify({ ...study, ...patch }));
    expect(() => projectPayload(f)).toThrow();
  }
});
