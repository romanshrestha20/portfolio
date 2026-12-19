import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { splitEntries, updateFields } from "@/lib/development-update-form";
import { getPublishedUpdate } from "@/lib/development-updates";
import { changeDevelopmentUpdate } from "@/app/admin/development-actions";

const mocks = vi.hoisted(() => ({
  admin: vi.fn(), client: vi.fn(), redirect: vi.fn(), invalidate: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ requireAdmin: mocks.admin }));
vi.mock("@/lib/supabase/admin", () => ({ createSupabaseAdminClient: mocks.client }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.invalidate }));

const fields = {
  project_id: "jobpilot", phase: "Profile onboarding", summary: "Review imported skills.",
  development_status: "Testing", achievements: ["Validated forms"], technologies: ["TypeScript"],
  next_milestone: "", show_preview: true, show_case_study: false,
};
const revision = { id: "c609ac5a-65bc-4e49-949c-311713160a6c", updated_at: "2026-12-19T01:02:03.456789+00:00" };
const published = { ...fields, ...revision, publication_status: "published", published_at: revision.updated_at };
const table = {
  select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn(),
  update: vi.fn().mockReturnThis(), insert: vi.fn().mockReturnThis(),
};
const db = { from: vi.fn(() => table), rpc: vi.fn() };
const save = { intent: "save", fields, draft: null };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.client.mockReturnValue(db);
  mocks.admin.mockResolvedValue({ id: "admin" });
  table.maybeSingle.mockReset();
  db.rpc.mockResolvedValue({ error: null });
});

describe("development updates", () => {
  it("keeps the migration in sync with fresh setup", () => {
    const migration = readFileSync("supabase/migrations/20261219_development_updates.sql", "utf8");
    expect(readFileSync("supabase/schema.sql", "utf8").endsWith(migration)).toBe(true);
  });

  it("trims entries and supports optional lists", () => {
    expect(splitEntries("a, , b ", ",")).toEqual(["a", "b"]);
    expect(splitEntries("a\r\n\nb", "\n")).toEqual(["a", "b"]);
    expect(updateFields.safeParse({ ...fields, achievements: [], technologies: [] }).success).toBe(true);
  });

  it.each([{ phase: " " }, { development_status: "unknown" }, { achievements: Array(13).fill("a") },
    { summary: "s".repeat(481) }, { technologies: ["x".repeat(41)] }])("rejects invalid input %j", patch => {
    expect(updateFields.safeParse({ ...fields, ...patch }).success).toBe(false);
  });

  it("reads only published updates joined to published projects", async () => {
    table.maybeSingle.mockResolvedValue({ data: { ...published, projects: { status: "published" } } });
    expect(await getPublishedUpdate()).toEqual(published);
    expect(table.eq).toHaveBeenCalledWith("publication_status", "published");
    expect(table.eq).toHaveBeenCalledWith("projects.status", "published");
    expect(table.select).toHaveBeenCalledWith(expect.stringContaining("projects!inner"));
  });

  it("omits missing, private and broken updates without logging content", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      mocks.client.mockReturnValueOnce(null);
      expect(await getPublishedUpdate()).toBeNull();
      for (const data of [null, { ...published, publication_status: "draft" }, { ...published, published_at: null }, {}]) {
        table.maybeSingle.mockResolvedValueOnce({ data });
        expect(await getPublishedUpdate()).toBeNull();
      }
      table.maybeSingle.mockRejectedValueOnce(new Error("sensitive content"));
      expect(await getPublishedUpdate()).toBeNull();
      expect(JSON.stringify(log.mock.calls)).not.toContain("sensitive content");
    } finally { log.mockRestore(); }
  });

  it.each(["save", "publish", "unpublish"])("authorizes before %s", async intent => {
    mocks.admin.mockRejectedValueOnce(new Error("Unauthorized"));
    await expect(changeDevelopmentUpdate("", { intent })).rejects.toThrow("Unauthorized");
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it("never accepts a publication status from a draft payload", async () => {
    table.maybeSingle.mockResolvedValueOnce({ data: { id: fields.project_id } }).mockResolvedValueOnce({ data: revision });
    await changeDevelopmentUpdate("", { ...save, fields: { ...published } });
    expect(table.insert).toHaveBeenCalledWith(fields);
    expect(db.rpc).not.toHaveBeenCalled();
    expect(mocks.redirect).toHaveBeenCalledWith(expect.stringContaining(revision.id));
  });

  it("rejects missing projects and stale revisions", async () => {
    table.maybeSingle.mockResolvedValueOnce({ data: null });
    expect(await changeDevelopmentUpdate("", save)).toContain("published project");
    expect(table.insert).not.toHaveBeenCalled();
    table.maybeSingle.mockResolvedValueOnce({ data: { id: "jobpilot" } }).mockResolvedValueOnce({ data: null });
    expect(await changeDevelopmentUpdate("", { ...save, draft: revision })).toContain("changed");
    expect(table.eq).toHaveBeenCalledWith("publication_status", "draft");
    expect(table.eq).toHaveBeenCalledWith("updated_at", revision.updated_at);
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("publishes the reviewed revision through one RPC and refreshes the homepage", async () => {
    await changeDevelopmentUpdate("", { intent: "publish", draft: revision, live: null });
    expect(db.rpc).toHaveBeenCalledWith("publish_development_update", {
      draft_id: revision.id, reviewed_at: revision.updated_at, expected_live_id: null,
    });
    expect(mocks.invalidate).toHaveBeenCalledWith("/");
  });

  it("requires a live ID to unpublish and reports stale publication without refreshing", async () => {
    await changeDevelopmentUpdate("", { intent: "unpublish", live: null });
    expect(db.rpc).not.toHaveBeenCalled();
    db.rpc.mockResolvedValueOnce({ error: { code: "P0001" } });
    expect(await changeDevelopmentUpdate("", { intent: "unpublish", live: revision.id })).toContain("changed");
    expect(db.rpc).toHaveBeenCalledWith("publish_development_update", {
      draft_id: null, reviewed_at: null, expected_live_id: revision.id,
    });
    expect(mocks.invalidate).not.toHaveBeenCalled();
  });
});
