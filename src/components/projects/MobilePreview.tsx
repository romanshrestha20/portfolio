"use client";

import { useRef, useState } from "react";
import { Play, RotateCcw, X } from "lucide-react";

import JobPilotPreview from "./JobPilotPreview";
import RestaurantDemo from "./RestaurantDemo";
import PortfolioDemo from "./PortfolioDemo";

const primary = "w-full rounded-xl bg-teal-800 px-4 py-3 font-semibold text-white hover:bg-teal-900";
const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
const choice = "rounded-xl border border-slate-300 bg-white p-3 text-left aria-pressed:border-teal-800 aria-pressed:bg-teal-50 aria-pressed:text-teal-900 aria-pressed:ring-1 aria-pressed:ring-teal-800";

function Choices({ label, options, value, select }: {
  label: string;
  options: string[];
  value: string;
  select: (option: string) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 font-semibold">{label}</legend>
      {options.map(option => (
        <button key={option} className={choice} aria-pressed={option === value}
          onClick={() => select(option)}>{option}</button>
      ))}
    </fieldset>
  );
}

const services = ["Home cleaning · 2 h", "Kitchen cleaning · 1 h"];
const times = ["Monday at 09:00", "Tuesday at 14:00", "Friday at 11:00"];

function CleanSync() {
  const [service, setService] = useState(services[0]);
  const [time, setTime] = useState(times[0]);
  const [step, setStep] = useState(0);

  return (
    <>
      <h4 aria-live="polite" className="text-2xl font-bold tracking-tight">
        {["Book a cleaning", "Review booking", "Booking confirmed", "My bookings"][step]}
      </h4>
      {step === 0 ? <>
        <Choices label="Service" options={services} value={service} select={setService} />
        <Choices label="Next week" options={times} value={time} select={setTime} />
        <button className={primary} onClick={() => setStep(1)}>Review booking</button>
      </> : <>
        {step === 2 && <p role="status" className="rounded-xl bg-teal-100 p-3 text-teal-950">Reminder set for one hour before your visit. This is a sample notification.</p>}
        <div className={card}>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-800">{step === 1 ? "Your selection" : "Upcoming"}</p>
          <strong>{service}</strong>
          <p>{time}</p>
        </div>
        {step === 1 && <>
          <button className={primary} onClick={() => setStep(2)}>Confirm sample booking</button>
          <button className="p-2 underline" onClick={() => setStep(0)}>Edit booking</button>
        </>}
        {step === 2 && <button className={primary} onClick={() => setStep(3)}>View bookings</button>}
        {step === 3 && <div className={card}>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-600">Completed</p>
          <strong>Window cleaning · 1 h</strong>
          <p>Last Wednesday at 10:00</p>
        </div>}
      </>}
    </>
  );
}

const tasks = ["Carry boxes upstairs", "Pick up groceries"];
const offers = ["€15", "€20"];

