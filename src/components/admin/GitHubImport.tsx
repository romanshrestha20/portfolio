"use client";

import { useState } from "react";
import Link from "next/link";
import { analyzeGitHub } from "@/app/admin/github-actions";
import type { Source } from "@/lib/github-import";

type Result = Awaited<ReturnType<typeof analyzeGitHub>>;
type Review = Extract<Result, { source: Source }>;
type Values = { -readonly [K in keyof Review["values"]]: string };
const labels = {
  name: "Name", id: "Project ID", slug: "Slug", dek: "Summary from description",
  tags: "Suggested tags", intro: "Overview from README", liveUrl: "Homepage", codeUrl: "Repository URL",
};

export default function GitHubImport({ apply }: {
  apply: (source: Source, values: Partial<Values>) => void;
}) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>();
  return (
    <details className="mt-8 rounded-xl border border-signal-line p-5">
      <summary className="cursor-pointer font-semibold">Import from GitHub</summary>
      <form className="mt-5 grid gap-4" onSubmit={async event => {
        event.preventDefault();
        setBusy(true);
        setResult(undefined);
        try {
          setResult(await analyzeGitHub(url));
        } catch {
          setResult({ error: "Check your connection and admin session, then retry." });
        } finally {
          setBusy(false);
        }
      }}>
        <label className="signal-label grid gap-2">Public GitHub repository
          <input required type="url" className="signal-control min-w-0" placeholder="https://github.com/owner/repository"
            value={url} disabled={busy} onChange={event => { setUrl(event.target.value); setResult(undefined); }} />
        </label>
        <button disabled={busy} className="signal-button justify-self-start">{busy ? "Analyzing…" : "Analyze repository"}</button>
      </form>
      {result && ("error" in result ? <p className="mt-4" role="alert">{result.error}</p>
        : result.existing ? <p className="mt-4" role="status">Already added. <Existing project={result.existing} /></p>
        : <Suggestions review={result} cancel={() => setResult(undefined)} apply={apply} />)}
    </details>
  );
}

function Existing({ project }: { project: { id: string; name: string } }) {
  return <Link className="underline" href={"/admin/projects/" + encodeURIComponent(project.id)}>Review {project.name}</Link>;
}

function Suggestions({ review, apply, cancel }: {
  review: Review;
  apply: (source: Source, values: Partial<Values>) => void;
  cancel: () => void;
}) {
  const [values, setValues] = useState<Partial<Values>>({ ...review.values });
  const { source, conflict, language, detected, hasManifest } = review;
  return (
    <div className="mt-6 grid gap-4 text-sm">
      <h2 className="break-all font-semibold">{source.path} · {source.sha.slice(0, 7)}</h2>
      <p>GitHub language: {language || "Unavailable"}. Root package.json: {hasManifest ? detected.join(", ") || "No recognized packages" : "Unavailable"}.</p>
      {!review.values.intro && <p>No README overview available. Add your own case study below.</p>}
      {conflict && <p role="alert">This ID or slug is in use. Choose new values or <Existing project={conflict} />.</p>}
      <p>Choose what to copy into a separate draft. Check the suggested tags and links before saving. An existing local draft for this repository will reopen with your edits intact.</p>
      {Object.entries(labels).map(([field, label]) => {
        const key = field as keyof Values;
        if (!review.values[key]) return null;
        const multiline = key === "intro" || key === "dek";
        const Control = multiline ? "textarea" : "input";
        return <div key={key} className="grid gap-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="admin-checkbox" checked={values[key] !== undefined}
              onChange={e => setValues({ ...values, [key]: e.target.checked ? review.values[key] : undefined })} />
            {label}
          </label>
          {values[key] !== undefined && <Control aria-label={"Suggested " + label} className={"signal-control min-w-0 " + (multiline ? "min-h-24" : "")}
            value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} />}
        </div>;
      })}
      <div className="flex flex-wrap gap-3">
        <button className="signal-button signal-button-primary" onClick={() => apply(source, values)}>Open imported draft</button>
        <button className="signal-button" onClick={cancel}>Cancel</button>
      </div>
    </div>
  );
}
