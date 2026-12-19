import "server-only";
import { z } from "zod";
import { validProjectLink } from "./project-content";
import { createSupabaseAdminClient } from "./supabase/admin";

export function repositoryPath(input: string) {
  const match = /^https:\/\/github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,104}?)\/?$/i.exec(input.trim());
  const name = match?.[2].replace(/\.git$/i, "");
  if (!match || !name || name.length > 100 || /^\.+$/.test(name)) return null;
  return match[1] + "/" + name;
}

export const sourceSchema = z.object({
  repositoryId: z.string().regex(/^[1-9]\d{0,19}$/),
  sha: z.string().regex(/^[a-f0-9]{40}$/),
  path: z.string().refine(path => repositoryPath("https://github.com/" + path) === path),
});
export type Source = z.infer<typeof sourceSchema>;

export async function findImportedProject(source: Source, slug: string) {
  const db = createSupabaseAdminClient();
  if (!db) throw new Error("Missing database");
  const { data, error } = await db.from("projects").select("id,slug,name,links,github_repository_id");
  if (error || !data) throw new Error("Project lookup failed");
  const match = data.find(row => {
    const url = typeof row.links?.code === "string" ? row.links.code.trim().replace(/^http(s?):\/\/(www\.)?/i, "https://").split(/[?#]/)[0] : "";
    return row.github_repository_id === source.repositoryId || repositoryPath(url)?.toLowerCase() === source.path.toLowerCase();
  });
  const conflict = match ?? data.find(row => row.slug === slug || row.id === slug);
  return conflict && { id: String(conflict.id), name: String(conflict.name), duplicate: Boolean(match) };
}

const metadata = z.object({
  id: z.number().int().positive(), private: z.literal(false), full_name: z.string(),
  description: z.string().nullish(), homepage: z.string().nullish(), language: z.string().nullish(),
});
const packages = z.record(z.string(), z.string()).optional();
const manifest = z.object({ dependencies: packages, devDependencies: packages });
const technologies = {
  next: "Next.js", react: "React", vue: "Vue", vite: "Vite", typescript: "TypeScript",
  tailwindcss: "Tailwind CSS", "@supabase/supabase-js": "Supabase", vitest: "Vitest",
  "@playwright/test": "Playwright", express: "Express", "@nestjs/core": "NestJS",
  "drizzle-orm": "Drizzle ORM", "@prisma/client": "Prisma", zod: "Zod",
};

export class ImportError extends Error {}

async function read(path: string, accept: string, signal: AbortSignal) {
  const response = await fetch("https://api.github.com/repos/" + path, {
    headers: { Accept: accept, "User-Agent": "Signal-Control" },
    redirect: "error", cache: "no-store", signal,
  });
  if ([403, 429].includes(response.status)) throw new ImportError("GitHub limited access. Try again later.");
  if (response.status === 404) throw new ImportError("Check the URL and confirm the repository is public.");
  if (response.status === 409) throw new ImportError("The repository needs a commit before import.");
  if (!response.ok || !response.body) throw new Error("GitHub unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > 256 * 1024) {
      await reader.cancel();
      throw new Error("Response too large");
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function analyzeRepository(path: string) {
  const signal = AbortSignal.timeout(10000);
  const repo = metadata.parse(JSON.parse(await read(path, "application/vnd.github+json", signal)));
  if (repo.full_name.toLowerCase() !== path.toLowerCase()) throw new Error("Unexpected repository");
  const sha = (await read(path + "/commits/HEAD", "application/vnd.github.sha", signal)).trim();
  const source = sourceSchema.parse({ repositoryId: String(repo.id), path: repo.full_name, sha });
  const name = repo.full_name.split("/")[1];
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project-" + repo.id;
  const conflict = await findImportedProject(source, slug);
  if (conflict?.duplicate) return { existing: conflict } as const;

  const raw = (suffix: string) => read(path + suffix + "?ref=" + sha, "application/vnd.github.raw+json", signal);
  const [intro, deps] = await Promise.all([
    raw("/readme").then(text => text.split(/\r?\n\s*\r?\n/)
      .map(p => p.trim()).find(p => /^[\p{L}\p{N}]/u.test(p))?.slice(0, 1000)).catch(() => undefined),
    raw("/contents/package.json").then(text => manifest.parse(JSON.parse(text))).catch(() => undefined),
  ]);
  const keys = new Set([...Object.keys(deps?.dependencies ?? {}), ...Object.keys(deps?.devDependencies ?? {})]);
  const detected = Object.entries(technologies).filter(([key]) => keys.has(key)).map(([, label]) => label);
  const tags = [...new Set([repo.language, ...detected].filter(Boolean))].join(", ");
  return { source, conflict, language: repo.language, detected, hasManifest: Boolean(deps), values: {
    name, slug, id: slug, tags, dek: repo.description?.trim() || "", intro: intro || "",
    liveUrl: repo.homepage && validProjectLink(repo.homepage) ? repo.homepage : "",
    codeUrl: "https://github.com/" + repo.full_name,
  } } as const;
}