function CommunityHelp() {
  const [helper, setHelper] = useState(false);
  const [task, setTask] = useState(tasks[0]);
  const [posted, setPosted] = useState(false);
  const [price, setPrice] = useState(offers[0]);
  const [offered, setOffered] = useState(false);
  const [accepted, setAccepted] = useState<"Aino" | "Leo" | null>(null);

  function requestActions() {
    if (accepted) {
      if (helper && accepted === "Leo") return <p>Another helper was selected. This request is closed.</p>;
      return (
        <div className="grid gap-3">
          <strong>Sample chat · {accepted} and Mira</strong>
          <p className={card}>Mira · Can we meet at the front entrance?</p>
          <p className="rounded-2xl bg-teal-100 p-4">{accepted} · Yes, see you at 16:00!</p>
        </div>
      );
    }
    if (helper && offered) return <>
      <p role="status">Your offer as Aino is in for {price}.</p>
      <button className={primary} onClick={() => setHelper(false)}>Review as requester</button>
    </>;
    if (helper) return <>
      <Choices label="Your offer as Aino" options={offers} value={price} select={setPrice} />
      <button className={primary} onClick={() => setOffered(true)}>Submit sample offer</button>
    </>;
    if (!offered) return <button className={primary} onClick={() => setHelper(true)}>Make an offer as helper</button>;
    return <>
      <p>Choose a helper to open the sample chat.</p>
      <button className={choice} onClick={() => setAccepted("Aino")}>Accept Aino · {price}</button>
      <button className={choice} onClick={() => setAccepted("Leo")}>Accept Leo · €25</button>
    </>;
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <button className={choice} aria-pressed={!helper} onClick={() => setHelper(false)}>Requester</button>
        <button className={choice} aria-pressed={helper} onClick={() => setHelper(true)}>Helper</button>
      </div>
      <h4 className="text-2xl font-bold tracking-tight">{helper ? "Nearby requests" : "My request"}</h4>
      {!posted ? helper ? <>
        <p>No requests nearby yet. Post one as the requester to try making an offer.</p>
        <button className={primary} onClick={() => setHelper(false)}>Create a request</button>
      </> : <>
        <Choices label="What do you need help with?" options={tasks} value={task} select={setTask} />
        <p>Kallio, Helsinki · Tomorrow at 16:00</p>
        <button className={primary} onClick={() => setPosted(true)}>Post sample request</button>
      </> : <>
        <div className={card}>
          <strong>{task}</strong>
          <p>Kallio · Tomorrow at 16:00</p>
          <p role="status" className="mt-2 font-semibold text-teal-800">
            {accepted ? "Accepted · " + accepted + " · " + (accepted === "Aino" ? price : "€25") : offered ? "2 offers received" : "Open for offers"}
          </p>
        </div>
        {requestActions()}
      </>}
    </>
  );
}

const previews = [
  { slug: "clean-sync", name: "CleanSync", Demo: CleanSync, color: "bg-teal-950" },
  { slug: "community-help-platform", name: "Community Help", Demo: CommunityHelp, color: "bg-teal-950" },
  { slug: "restaurant-platform", name: "Restaurant Platform", Demo: RestaurantDemo, color: "bg-orange-950" },
  { slug: "portfolio-cms", name: "Portfolio CMS", Demo: PortfolioDemo, color: "bg-violet-950" },
];

export default function MobilePreview({ slug, href }: { slug: string | null; href?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [session, setSession] = useState(0);
  const [open, setOpen] = useState(false);
  const preview = previews.find(item => item.slug === slug);
  if (slug === "jobpilot") return <JobPilotPreview href={href} />;
  if (!preview) return null;
  const { name, Demo, color } = preview;

  return (
    <>
      <button className="signal-button" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
        <Play size={16} /> Try {name}
      </button>
      <dialog ref={dialog} aria-label={name + " preview"} onClose={() => setOpen(false)}
        className="fixed inset-0 m-auto h-[100dvh] max-h-[100dvh] w-full max-w-[410px] overflow-hidden bg-slate-50 font-sans text-sm text-slate-900 shadow-2xl backdrop:bg-black/75 sm:h-[min(760px,92dvh)] sm:rounded-[2rem] sm:border-[7px] sm:border-slate-900">
        <div className="flex h-full flex-col">
          <header className={"flex items-center justify-between p-4 text-white " + color}>
            <div><strong className="text-lg">{name}</strong><p className="text-xs text-teal-100">Sample data · Local only</p></div>
            <button aria-label="Restart preview" className="p-3" onClick={() => setSession(s => s + 1)}><RotateCcw size={18} /></button>
            <button aria-label="Close preview" className="p-3" onClick={() => dialog.current?.close()}><X size={20} /></button>
          </header>
          {open && <div key={session} className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-5 [&>button]:shrink-0">
            <Demo />
          </div>}
          {href && <a className="border-t border-slate-200 bg-white p-4 text-center font-semibold text-teal-800 underline" href={href}>Read case study</a>}
        </div>
      </dialog>
    </>
  );
}
