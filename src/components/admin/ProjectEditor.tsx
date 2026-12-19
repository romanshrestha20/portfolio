"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, RotateCcw, X } from "lucide-react";
import { projects as starters } from "@/data/projects";
import type { Project } from "@/types/project";
import type { MediaAsset } from "@/types/media";
import { saveProject, type SaveProjectState } from "@/app/admin/actions";
import StudyContent from "@/components/projects/StudyContent";
import { demos, stages, studySections } from "@/lib/project-content";
import MediaPicker from "@/components/admin/MediaPicker";

import GitHubImport from "./GitHubImport";
import type { Source } from "@/lib/github-import";

const DRAFT_KEY = "portfolio:new-project-draft:v1";

type ProjectDraft = {
  source?: Source;
  name: string;
  id: string;
  slug: string;
  issue: string;
  dek: string;
  image: string;
  tags: string;
  role: string;
  focus: string;
  format: string;
  kicker: string;
  headline: string;
  sections: { title: string; body: string }[];
  gallery: NonNullable<Project["caseStudy"]["gallery"]>;
  metrics: NonNullable<Project["caseStudy"]["metrics"]>;
  demo: string;
  stage: string;
  liveUrl: string;
  codeUrl: string;
  status: "draft" | "published";
  displayOrder: string;
  featured: boolean;
  updatedAt: string;
};

const initialSaveState: SaveProjectState = { status: "idle" };

function createInitialDraft(project?: Project): ProjectDraft {
  const facts = Object.fromEntries((project?.facts ?? []).map((fact) => [fact.label.toLowerCase(), fact.value]));
  return {
    name: project?.name ?? "",
    id: project?.id ?? "",
    slug: project?.slug ?? project?.id ?? "",
    issue: project?.issue ?? "01",
    dek: project?.dek ?? "",
    image: project?.image ?? "",
    tags: project?.tags.join(", ") ?? "",
    role: facts.role ?? "",
    focus: facts.focus ?? "",
    format: facts.format ?? "",
    kicker: project?.caseStudy.kicker ?? "",
    headline: project?.caseStudy.headline ?? "",
    sections: project ? studySections(project.caseStudy) : [{ title: "Problem", body: "" }],
    gallery: project?.caseStudy.gallery ?? [],
    metrics: project?.caseStudy.metrics ?? [],
    demo: project?.caseStudy.demo ?? "",
    stage: project?.caseStudy.stage ?? "",
    liveUrl: project?.links.live ?? "",
    codeUrl: project?.links.code ?? "",
    status: project?.status ?? "draft",
    displayOrder: String(project?.displayOrder ?? 0),
    featured: project?.featured ?? false,
    updatedAt: new Date().toISOString(),
  };
}

function readDraft(fallback: ProjectDraft, key = DRAFT_KEY): ProjectDraft | null {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<ProjectDraft>;
    if (!parsed || typeof parsed !== "object") return null;
    const oldSections: unknown = parsed.sections;
    return {
      ...fallback,
      ...parsed,
      sections: typeof oldSections === "string"
        ? oldSections.split("\n").map(body => ({ title: "", body }))
        : parsed.sections ?? fallback.sections,
      status: parsed.status === "published" ? "published" : "draft",
      featured: Boolean(parsed.featured),
    };
  } catch {
    return null;
  }
}

