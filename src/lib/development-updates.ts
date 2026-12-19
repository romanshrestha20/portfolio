import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { updateRecord } from "./development-update-form";

export async function getPublishedUpdate() {
  const db = createSupabaseAdminClient();
  if (!db) return null;
  try {
    const { data, error } = await db.from("development_updates")
      .select("*, projects!inner(status)")
      .eq("publication_status", "published")
      .eq("projects.status", "published").maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const update = updateRecord.parse(data);
    return update.publication_status === "published" && update.published_at ? update : null;
  } catch {
    console.error("Could not load the published development update.");
    return null;
  }
}
