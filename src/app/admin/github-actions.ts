"use server";

import { requireAdmin } from "@/lib/auth";
import { analyzeRepository, ImportError, repositoryPath } from "@/lib/github-import";

export async function analyzeGitHub(input: string) {
  await requireAdmin();
  const path = typeof input === "string" && repositoryPath(input);
  if (!path) return { error: "Enter a public repository URL like https://github.com/owner/repository." };
  try {
    return await analyzeRepository(path);
  } catch (error) {
    return { error: error instanceof ImportError ? error.message : "Could not analyze the repository. Check the URL and database setup, then retry." };
  }
}
