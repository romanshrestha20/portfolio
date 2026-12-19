import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { analyzeGitHub } from "@/app/admin/github-actions";
import { saveProject } from "@/app/admin/actions";

const { admin, select, insert } = vi.hoisted(() => ({ admin: vi.fn(), select: vi.fn(), insert: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireAdmin: admin }));
vi.mock("@/lib/supabase/admin", () => ({ createSupabaseAdminClient: () => ({ from: () => ({ select, insert }) }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const url = "https://github.com/Test/My_App.git/";
const sha = "a".repeat(40);
const repo = { id: 21, full_name: "test/my_app", private: false, language: "TypeScript", homepage: "javascript:alert(1)" };
const request = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", request);
  request.mockResolvedValueOnce(Response.json(repo)).mockResolvedValueOnce(new Response(sha));
  select.mockResolvedValue({ data: [] });
  insert.mockResolvedValue({ error: null });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetAllMocks(); });

it("authorizes before requests or database reads", async () => {
  admin.mockRejectedValueOnce(new Error("Unauthorized"));
  await expect(analyzeGitHub(url)).rejects.toThrow("Unauthorized");
  expect(request).not.toHaveBeenCalled();
  expect(select).not.toHaveBeenCalled();
});

it.each(["http://github.com/a/b", "https://github.com.evil/a/b", "https://github.com/a/..",
  "https://github.com/a/b/tree/main", "https://user@github.com/a/b", "https://github.com/a/%2f"])("rejects %s", async input => {
  expect(await analyzeGitHub(input)).toHaveProperty("error");
  expect(request).not.toHaveBeenCalled();
});

it("suggests plain text and known packages from one revision without writing", async () => {
  request.mockResolvedValueOnce(new Response("# Title\n\nOverview\n\nMore"))
    .mockResolvedValueOnce(Response.json({ dependencies: { next: "1", other: "2" }, devDependencies: { vitest: "3" } }));
  expect(await analyzeGitHub(url)).toMatchObject({
    source: { sha, repositoryId: "21" },
    values: { slug: "my-app", intro: "Overview", tags: "TypeScript, Next.js, Vitest", liveUrl: "" },
  });
  expect(request.mock.calls.map(([endpoint]) => endpoint)).toEqual(["", "/commits/HEAD", "/readme?ref=" + sha,
    "/contents/package.json?ref=" + sha].map(path => "https://api.github.com/repos/Test/My_App" + path));
  expect(request.mock.calls.every(([, options]) => options.redirect === "error")).toBe(true);
  expect(insert).not.toHaveBeenCalled();
});

it("keeps metadata when optional files are oversized or malformed", async () => {
  request.mockResolvedValueOnce(new Response("x".repeat(262145))).mockResolvedValueOnce(new Response("{"));
  expect(await analyzeGitHub(url)).toMatchObject({ hasManifest: false, values: { intro: "", tags: "TypeScript" } });
});

it.each([404, 403, 429, 500])("handles GitHub status %s without importing", async status => {
  request.mockReset().mockResolvedValueOnce(new Response("internal details", { status }));
  const result = await analyzeGitHub(url);
  expect(result).toHaveProperty("error");
  expect(JSON.stringify(result)).not.toContain("internal details");
  expect(select).not.toHaveBeenCalled();
});

it.each([{ github_repository_id: "21" }, { links: { code: url + "?x=1" } }])("recognizes existing projects", async row => {
  select.mockResolvedValue({ data: [{ ...row, id: "original" }] });
  expect(await analyzeGitHub(url)).toMatchObject({ existing: { id: "original" } });
  expect(request).toHaveBeenCalledTimes(2);
});

function form() {
  const data = new FormData();
  for (const key of ["name", "id", "slug", "issue", "dek", "role", "focus", "format", "kicker", "headline", "tags"]) data.set(key, "test");
  const study = { sections: [{ title: "Overview", body: "Test" }], stage: "", demo: "none", gallery: [], metrics: [] };
  const source = { sha, repositoryId: "21", path: "test/my_app" };
  Object.entries({ image: "/cover.png", liveUrl: "", codeUrl: "", displayOrder: "0", status: "published",
    githubSource: JSON.stringify(source), study: JSON.stringify(study) }).forEach(([key, value]) => data.set(key, value));
  return data;
}

it("forces an imported insert to draft even with a modified publication field", async () => {
  expect(await saveProject({ status: "idle" }, form())).toEqual({ status: "success" });
  expect(insert).toHaveBeenCalledWith(expect.objectContaining({ status: "draft", github_repository_id: "21", imported_commit_sha: sha }));
});

it("rejects late duplicates, incomplete content and attempted updates", async () => {
  select.mockResolvedValue({ data: [{ github_repository_id: "21" }] });
  for (const change of [{}, { role: "" }, { existingId: "test" }, { githubSource: "{}" }]) {
    const data = form();
    Object.entries(change).forEach(([key, value]) => data.set(key, value));
    expect(await saveProject({ status: "idle" }, data)).toMatchObject({ status: "error" });
  }
  expect(insert).not.toHaveBeenCalled();
});
