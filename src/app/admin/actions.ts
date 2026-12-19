"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findImportedProject, sourceSchema } from "@/lib/github-import";
import { projectPayload } from "@/lib/project-form";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { projects as fallbackProjects } from "@/data/projects";
import type { PersonalDetails } from "@/types/site-settings";

const text = z.string().trim().min(1);
const webUrl = z.string().trim().url().max(300).refine((value) => {
  const protocol = new URL(value).protocol;
  return protocol === "http:" || protocol === "https:";
}, "Use an http or https URL");
export type SaveProjectState = { status: "idle" | "success" | "error"; message?: string };
export type SavePersonalDetailsState = { status: "idle" | "success" | "error"; message?: string };
export type RestorePersonalDetailsState = { status: "idle" | "success" | "error"; message?: string };

const personalDetailsSchema = z.object({
  name: text.max(80),
  role: text.max(100),
  location: text.max(100),
  availability: text.max(120),
  heroIntro: text.max(320),
  aboutIntro: text.max(500),
  aboutBody: text.max(1200),
  study: text.max(160),
  focus: text.max(160),
  outsideCode: text.max(200),
  email: z.string().trim().email().max(160),
  linkedinUrl: webUrl,
  githubUrl: webUrl,
  coordinates: text.max(100),
  contactPrompt: text.max(240),
  responseTime: text.max(300),
  footerNote: text.max(120),
});

export async function savePersonalDetails(
  _previousState: SavePersonalDetailsState,
  formData: FormData
): Promise<SavePersonalDetailsState> {
  try {
    await requireAdmin();
    const details = personalDetailsSchema.parse(Object.fromEntries(formData)) as PersonalDetails;
    const db = createSupabaseAdminClient();
    if (!db) return { status: "error", message: "Supabase is not configured." };

    const { data: current, error: settingsError } = await db.from("site_settings").select("content").eq("id", "main").maybeSingle();
    if (settingsError) return { status: "error", message: "Could not read the current site settings." };
    const content = current?.content && typeof current.content === "object" && !Array.isArray(current.content)
      ? current.content as Record<string, unknown>
      : {};
    const { error } = await db.from("site_settings").upsert({
      id: "main",
      content: { ...content, personalDetails: details, personalCopyVersion: 1 },
      updated_at: new Date().toISOString(),
    });
    if (error) return { status: "error", message: error.message };

    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { status: "success", message: "Personal details published." };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { status: "error", message: "Check every field and enter valid email and profile URLs." };
    }
    return { status: "error", message: error instanceof Error ? error.message : "Personal details could not be saved." };
  }
}

export async function restorePersonalDetails(
  _previousState: RestorePersonalDetailsState,
  formData: FormData
): Promise<RestorePersonalDetailsState> {
  try {
    await requireAdmin();
    const versionId = z.string().uuid().parse(formData.get("versionId"));
    const db = createSupabaseAdminClient();
    if (!db) return { status: "error", message: "Supabase is not configured." };

    const [{ data: version, error: versionError }, { data: current, error: settingsError }] = await Promise.all([
      db.from("personal_details_history").select("details").eq("id", versionId).maybeSingle(),
      db.from("site_settings").select("content").eq("id", "main").maybeSingle(),
    ]);
    if (versionError || !version) {
      return { status: "error", message: versionError?.message ?? "That version no longer exists." };
    }

    const details = personalDetailsSchema.parse(version.details) as PersonalDetails;
    if (settingsError) return { status: "error", message: "Could not read the current site settings." };
    const content = current?.content && typeof current.content === "object" && !Array.isArray(current.content)
      ? current.content as Record<string, unknown>
      : {};
    const { error } = await db.from("site_settings").upsert({
      id: "main",
      content: { ...content, personalDetails: details, personalCopyVersion: 1 },
      updated_at: new Date().toISOString(),
    });
    if (error) return { status: "error", message: error.message };

    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { status: "success", message: "Version restored and published as a new revision." };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "The version could not be restored." };
  }
}

export async function saveProject(_previousState: SaveProjectState, formData: FormData): Promise<SaveProjectState> {
  try {
    await requireAdmin();
    const payload = { ...projectPayload(formData), updated_at: new Date().toISOString() };
    const db = createSupabaseAdminClient();
    if (!db) return { status: "error", message: "Supabase is not configured." };
    const existingId = formData.get("existingId");
    if (existingId && existingId !== payload.id) return { status: "error", message: "Project IDs cannot change." };
    if (formData.has("githubSource")) {
      if (existingId) return { status: "error", message: "Imports must start as new drafts." };
      const source = sourceSchema.parse(JSON.parse(String(formData.get("githubSource"))));
      const match = await findImportedProject(source, payload.slug);
      if (match?.duplicate) return { status: "error", message: "This repository already has a project." };
      Object.assign(payload, { status: "draft", github_repository_id: source.repositoryId, imported_commit_sha: source.sha });
    }
    const { error } = existingId
      ? await db.from("projects").update(payload).eq("id", payload.id).select("id").single()
      : await db.from("projects").insert(payload);
    if (error?.code === "23505") return { status: "error", message: "Repository, project ID or slug already in use." };
    if (error) return { status: "error", message: error.message };
    revalidatePath("/"); revalidatePath("/admin/projects");
    return { status: "success" };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return { status: "error", message: `Check ${issue.path.join(" / ")}. ${issue.message}` };
    }
    return { status: "error", message: error instanceof Error ? error.message : "The project could not be saved." };
  }
}

export async function deleteProject(formData: FormData) {
  await requireAdmin();
  const id = text.parse(formData.get("id"));
  const db = createSupabaseAdminClient();
  if (!db) throw new Error("Supabase is not configured");
  const { error } = await db.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/"); revalidatePath("/admin/projects");
}

export async function markMessageRead(formData: FormData) {
  await requireAdmin();
  const id = text.parse(formData.get("id"));
  const db = createSupabaseAdminClient();
  if (!db) throw new Error("Supabase is not configured");
  const { error } = await db.from("messages").update({ read: true }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

export async function markAllMessagesRead() {
  await requireAdmin();
  const db = createSupabaseAdminClient();
  if (!db) throw new Error("Supabase is not configured");
  const { error } = await db.from("messages").update({ read: true }).eq("read", false);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const db = createSupabaseAdminClient();
  if (!db) throw new Error("Supabase is not configured");
  const { error } = await db.from("messages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

export async function clearMessages() {
  await requireAdmin();
  const db = createSupabaseAdminClient();
  if (!db) throw new Error("Supabase is not configured");
  const { error } = await db.from("messages").delete().not("id", "is", null);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

export async function signOut() {
  const client = await createSupabaseServerClient();
  await client?.auth.signOut();
  redirect("/admin/login");
}

export async function seedProjects() {
  await requireAdmin();
  const db = createSupabaseAdminClient();
  if (!db) throw new Error("Supabase is not configured");
  const rows = fallbackProjects.map((project, index) => ({
    id: project.id, name: project.name, slug: project.id, issue: project.issue, dek: project.dek,
    image: project.image, tags: project.tags, links: project.links, facts: project.facts,
    case_study: project.caseStudy, featured: project.featured ?? false, status: "draft", display_order: project.displayOrder ?? index,
  }));
  const { error } = await db.from("projects").insert(rows);
  if (error) throw new Error(error.message);
  revalidatePath("/"); revalidatePath("/admin"); revalidatePath("/admin/projects");
}
