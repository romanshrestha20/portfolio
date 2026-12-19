import { z } from "zod";

export const developmentStages = ["Planning", "In development", "Testing", "Maintenance", "Paused"] as const;
const entry = (max: number) => z.string().trim().min(1).max(max);
const list = (max: number) => z.array(entry(max)).max(12);

export const updateFields = z.object({
  project_id: entry(200),
  phase: entry(100),
  development_status: z.enum(developmentStages),
  summary: entry(480),
  achievements: list(180),
  technologies: list(40),
  next_milestone: z.string().trim().max(200),
  show_preview: z.boolean(),
  show_case_study: z.boolean(),
});

export const updateRecord = updateFields.extend({
  id: z.uuid(),
  updated_at: z.iso.datetime({ offset: true }),
  publication_status: z.enum(["draft", "published", "archived"]),
  published_at: z.iso.datetime({ offset: true }).nullable(),
});

export type UpdateFields = z.infer<typeof updateFields>;
export type DevelopmentUpdate = z.infer<typeof updateRecord>;

export function splitEntries(value: string, separator: string) {
  return value.split(separator).map(item => item.trim()).filter(Boolean);
}
