"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { updateFields } from "@/lib/development-update-form";

const path = "/admin/currently-building";
const revision = z.object({ id: z.uuid(), updated_at: z.iso.datetime({ offset: true }) });
const command = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("save"), fields: updateFields, draft: revision.nullable() }),
  z.object({ intent: z.literal("publish"), draft: revision, live: z.uuid().nullable() }),
  z.object({ intent: z.literal("unpublish"), live: z.uuid() }),
]);

export async function changeDevelopmentUpdate(_previous: string, input: unknown): Promise<string> {
  await requireAdmin();
  const result = command.safeParse(input);
  if (!result.success) return "Check the update fields and refresh if this draft has changed.";
  const db = createSupabaseAdminClient();
  if (!db) return "Supabase is not configured.";
  const change = result.data;
  let destination = path;
  try {
    if (change.intent === "save") {
      const { fields, draft } = change;
      const { data: project, error: projectError } = await db.from("projects").select("id")
        .eq("id", fields.project_id).eq("status", "published").maybeSingle();
      if (projectError || !project) return "Choose an existing published project.";
      const table = db.from("development_updates");
      const write = draft
        ? table.update(fields).eq("id", draft.id).eq("publication_status", "draft").eq("updated_at", draft.updated_at)
        : table.insert(fields);
      const { data, error } = await write.select("id").maybeSingle();
      if (error) return "Could not save this draft. Check the database setup and retry.";
      if (!data) return "This draft has changed. Reload before editing again.";
      destination += "?draft=" + data.id + "&saved=1";
    } else {
      const draft = change.intent === "publish" ? change.draft : null;
      const { error } = await db.rpc("publish_development_update", {
        draft_id: draft?.id ?? null,
        reviewed_at: draft?.updated_at ?? null,
        expected_live_id: change.live,
      });
      if (error) return error.code === "P0001"
        ? "The live update, draft or project changed. Reload and review before continuing."
        : "Could not change publication. Check the database setup and retry.";
      revalidatePath("/");
      destination += "?done=" + change.intent;
    }
  } catch {
    return "Could not confirm the change. Reload to check the current status.";
  }
  revalidatePath(path);
  redirect(destination);
}
