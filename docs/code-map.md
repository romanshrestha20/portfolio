# Portfolio code map

Use the section relevant to the task. The current source defines behavior. If documentation disagrees, flag the mismatch and follow the requested outcome. See [AGENTS.md](../AGENTS.md) for scope rules.

## Public site

- Start at `src/app/page.tsx`. It loads published projects and portfolio settings on the server. Follow its component imports for the hero, projects, about, skills, contact and footer. Preserve the immediate visibility of CMS updates when changing caching.
- Project detail pages live in `src/app/projects/[slug]/page.tsx`. Check both navigation from the homepage and direct URL access. Keep existing slugs stable.
- Check `src/lib/seo.ts` for the canonical origin and URL helpers. The public domain is [www.roman-shrestha.info](https://www.roman-shrestha.info).
- Follow the component’s existing Tailwind classes and shared styles. Check both themes, mobile and desktop, and keyboard focus when changing interactions.

## Content and data

- For a portrait, CV or personal detail, trace the prop from the homepage through `src/lib/site-settings.ts`. A component default may be overridden by saved settings. If the task is a content change, identify the existing CMS control first.
- For project cards and details, inspect `src/lib/projects.ts`. The server maps database rows to the application model. Public queries filter for published rows. Keep the all-projects query confined to authorized contexts.
- Bundled projects are used only without a configured database. Missing published matches and query failures never fall back to bundled records. Standalone demos contain sample data only.
- See `src/lib/project-content.ts` for grouping and demo mapping, `src/lib/project-form.ts` for save validation and `StudyContent.tsx` for shared preview and public rendering. Optional fields remain in the existing case study JSON. See [the roadmap](roadmap.md) for CMS setup.
- For CMS changes, trace the editor through `src/app/admin/actions.ts` and the relevant server module. Preserve admin checks at the operation boundary. Check `src/app/api/admin/media/` for media operations.
- Contact submissions enter `src/app/api/contact/route.ts`. Check validation, persistence and notification handling separately. Use mocked delivery for automated tests.

## Choose the right check

| If you change | Exercise | Watch for |
| --- | --- | --- |
| Hero or CV | Check the configured value and the default separately | A saved setting can hide a change to the default |
| Project visibility | Check the list and direct slug URL with a published row, then with no matching published row | Verify no bundled record reappears when the configured database returns no match |
| A preview or dialog | Open with the keyboard, close with Escape, check focus returns and follow the existing case-study link | A preview must not block navigation |
| Contact form | Test invalid input, a mocked save failure and a successful save with mocked email | Local development can return success without saving a message when Supabase is absent |

These are checks for the affected feature only. Use fixtures or a test environment for state changes.

## Verification

Run commands from the repository root. Choose checks that exercise the change.

| Purpose | Command |
| --- | --- |
| Local UI | `npm run dev` |
| TypeScript | `npm run typecheck` |
| Vitest suite | `npm test` |
| Production build | `npm run build` |

Check `package.json` before assuming other scripts exist. For UI work, exercise the changed flow and a relevant failure or empty state. Distinguish fallback-only checks from checks with a configured database. Record any unavailable checks honestly.

For setup and environment details, see the [README](../README.md). Never paste real environment values into documentation.
