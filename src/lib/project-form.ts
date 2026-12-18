import { z } from "zod";
import { demos, stages, validProjectLink } from "./project-content";

const text = z.string().trim().min(1);
const link = z.string().trim().refine(value => !value || validProjectLink(value), "Use a complete http:// or https:// link.");
const image = text.refine(value => /^\/(?![\/\\])/.test(value) || validProjectLink(value), "Choose a project image.");

const study = z.object({
  sections: z.array(z.object({ title: z.string().trim(), body: text })).min(1),
  demo: z.union([z.literal(""), z.literal("none"), z.enum(Object.keys(demos))]),
  stage: z.union([z.literal(""), z.enum(stages)]),
  gallery: z.array(z.object({ kind: z.enum(["Screenshot", "Architecture"]), caption: text, url: image })),
  metrics: z.array(z.object({ result: text, evidence: text })),
});

const fields = z.object({
  id: text, name: text, slug: text.regex(/^[a-z0-9-]+$/), issue: text, dek: text,
  image, tags: text, role: text, focus: text, format: text,
  kicker: text, headline: text,
  liveUrl: link, codeUrl: link, status: z.enum(["draft", "published"]),
  displayOrder: z.coerce.number().int().min(0),
});

export function projectPayload(form: FormData) {
  const p = fields.parse(Object.fromEntries(form));
  const content = study.parse(JSON.parse(String(form.get("study"))));
  return {
    id: p.id, name: p.name, slug: p.slug, issue: p.issue, dek: p.dek, image: p.image,
    tags: p.tags.split(",").map(item => item.trim()).filter(Boolean),
    links: { ...(p.liveUrl && { live: p.liveUrl }), ...(p.codeUrl && { code: p.codeUrl }) },
    facts: [{ label: "Role", value: p.role }, { label: "Focus", value: p.focus }, { label: "Format", value: p.format }],
    case_study: {
      kicker: p.kicker, headline: p.headline,
      sections: content.sections.map(s => s.body), headings: content.sections.map(s => s.title),
      gallery: content.gallery, metrics: content.metrics,
      demo: content.demo || undefined, stage: content.stage || undefined,
    },
    status: p.status, featured: form.get("featured") === "on", display_order: p.displayOrder,
  };
}
