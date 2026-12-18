"use client";

import { useRef, useState } from "react";
import { ArrowRight, Play, RotateCcw, X } from "lucide-react";

const skills = ["React", "TypeScript", "Vitest", "SQL"];
const roles = [
  {
    title: "Frontend developer",
    company: "Pine Studio",
    needs: ["React", "TypeScript", "Vitest", "Figma"],
    work: "Built a React booking form in TypeScript and tested error states with Vitest.",
    goal: "make appointment scheduling simpler",
  },
  {
    title: "Backend trainee",
    company: "Harbor Labs",
    needs: ["SQL", "TypeScript", "Redis", "Docker"],
    work: "Wrote SQL queries for a TypeScript dashboard that tracks weekly bookings.",
    goal: "improve reporting for local businesses",
  },
];
const steps = ["Dashboard", "Profile", "Jobs", "Match", "CV", "Letter", "Status"];
const action = "rounded-lg bg-[#943e1b] px-4 py-3 text-sm font-semibold text-white hover:bg-[#713014]";
const quiet = "rounded-lg px-3 py-2 text-sm font-medium hover:bg-black/5";

export default function JobPilotPreview({ hasCaseStudy }: { hasCaseStudy: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [guided, setGuided] = useState(true);
  const [selected, setSelected] = useState(0);
  const [applied, setApplied] = useState<number[]>([]);
  const job = roles[selected];
  const matches = job.needs.filter(skill => skills.includes(skill));
  const done = applied.includes(selected);

  function visit(index: number) {
    setStep(index);
    panel.current?.scrollTo(0, 0);
  }

  function reset() {
    setSelected(0);
    setApplied([]);
    setGuided(true);
    visit(0);
  }

  return (
    <div className="mb-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-signal-line bg-signal-surface p-5 sm:p-8">
      <div>
        <p className="signal-kicker">Interactive preview · Sample data</p>
        <h3 className="my-2 text-3xl font-semibold text-signal-text">JobPilot</h3>
        <p className="text-sm text-signal-muted">Compare two jobs, tailor an application and track its status.</p>
      </div>
      <button className="signal-button signal-button-primary" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Play size={16} /> Try JobPilot
      </button>
      <dialog ref={dialog} onClose={reset} aria-labelledby="jobpilot-title"
        className="fixed inset-0 m-auto h-[100dvh] max-h-[100dvh] w-full max-w-4xl overflow-hidden bg-[#faf7f2] font-sans text-[#302821] shadow-2xl backdrop:bg-black/70 sm:h-[min(680px,90dvh)] sm:rounded-2xl [&_button:focus-visible]:outline-[#943e1b]">
        <div className="flex h-full flex-col [color-scheme:light]">
          <header className="flex items-center justify-between gap-1 border-b border-black/10 px-4 py-3 sm:px-7">
            <div>
              <strong id="jobpilot-title" className="text-xl tracking-tight">JobPilot</strong>
              <p className="text-xs text-[#84411f]">Sample data · No sending</p>
            </div>
            <div className="flex items-center">
              <button onClick={reset} className={quiet} aria-label="Restart preview"><RotateCcw size={18} /></button>
              <button onClick={() => dialog.current?.close()} className={quiet} aria-label="Close preview"><X size={22} /></button>
            </div>
          </header>
          <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
            <nav aria-label="Preview steps" className="border-black/10 bg-[#f0e9df] p-3 sm:w-48 sm:border-r">
              <div className="flex rounded-xl bg-white p-1">
                {["Guided", "Explore"].map((mode, i) => (
                  <button key={mode} aria-pressed={guided === (i === 0)} onClick={() => setGuided(i === 0)}
                    className="flex-1 rounded-lg py-2 text-xs font-semibold aria-pressed:bg-[#382e27] aria-pressed:text-white">{mode}</button>
                ))}
              </div>
              <div className="mt-4 hidden sm:grid">
                {steps.map((name, i) => (
                  <button key={name} disabled={guided} aria-current={step === i ? "step" : undefined}
                    className={quiet + " text-left enabled:hover:underline aria-[current=step]:bg-white aria-[current=step]:text-[#943e1b]"}
                    onClick={() => visit(i)}>{i + 1}. {name}</button>
                ))}
              </div>
              {!guided && <select aria-label="Explore step" className="mt-2 w-full rounded-lg bg-white p-2 sm:hidden" value={step}
                onChange={event => visit(Number(event.target.value))}>
                {steps.map((name, i) => <option key={name} value={i}>{name}</option>)}
              </select>}
            </nav>
            <div ref={panel} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-9">
              <div aria-live="polite">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#943e1b]">{step + 1} / {steps.length} · {steps[step]}</p>
                <h4 className="mb-5 mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {["Your applications", "Mira Rai", "Choose a saved role", "Compare requirements", "Tailored CV excerpt", "Cover letter draft", "Track your application"][step]}
                </h4>
                {step >= 3 && <p className="mb-4 text-sm">{job.title} · {job.company}</p>}
              </div>
              {(step === 0 || step === 2) && (
                <div className="grid gap-3">
                  {step === 0 && <p>{roles.length - applied.length} saved · {applied.length} applied</p>}
                  {roles.map((role, i) => (
                    <button key={role.title} aria-pressed={selected === i} onClick={() => setSelected(i)}
                      className="rounded-xl border border-black/15 bg-white p-4 text-left aria-pressed:border-[#943e1b] aria-pressed:ring-1 aria-pressed:ring-[#943e1b]">
                      <span className="block text-xs font-semibold text-[#943e1b]">{role.company} · {applied.includes(i) ? "Applied" : "Saved"}{selected === i && " · Selected"}</span>
                      <strong className="my-1 block">{role.title}</strong>
                      <span className="text-sm">{role.needs.join(" · ")}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && <div className="space-y-4 rounded-xl bg-white p-5">
                <p>Software engineering student in Helsinki seeking a first developer role.</p>
                <strong className="block">Skills</strong><p>{skills.join(" · ")}</p>
                {roles.map(role => <p key={role.title}>{role.work}</p>)}
              </div>}
              {step === 3 && <>
                <p className="mb-2 font-semibold">{matches.length} of {job.needs.length} skills listed in Mira’s profile</p>
                <div className="mb-5 h-2 overflow-hidden rounded-full bg-black/10">
                  <div className="h-full bg-[#a74d24]" style={{ width: (100 * matches.length / job.needs.length) + "%" }} />
                </div>
                {job.needs.map(skill => <div key={skill} className="flex justify-between border-b border-black/10 py-3">
                  <strong>{skill}</strong><span>{matches.includes(skill) ? "Matched" : "Missing evidence"}</span>
                </div>)}
              </>}
              {(step === 4 || step === 5) && <article className="space-y-4 rounded-xl border border-black/10 bg-white p-5 leading-relaxed">
                <p className="text-xs uppercase tracking-widest text-[#943e1b]">Prepared example</p>
                {step === 4 ? <><strong className="block">Mira Rai · Relevant project experience</strong><p>{job.work}</p><p>{matches.join(" · ")}</p></> :
                  <><p>Dear {job.company} team,</p><p>I’m applying for the {job.title.toLowerCase()} role. I’d like to help you {job.goal}.</p>
                    <p>In my latest project, I {job.work[0].toLowerCase() + job.work.slice(1)}</p><p>Best regards,<br />Mira Rai</p></>}
              </article>}
              {step === 6 && <>
                <p className="mb-5" role="status">{done ? "Applied in this preview. Nothing was sent." : "Saved. Change the sample status to see it on your dashboard."}</p>
                <button className={action} onClick={() => setApplied(done ? applied.filter(i => i !== selected) : [...applied, selected])}>
                  {done ? "Move back to saved" : "Mark as applied"}
                </button>
              </>}
              {hasCaseStudy && <a className="mt-5 inline-block text-sm underline" href="/projects/jobpilot">Read JobPilot case study</a>}
            </div>
          </div>
          <footer className="flex items-center justify-between border-t border-black/10 bg-white p-3 sm:px-7">
            <button disabled={!step} className={quiet + " disabled:opacity-40"} onClick={() => visit(step - 1)}>Back</button>
            <button className={action + " flex items-center gap-2"} onClick={() => visit((step + 1) % steps.length)}>
              {["View profile", "Choose job", "Check match", "Preview CV", "Preview letter", "Update status", "View dashboard"][step]} <ArrowRight size={16} />
            </button>
          </footer>
        </div>
      </dialog>
    </div>
  );
}
