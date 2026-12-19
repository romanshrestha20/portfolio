import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPublishedProjects } from "@/lib/projects";
import { demoFor } from "@/lib/project-content";
import { updateRecord } from "@/lib/development-update-form";
import DevelopmentUpdateEditor from "@/components/admin/DevelopmentUpdateEditor";

const path = "/admin/currently-building";

export default async function DevelopmentPage({ searchParams }: {
  searchParams: Promise<{ draft?: string; copy?: string; done?: string; saved?: string }>;
}) {
  if (!await getAdminUser()) redirect("/admin/login");
  const db = createSupabaseAdminClient();
  if (!db) redirect("/admin/login");
  const [query, projects, response] = await Promise.all([
    searchParams, getPublishedProjects(),
    db.from("development_updates").select("*").order("updated_at", { ascending: false }),
  ]);
  const records = updateRecord.array().safeParse(response.data);
  if (response.error || !records.success) {
    return <p role="alert">Could not load updates. Check the development_updates migration and database connection.</p>;
  }
  const options = projects.map(p => ({ id: p.id, name: p.name, slug: p.slug ?? p.id, demo: demoFor(p) }));
  const live = records.data.find(r => r.publication_status === "published");
  const source = records.data.find(r => r.id === (query.draft ?? query.copy));
  const editing = Boolean(query.draft && source?.publication_status === "draft");
  const stale = (query.draft && !editing) || (query.copy && !source);
  const title = (id: string) => options.find(p => p.id === id)?.name ?? "Project unavailable";

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <p className="admin-kicker">Homepage / Active signal</p>
        <h1 className="admin-title mt-4">Currently building</h1>
        <p className="admin-subtitle">One update can appear after the hero. Saved drafts stay private.</p>
      </header>
      {query.done === "publish" && <p role="status">Update published.</p>}
      {query.done === "unpublish" && <p role="status">Update archived. The homepage section is hidden.</p>}
      {live && <div className="rounded-xl border border-signal-line p-5">
        <p className="signal-kicker">{options.some(p => p.id === live.project_id) ? "Published" : "Hidden until project is published"}</p>
        <p className="my-2 break-words">{title(live.project_id)} · {live.phase}</p>
        <Link className="underline" href={path + "?copy=" + live.id}>Edit as a new draft</Link>
      </div>}
      {stale ? <p role="alert">That revision is no longer available for editing. <Link className="underline" href={path}>Start again</Link></p> : (
        <DevelopmentUpdateEditor key={[source?.id, source?.updated_at, editing].join("-")}
          projects={options} source={source} editing={editing} saved={query.saved === "1"} liveId={live?.id ?? null} />
      )}
      <section>
        <h2 className="admin-section-title">Drafts and history</h2>
        <Link className="signal-button my-4" href={path}>New update</Link>
        {records.data.filter(r => r.publication_status !== "published").map(row => {
          const draft = row.publication_status === "draft";
          return <div key={row.id} className="flex flex-wrap items-center justify-between gap-4 border-t border-signal-line py-4">
            <div className="min-w-0 break-words">
              <p>{title(row.project_id)} · {row.phase}</p>
              <p className="text-sm text-signal-muted">{draft ? "Draft" : "Archived"} · {new Date(row.updated_at).toLocaleString("en-GB", { timeZone: "Europe/Helsinki" })}</p>
            </div>
            <Link className="underline" href={path + (draft ? "?draft=" : "?copy=") + row.id}>{draft ? "Open draft" : "Copy to new draft"}</Link>
          </div>;
        })}
      </section>
    </div>
  );
}
