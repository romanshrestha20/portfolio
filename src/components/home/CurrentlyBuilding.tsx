import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import MobilePreview from "@/components/projects/MobilePreview";
import type { UpdateFields } from "@/lib/development-update-form";

export type BuildingProject = {
  id: string;
  name: string;
  slug: string;
  demo: string | null;
};

export default function CurrentlyBuilding({ update, project, publishedAt }: {
  update: UpdateFields;
  project: BuildingProject;
  publishedAt?: string | null;
}) {
  const href = update.show_case_study ? "/projects/" + project.slug : undefined;
  const demo = update.show_preview ? project.demo : null;
  const extra = update.achievements.slice(3);
  const items = (entries: string[]) => (
    <ul className="space-y-2 text-sm leading-6">
      {entries.map((item, index) => (
        <li key={index} className="flex gap-3"><span aria-hidden className="text-signal">✓</span>{item}</li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Currently building" className="mx-auto max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
      <div className="overflow-hidden rounded-3xl border border-signal-line bg-signal-surface p-5 text-signal-text sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-signal-line pb-5">
          <h2 className="flex items-center gap-3 text-sm font-bold">
            <span aria-hidden className="h-2 w-2 rounded-full bg-signal ring-4 ring-[var(--signal-soft)]" />
            Currently building
          </h2>
          {publishedAt ? <time className="text-xs text-signal-muted" dateTime={publishedAt}>
            Updated {new Date(publishedAt).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Europe/Helsinki" })}
          </time> : <span className="signal-kicker">Draft preview</span>}
        </div>
        <div className="grid gap-7 pt-6 [overflow-wrap:anywhere] lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0">
            <p className="signal-kicker">Active signal / {update.development_status}</p>
            <h3 className="my-3 text-4xl font-semibold tracking-tight sm:text-5xl [font-family:var(--font-display)]">{project.name}</h3>
            <p className="font-semibold">{update.phase}</p>
            <p className="mt-2 max-w-xl text-sm leading-6 text-signal-muted">{update.summary}</p>
            {(demo || href) && <div className="mt-5 flex flex-wrap gap-3">
              {demo && <MobilePreview slug={demo} href={href} />}
              {href && <Link className="signal-button" href={href}>Read case study <ArrowUpRight size={16} /></Link>}
            </div>}
          </div>
          <div className="min-w-0 space-y-5">
            {!!update.achievements.length && <div>
              <h4 className="mb-3 text-sm font-bold">Recently completed</h4>
              {items(update.achievements.slice(0, 3))}
              {!!extra.length && <details className="mt-2 text-sm">
                <summary className="mb-2 cursor-pointer underline underline-offset-4">More updates ({extra.length})</summary>
                {items(extra)}
              </details>}
            </div>}
            {!!update.technologies.length && <div>
              <h4 className="mb-2 text-sm font-bold">Technologies I’m exploring</h4>
              <ul className="flex flex-wrap gap-2">
                {update.technologies.map((tool, i) => <li key={i} className="rounded-full border border-signal-line px-3 py-1 text-xs">{tool}</li>)}
              </ul>
            </div>}
            {update.next_milestone && <p className="text-sm leading-6"><strong>Up next</strong> · {update.next_milestone}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
