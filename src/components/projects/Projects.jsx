import Link from "next/link";
import MobilePreview from "./MobilePreview";
import { ArrowUpRight } from "lucide-react";
import ProjectCard from "./ProjectCard";
import JobPilotPreview from "./JobPilotPreview";

export default function Projects({ projects }) {
  const extras = [
    { slug: "restaurant-platform", summary: "Customize a meal and track a sample order." },
    { slug: "portfolio-cms", summary: "Create a draft and simulate publishing it." },
  ].filter(demo => !projects.some(project => (project.slug ?? project.id) === demo.slug));
  const featured = projects.slice(0, 3);
  const archive = projects.slice(3);
  const jobPilot = projects.find((project) => (project.slug ?? project.id) === "jobpilot");

  return (
    <section id="projects" className="signal-section bg-signal-bg">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="mb-16 grid gap-7 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="signal-kicker">01 / Timeline monitor / selected work</p>
            <h2 className="mt-5 text-[clamp(3.8rem,9vw,8.5rem)] leading-[.82] tracking-[-.075em] text-signal-text">Recorded<br /><em className="text-signal">transmissions.</em></h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-signal-muted lg:col-span-4 lg:pb-2">Three product builds where interface, backend logic, and real user flows had to resolve into one dependable system.</p>
        </div>

        <div>
          <JobPilotPreview hasCaseStudy={Boolean(jobPilot)} />
          {extras.length > 0 && (
            <div className="mb-10 flex flex-wrap gap-4">
              {extras.map(({ slug, summary }) => (
                <div key={slug} className="flex-1 basis-72 rounded-2xl border border-signal-line bg-signal-surface p-5">
                  <MobilePreview slug={slug} standalone />
                  <p className="mt-3 text-sm text-signal-muted">{summary}</p>
                </div>
              ))}
            </div>
          )}
          {featured.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
        </div>

        {archive.length > 0 && (
          <div className="mt-20">
            <p className="signal-kicker mb-6">More from the studio</p>
            <div className="border-t border-signal-line">
              {archive.map((project) => (
                <div key={project.id} className="flex flex-col items-start gap-4 border-b border-signal-line py-6 md:flex-row md:items-center">
                  <Link href={`/projects/${project.slug ?? project.id}`} className="group grid min-w-0 flex-1 gap-3 text-left transition hover:pl-3 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
                    <span className="text-2xl font-semibold tracking-[-.04em] text-signal-text">{project.name}</span>
                    <span className="text-sm text-signal-muted">{project.tags.join(" · ")}</span>
                    <ArrowUpRight className="h-5 w-5 text-signal transition group-hover:rotate-45" />
                  </Link>
                  <MobilePreview slug={project.slug ?? project.id} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
