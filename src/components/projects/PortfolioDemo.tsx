import Image from "next/image";
import { useState } from "react";

const covers = [
  { name: "Marketplace", src: "/hamro-pasal.png" },
  { name: "Community", src: "/community-help-platform.png" },
];
const action = "rounded-xl bg-violet-800 px-4 py-3 font-semibold text-white hover:bg-violet-950";

export default function PortfolioDemo() {
  const [screen, setScreen] = useState<"dashboard" | "editor" | "preview" | "published">("dashboard");
  const [title, setTitle] = useState("City Guide");
  const [cover, setCover] = useState(covers[0]);

  if (screen === "dashboard") return <>
    <div className="rounded-2xl bg-slate-950 p-5 text-white">
      <p className="text-xs uppercase tracking-widest text-violet-300">Signal Control</p>
      <h4 className="mt-2 text-2xl font-semibold">Project dashboard</h4>
      <p className="mt-3">2 published · 2 media files</p>
    </div>
    {covers.map(item => <div key={item.name} className="flex items-center gap-3">
      <Image src={item.src} alt="" width={64} height={48} className="h-12 rounded-lg object-cover" />
      <strong>{item.name}</strong><span className="ml-auto text-teal-800">Published</span>
    </div>)}
    <button className={action} onClick={() => setScreen("editor")}>Create sample project</button>
    <p>Changes stay in this preview and disappear when you close it.</p>
  </>;

  if (screen === "editor") return <>
    <h4 className="text-2xl font-semibold">New project</h4>
    <label className="grid gap-2 font-semibold">Project title
      <input className="min-w-0 rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900"
        value={title} maxLength={50} onChange={e => setTitle(e.target.value)} />
    </label>
    <fieldset className="grid grid-cols-2 gap-3">
      <legend className="mb-2 font-semibold">Choose a cover</legend>
      {covers.map(item => <button key={item.name} aria-pressed={cover === item} onClick={() => setCover(item)}
        className="rounded-xl bg-white p-2 aria-pressed:ring-2 aria-pressed:ring-violet-700">
        <Image src={item.src} alt="" width={180} height={112} className="mb-2 h-24 w-full rounded-lg object-cover" />
        {item.name}
      </button>)}
    </fieldset>
    <button className={action + " disabled:opacity-50"} disabled={!title.trim()} onClick={() => setScreen("preview")}>Preview homepage</button>
  </>;

  return <>
    <p role="status">{screen === "published" ? "Published in this demo only. The live portfolio is unchanged." : "Homepage preview · Draft"}</p>
    <article className="overflow-hidden rounded-2xl bg-slate-950 text-white">
      <Image src={cover.src} alt={cover.name + " cover"} width={400} height={220} className="h-44 w-full object-cover" />
      <div className="p-5">
        <p className="text-xs uppercase tracking-widest text-violet-300">Selected work · 01</p>
        <h4 className="mt-2 break-words text-2xl font-bold">{title.trim()}</h4>
      </div>
    </article>
    {screen === "preview" && <>
      <button className={action} onClick={() => setScreen("published")}>Simulate publishing</button>
      <button className="p-2 underline" onClick={() => setScreen("editor")}>Edit draft</button>
    </>}
  </>;
}