export default function ProjectEditor({ project, mediaAssets, mediaError }: {
  project?: Project;
  mediaAssets: MediaAsset[];
  mediaError?: string | null;
}) {
  const router = useRouter();
  const preview = useRef<HTMLDialogElement>(null);
  const isNewProject = !project;
  const defaults = createInitialDraft(project);
  const [draft, setDraft] = useState<ProjectDraft>(defaults);
  const [hydrated, setHydrated] = useState(!isNewProject);
  const [autosaveEnabled, setAutosaveEnabled] = useState(false);
  const [restored, setRestored] = useState(false);
  const [saveState, formAction, saving] = useActionState(saveProject, initialSaveState);

  useEffect(() => {
    if (!isNewProject) return;
    const saved = readDraft(defaults);
    if (saved) {
      setDraft(saved);
      setRestored(true);
      setAutosaveEnabled(true);
    }
    setHydrated(true);
    // The defaults are fixed for the lifetime of this editor instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNewProject]);

  const draftKey = draft.source ? DRAFT_KEY + ":" + draft.source.repositoryId : DRAFT_KEY;

  useEffect(() => {
    if (!isNewProject || !hydrated || !autosaveEnabled || saveState.status === "success") return;
    const flush = () => {
      try { localStorage.setItem(draftKey, JSON.stringify(draft)); } catch { /* Keep editing in memory. */ }
    };
    const timer = window.setTimeout(flush, 350);
    window.addEventListener("pagehide", flush);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", flush);
    };
  }, [autosaveEnabled, draft, draftKey, hydrated, isNewProject, saveState.status]);

  useEffect(() => {
    if (saveState.status !== "success") return;
    if (isNewProject) {
      try { localStorage.removeItem(draftKey); } catch { /* Continue to the saved project list. */ }
    }
    router.push("/admin/projects?saved=1");
    router.refresh();
  }, [draftKey, isNewProject, router, saveState.status]);

  function switchDraft(next: ProjectDraft) {
    if (autosaveEnabled) {
      try { localStorage.setItem(draftKey, JSON.stringify(draft)); }
      catch { window.alert("Browser storage unavailable. Save your current draft before switching."); return; }
    }
    const saved = readDraft(defaults, next.source ? DRAFT_KEY + ":" + next.source.repositoryId : DRAFT_KEY);
    setDraft(saved ?? next);
    setRestored(Boolean(saved));
    setAutosaveEnabled(Boolean(saved || next.source));
  }

  function update<K extends keyof ProjectDraft>(field: K, value: ProjectDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value, updatedAt: new Date().toISOString() }));
    if (isNewProject) setAutosaveEnabled(true);
  }

  function discardDraft() {
    if (!window.confirm("Discard this unsaved project draft and reset every field?")) return;
    try { localStorage.removeItem(draftKey); } catch { /* The in-memory draft can still be reset. */ }
    const manual = draft.source && readDraft(defaults);
    setDraft(manual || defaults);
    setAutosaveEnabled(Boolean(manual));
    setRestored(Boolean(manual));
  }

  return (
    <>
    {isNewProject && hydrated && !saving && !draft.source && <GitHubImport apply={(source, { intro, ...values }) => {
      const next = createInitialDraft();
      for (const [field, value] of Object.entries(values)) {
        if (value !== undefined) Object.assign(next, { [field]: value });
      }
      if (intro) next.sections = [{ title: "Overview", body: intro }];
      switchDraft({ ...next, source, demo: "none" });
    }} />}
    {draft.source && <section className="mt-8 grid gap-3 text-sm">
      <p role="status" className="break-words">Imported from {draft.source.path} · {draft.source.sha.slice(0, 7)}. Check the issue, choose a cover and complete your facts and case study. Save as a draft before publishing.</p>
      <div className="flex flex-wrap gap-3">
        <button className="signal-button" disabled={saving} onClick={() => switchDraft(defaults)}>Return to manual draft</button>
        <button className="signal-button" disabled={saving} onClick={discardDraft}>Discard import</button>
      </div>
    </section>}
    <form action={formAction} className="mt-10 space-y-10">
      {draft.source && <input type="hidden" name="githubSource" value={JSON.stringify(draft.source)} />}
      {project && <input type="hidden" name="existingId" value={project.id} />}
      {isNewProject && hydrated && !draft.name && !draft.id && !autosaveEnabled && (
        <div className="flex flex-wrap gap-3">
          {starters.filter(p => ["jobpilot", "restaurant-platform"].includes(p.id)).map(starter => (
            <button type="button" className="signal-button" key={starter.id} onClick={() => {
              setDraft(createInitialDraft({ ...starter, status: "draft" }));
              setAutosaveEnabled(true);
            }}>Start with {starter.name}</button>
          ))}
        </div>
      )}
      {isNewProject && restored && (
        <div className="admin-notice-success flex flex-col gap-4 border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between" role="status">
          <span className="flex items-center gap-2"><RotateCcw className="h-4 w-4" />Unsaved project draft restored from this browser.</span>
          <div className="flex items-center gap-3">
            <button type="button" onClick={discardDraft} className="text-[10px] font-bold uppercase tracking-[.12em] hover:text-white">Discard draft</button>
            <button type="button" onClick={() => setRestored(false)} aria-label="Dismiss draft notice"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {saveState.status === "error" && (
        <div className="border border-red-400/30 bg-red-400/5 px-4 py-3 text-sm text-red-200" role="alert">{saveState.message}</div>
      )}

      <section><h2 className="admin-section-title">Project identity</h2><div className="admin-form-grid">
        <label className="signal-label flex flex-col gap-2">Name<input className="signal-control" name="name" value={draft.name} onChange={(event) => update("name", event.target.value)} required /></label>
        <label className="signal-label flex flex-col gap-2">ID<input className="signal-control" name="id" readOnly={Boolean(project)} value={draft.id} onChange={(event) => update("id", event.target.value)} required /></label>
        <label className="signal-label flex flex-col gap-2">Slug<input className="signal-control" name="slug" value={draft.slug} onChange={(event) => update("slug", event.target.value)} pattern="[a-z0-9-]+" required /></label>
        <label className="signal-label flex flex-col gap-2">Issue<input className="signal-control" name="issue" value={draft.issue} onChange={(event) => update("issue", event.target.value)} required /></label>
        <label className="signal-label flex flex-col gap-2 sm:col-span-2">Summary<textarea className="signal-control min-h-24" name="dek" value={draft.dek} onChange={(event) => update("dek", event.target.value)} required /></label>
        <MediaPicker assets={mediaAssets} selectedUrl={draft.image} onSelect={(url) => update("image", url)} libraryError={mediaError} />
        <label className="signal-label flex flex-col gap-2 sm:col-span-2">Tags, comma separated<input className="signal-control" name="tags" value={draft.tags} onChange={(event) => update("tags", event.target.value)} required /></label>
      </div></section>
      <section><h2 className="admin-section-title">Project facts</h2><div className="admin-form-grid">
        <label className="signal-label flex flex-col gap-2">Role<input className="signal-control" name="role" value={draft.role} onChange={(event) => update("role", event.target.value)} required /></label>
        <label className="signal-label flex flex-col gap-2">Focus<input className="signal-control" name="focus" value={draft.focus} onChange={(event) => update("focus", event.target.value)} required /></label>
        <label className="signal-label flex flex-col gap-2 sm:col-span-2">Format<input className="signal-control" name="format" value={draft.format} onChange={(event) => update("format", event.target.value)} required /></label>
      </div></section>
      <section><h2 className="admin-section-title">Case study</h2><div className="admin-form-grid">
        <label className="signal-label flex flex-col gap-2">Kicker<input className="signal-control" name="kicker" value={draft.kicker} onChange={(event) => update("kicker", event.target.value)} required /></label>
        <label className="signal-label flex flex-col gap-2">Headline<input className="signal-control" name="headline" value={draft.headline} onChange={(event) => update("headline", event.target.value)} required /></label>
        <label className="signal-label grid gap-2">Development status
          <select className="signal-control" value={draft.stage} onChange={e => update("stage", e.target.value)}>
            <option value="">Hide status</option>
            {stages.map(stage => <option key={stage}>{stage}</option>)}
          </select>
        </label>
        <label className="signal-label grid gap-2">Interactive preview
          <select className="signal-control" value={draft.demo} onChange={e => update("demo", e.target.value)}>
            <option value="">Match project slug</option><option value="none">No preview</option>
            {Object.entries(demos).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>
      <input type="hidden" name="study" value={JSON.stringify({
        sections: draft.sections, gallery: draft.gallery, metrics: draft.metrics, stage: draft.stage, demo: draft.demo,
      })} />
      <datalist id="study-headings">
        {["Overview", "Problem", "My contribution", "Solution", "Architecture", "Key features", "Engineering decisions",
          "Challenges", "Testing", "Demonstration", "Lessons learned", "Next steps"].map(title => <option key={title} value={title} />)}
      </datalist>
      {draft.sections.map((section, i) => (
        <fieldset key={i} className="my-5 grid gap-3">
          <legend className="mb-2">Section {i + 1}</legend>
          <input className="signal-control" aria-label="Section heading" placeholder="Heading (optional)" list="study-headings"
            value={section.title} onChange={e => update("sections", draft.sections.map((s, j) => i === j ? { ...s, title: e.target.value } : s))} />
          <textarea className="signal-control min-h-32" aria-label="Section text" required value={section.body}
            onChange={e => update("sections", draft.sections.map((s, j) => i === j ? { ...s, body: e.target.value } : s))} />
          {draft.sections.length > 1 && <button type="button" className="justify-self-start underline" onClick={() => update("sections", draft.sections.filter((_, j) => i !== j))}>Remove section</button>}
        </fieldset>
      ))}
      <button type="button" className="signal-button" onClick={() => update("sections", [...draft.sections, { title: "", body: "" }])}>Add section</button>
      </section>
      <section className="space-y-4">
        <h2 className="admin-section-title">Screenshots and architecture</h2>
        {draft.gallery.map((item, i) => (
          <fieldset key={i} className="grid gap-3 border-b border-signal-line pb-5">
            <legend>Figure {i + 1}</legend>
            <select className="signal-control" aria-label="Figure type" value={item.kind}
              onChange={e => update("gallery", draft.gallery.map((f, j) => i === j ? { ...f, kind: e.target.value as typeof item.kind } : f))}>
              <option>Screenshot</option><option>Architecture</option>
            </select>
            <MediaPicker secondary label={item.kind} assets={mediaAssets} selectedUrl={item.url} libraryError={mediaError}
              onSelect={url => update("gallery", draft.gallery.map((f, j) => i === j ? { ...f, url } : f))} />
            <label className="grid gap-2">Describe this image
              <input required className="signal-control" value={item.caption}
                onChange={e => update("gallery", draft.gallery.map((f, j) => i === j ? { ...f, caption: e.target.value } : f))} />
            </label>
            <button type="button" className="justify-self-start underline" onClick={() => update("gallery", draft.gallery.filter((_, j) => i !== j))}>Remove figure</button>
          </fieldset>
        ))}
        <button type="button" className="signal-button" onClick={() => update("gallery", [...draft.gallery, { kind: "Screenshot", url: "", caption: "" }])}>Add figure</button>
      </section>
      <section className="space-y-4">
        <h2 className="admin-section-title">Verified results</h2>
        {draft.metrics.map((metric, i) => (
          <fieldset key={i} className="grid gap-3">
            <legend>Result {i + 1}</legend>
            <input required className="signal-control" aria-label="Measured result" placeholder="Measured result" value={metric.result}
              onChange={e => update("metrics", draft.metrics.map((m, j) => i === j ? { ...m, result: e.target.value } : m))} />
            <input required className="signal-control" aria-label="Public source and date" placeholder="Public source and date" value={metric.evidence}
              onChange={e => update("metrics", draft.metrics.map((m, j) => i === j ? { ...m, evidence: e.target.value } : m))} />
            <button type="button" className="justify-self-start underline" onClick={() => update("metrics", draft.metrics.filter((_, j) => i !== j))}>Remove result</button>
          </fieldset>
        ))}
        <button type="button" className="signal-button" onClick={() => update("metrics", [...draft.metrics, { result: "", evidence: "" }])}>Add result</button>
      </section>
      <dialog ref={preview} aria-label="Case study preview" className="m-auto max-h-[90dvh] w-[min(90vw,760px)] overflow-y-auto rounded-xl bg-signal-bg p-6 text-signal-text backdrop:bg-black/70">
        <button type="button" className="signal-button" onClick={() => preview.current?.close()}>Close preview</button>
        <p className="signal-kicker mt-6">{draft.kicker} · {draft.stage}</p>
        <h2 className="my-4 break-words text-3xl">{draft.name}</h2>
        <p>{draft.headline}</p>
        {draft.image && <img className="my-5 w-full" src={draft.image} alt={draft.name} />}
        <p className="mb-6">{draft.dek}</p>
        <StudyContent study={{ kicker: draft.kicker, headline: draft.headline, gallery: draft.gallery, metrics: draft.metrics,
          headings: draft.sections.map(s => s.title), sections: draft.sections.map(s => s.body) }} />
      </dialog>
      <section><h2 className="admin-section-title">Publishing</h2><div className="admin-form-grid">
        <label className="signal-label flex flex-col gap-2">Live URL<input className="signal-control" type="url" pattern="https?://.+" title="Start with http:// or https://" name="liveUrl" value={draft.liveUrl} onChange={(event) => update("liveUrl", event.target.value)} /></label>
        <label className="signal-label flex flex-col gap-2">Repository URL<input className="signal-control" type="url" pattern="https?://.+" title="Start with http:// or https://" name="codeUrl" value={draft.codeUrl} onChange={(event) => update("codeUrl", event.target.value)} /></label>
        <label className="signal-label flex flex-col gap-2">Status<select className="signal-control" name="status" value={draft.status} onChange={(event) => update("status", event.target.value as ProjectDraft["status"])}><option value="draft">Draft</option>{!draft.source && <option value="published">Published</option>}</select></label>
        <label className="signal-label flex flex-col gap-2">Display order<input className="signal-control" type="number" min="0" name="displayOrder" value={draft.displayOrder} onChange={(event) => update("displayOrder", event.target.value)} /></label>
        <label className="flex items-center gap-3 text-sm text-zinc-300"><input type="checkbox" name="featured" checked={draft.featured} onChange={(event) => update("featured", event.target.checked)} className="admin-checkbox h-4 w-4" />Featured project</label>
      </div></section>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="signal-button" onClick={() => preview.current?.showModal()}>Preview case study</button>
        <button disabled={saving || !hydrated} className="signal-button signal-button-primary">
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          {saving ? "Saving project…" : "Save project"}
        </button>
        {isNewProject && autosaveEnabled && <span className="text-[10px] uppercase tracking-[.12em] text-signal-muted">Draft autosaves locally</span>}
      </div>
    </form>
    </>
  );
}
