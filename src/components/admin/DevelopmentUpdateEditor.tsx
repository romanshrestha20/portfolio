"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import CurrentlyBuilding, { type BuildingProject } from "@/components/home/CurrentlyBuilding";
import { changeDevelopmentUpdate } from "@/app/admin/development-actions";
import { developmentStages, splitEntries, updateFields, type DevelopmentUpdate } from "@/lib/development-update-form";

export default function DevelopmentUpdateEditor({ projects, source, liveId, editing, saved }: {
  projects: BuildingProject[];
  source?: DevelopmentUpdate;
  liveId: string | null;
  editing: boolean;
  saved: boolean;
}) {
  const [error, dispatch, pending] = useActionState(changeDevelopmentUpdate, "");
  const [values, setValues] = useState({
    project_id: source?.project_id ?? projects.find(p => p.slug === "jobpilot")?.id ?? projects[0]?.id ?? "",
    phase: source?.phase ?? "",
    development_status: source?.development_status ?? "In development",
    summary: source?.summary ?? "",
    achievements: source?.achievements.join("\n") ?? "",
    technologies: source?.technologies.join(", ") ?? "",
    next_milestone: source?.next_milestone ?? "",
    show_preview: source?.show_preview ?? true,
    show_case_study: source?.show_case_study ?? true,
  });
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const draft = editing && source ? { id: source.id, updated_at: source.updated_at } : null;
  const project = projects.find(p => p.id === values.project_id);
  const parsed = updateFields.safeParse({
    ...values, achievements: splitEntries(values.achievements, "\n"), technologies: splitEntries(values.technologies, ","),
  });

  function change(patch: Partial<typeof values>) {
    setValues(current => ({ ...current, ...patch }));
    setDirty(true);
  }

  return (
    <div className="space-y-5">
      {liveId && <button className="signal-button" disabled={pending} onClick={() => {
        if (window.confirm("Archive the live update and hide this section? Unsaved edits will be lost.")) {
          startTransition(() => dispatch({ intent: "unpublish", live: liveId }));
        }
      }}>Unpublish current update</button>}
      {error && <p role="alert">{error}</p>}
      {!projects.length ? <p><Link className="underline" href="/admin/projects">Publish a project</Link> before creating an update.</p> : <>
        <h2 className="admin-section-title">{draft ? "Edit draft" : source ? "New draft from revision" : "New update"}</h2>
        {draft && saved && !dirty && <p role="status">Draft saved. Review the preview to publish.</p>}
        <form onSubmit={event => {
          event.preventDefault();
          if (parsed.success && project) startTransition(() => dispatch({ intent: "save", fields: parsed.data, draft }));
        }}>
          <fieldset className="admin-form-grid" disabled={pending}>
            <label className="signal-label grid gap-2">Published project
              <select className="signal-control" value={values.project_id} onChange={e => change({ project_id: e.target.value })}>
                {!project && <option value={values.project_id} disabled>Choose a published project</option>}
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="signal-label grid gap-2">Development status
              <select className="signal-control" value={values.development_status}
                onChange={e => change({ development_status: e.target.value as typeof values.development_status })}>
                {developmentStages.map(stage => <option key={stage}>{stage}</option>)}
              </select>
            </label>
            <label className="signal-label grid gap-2 sm:col-span-2">Current phase
              <input required maxLength={100} className="signal-control" value={values.phase} onChange={e => change({ phase: e.target.value })} />
            </label>
            <label className="signal-label grid gap-2 sm:col-span-2">Summary
              <textarea required maxLength={480} rows={3} className="signal-control" value={values.summary} onChange={e => change({ summary: e.target.value })} />
            </label>
            <label className="signal-label grid gap-2 sm:col-span-2">Recent achievements (one per line, up to 12)
              <textarea rows={4} className="signal-control" value={values.achievements} onChange={e => change({ achievements: e.target.value })} />
            </label>
            <label className="signal-label grid gap-2 sm:col-span-2">Technologies (comma separated, up to 12)
              <input className="signal-control" value={values.technologies} onChange={e => change({ technologies: e.target.value })} />
            </label>
            <label className="signal-label grid gap-2 sm:col-span-2">Next milestone (optional)
              <input maxLength={200} className="signal-control" value={values.next_milestone} onChange={e => change({ next_milestone: e.target.value })} />
            </label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={values.show_preview}
              onChange={e => change({ show_preview: e.target.checked })} />Show demo when available</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={values.show_case_study}
              onChange={e => change({ show_case_study: e.target.checked })} />Show case study</label>
            {!parsed.success && dirty && <p role="status" className="sm:col-span-2">
              Check {parsed.error.issues[0].path.join(" ")}. {parsed.error.issues[0].message}
            </p>}
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button disabled={!parsed.success || !project} className="signal-button signal-button-primary">Save draft</button>
              <button type="button" className="signal-button" disabled={!parsed.success || !project} aria-expanded={preview}
                onClick={() => setPreview(!preview)}>{preview ? "Hide preview" : "Preview update"}</button>
            </div>
          </fieldset>
        </form>
        {preview && parsed.success && project && <>
          <CurrentlyBuilding project={project} update={parsed.data} />
          {draft && !dirty ? <button className="signal-button signal-button-primary" disabled={pending} onClick={() => {
            if (!liveId || window.confirm("Publish this draft and archive the current update?")) {
              startTransition(() => dispatch({ intent: "publish", draft, live: liveId }));
            }
          }}>{liveId ? "Replace published update" : "Publish update"}</button> : <p>Save your changes before publishing.</p>}
        </>}
      </>}
    </div>
  );
}
