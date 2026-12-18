import type { Project } from "@/types/project";
import { studySections } from "@/lib/project-content";

export default function StudyContent({ study }: { study: Project["caseStudy"] }) {
  const sections = studySections(study);
  return (
    <div className="min-w-0 break-words">
      {!sections.some(s => s.title) && <h2 className="mb-5 text-2xl font-semibold">How I built it</h2>}
      {sections.map(({ title, body }, i) => (
        <section key={i} className="space-y-3 border-t border-signal-line py-6">
          {title && <h2 className="text-2xl font-semibold">{title}</h2>}
          <p className="whitespace-pre-line text-lg leading-8 text-signal-muted">{body}</p>
        </section>
      ))}
      {study.gallery?.map(({ url, caption, kind }, i) => (
        <figure key={i} className="my-8">
          {url && <img loading="lazy" src={url} alt={caption} className="max-h-[70vh] w-full rounded-xl object-contain" />}
          <figcaption className="mt-3 text-sm text-signal-muted">{kind} · {caption}</figcaption>
        </figure>
      ))}
      {!!study.metrics?.length && <section className="mt-6 space-y-3 border-t border-signal-line pt-5">
        <h2 className="text-2xl font-semibold">Testing and results</h2>
        {study.metrics.map(({ result, evidence }, i) => (
          <p key={i}><strong>{result}</strong><span className="block text-sm text-signal-muted">{evidence}</span></p>
        ))}
      </section>}
    </div>
  );
}
