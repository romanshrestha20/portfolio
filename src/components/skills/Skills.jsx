"use client";

import { motion } from "framer-motion";

const capabilities = [
  { number: "01", title: "Frontend", copy: "I build responsive layouts and interactive forms, including the project previews on this site.", tools: ["React", "Next.js", "TypeScript", "Tailwind CSS"] },
  { number: "02", title: "Backend", copy: "I build APIs, check who can access each record and store application data in PostgreSQL.", tools: ["Node.js", "Express", "PostgreSQL", "Prisma"] },
  { number: "03", title: "Mobile", copy: "I build Android booking screens and connect them to account and notification services.", tools: ["Expo", "React Native", "Kotlin", "Jetpack Compose"] },
  { number: "04", title: "Testing and delivery", copy: "I test application logic with Vitest and check complete user journeys in the browser with Playwright.", tools: ["Vitest", "Playwright", "Git", "GitHub"] },
];

export default function Skills() {
  return (
    <section id="skills" className="signal-section bg-signal-bg">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="signal-kicker">03 / Systems capability index</p>
            <h2 className="mt-5 text-6xl leading-[.88] tracking-[-.065em] text-signal-text sm:text-8xl lg:text-[min(5.7vw,6rem)]">Technical<br /><em className="text-signal">skills.</em></h2>
            <p className="mt-6 max-w-sm text-base leading-7 text-signal-muted">Here’s how I use these tools across my projects.</p>
          </div>

          <div className="border-t border-signal-line lg:col-span-7 lg:col-start-6">
            {capabilities.map((item, index) => (
              <motion.article key={item.title} initial={{ opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * .05 }} className="group grid gap-4 border-b border-signal-line py-8 sm:grid-cols-[50px_1fr]">
                <span className="font-mono text-[10px] text-signal">{item.number}</span>
                <div>
                  <h3 className="text-3xl font-semibold tracking-[-.045em] text-signal-text sm:text-5xl">{item.title}</h3>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-signal-muted sm:text-base">{item.copy}</p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">{item.tools.map((tool) => <span key={tool} className="font-mono text-[10px] uppercase tracking-[.14em] text-signal-muted transition group-hover:text-signal-text">{tool}</span>)}</div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
