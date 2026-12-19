# Portfolio roadmap

Use [AGENTS.md](../AGENTS.md) for scope. The current implementation covers P0 through P2. Later phases need a separate request. A merged code change does not publish CMS records.

## P0 · Content and positioning

- Introduce Roman as a Helsinki-based full-stack developer studying Information Technology at Oulu University of Applied Sciences. Keep availability editable. Offer project, CV and contact links.
- Use clear headings and action labels. Reserve signal terminology for secondary labels.
- Recognize exact legacy starter copy without replacing customized values. Check the current introduction, education, availability and contact information in Signal Control before saving.
- Repair the known malformed portfolio link on read. Reject malformed or non-web project links on save. Verify the CV and external destinations separately from URL syntax.

## P1 · Projects and case studies

The homepage groups published projects by Featured and sorts by ascending display order. Equal orders use project ID. Unchecking Featured keeps a published project in More projects. Drafts stay out of public lists and detail routes.

### Editorial rollout

Open Signal Control → Projects. Check existing IDs and slugs before creating a record. In New project, start with a template only when the corresponding project is missing. Review the content and screenshots, save as a draft and preview before publishing. The templates illustrate sample interfaces. Replace them with actual product screenshots when available.

| Project | Suggested order | Placement | Demo |
| --- | ---: | --- | --- |
| JobPilot | 10 | Featured | JobPilot |
| Community Help Platform | 20 | Featured | Community Help |
| CleanSync | 30 | Featured | CleanSync |
| Restaurant Platform | 40 | Featured | Restaurant Platform |
| Roman Shrestha Portfolio | 50 | More projects | Portfolio CMS |
| Hamro Pasal and earlier coursework | 60+ | More projects | None unless supported |

Keep existing public slugs. The portfolio slug maps to the CMS demo. Choose No preview to suppress a demo. Check development status separately from publication status. The standalone sample buttons cover missing records and must not expose draft content.

For each case study, describe the problem, contribution, solution, architecture, key decisions, challenges, testing, lessons and next steps where relevant. Include a walkthrough or demo. Add screenshots and diagrams through the media picker with descriptive captions. Record only verified results with public evidence and dates. Never publish private dashboards, credentials or applicant data.

### Acceptance checks

- Confirm feature selection and order with zero, one and four featured projects. Move a project to the archive and check its URL and demo.
- Verify old paragraphs and new titled sections, media, status and results in the editor preview and detail route. Test a malformed URL and a draft matching a bundled slug.
- In an authorized staging CMS, save, reopen, publish and unpublish a sample. Confirm referenced media cannot be deleted. Verify both themes, mobile navigation, keyboard focus and the five local demos.
- Before production release, inspect saved copy and project flags. Review links, screenshots and publication choices. Do not bulk overwrite production records.

## P2 · Currently building

Implemented in code. Production activation requires the [database migration and editorial workflow](../README.md#currently-building-migration).

- One independent homepage publication references a published project. It includes a phase, development status, summary, optional achievement list, technologies, optional next milestone and publication date. Show the first three achievements and expand the rest on demand.
- Signal Control supports draft creation, editing, preview, publication, replacement, unpublishing and copying history. The editor defaults to JobPilot when published. No sample update is inserted automatically.
- A separate table avoids overwriting personal settings or media selections. Authorization is enforced on the server. No browser role can query private revisions directly.

### P2 verification

1. Run `npm test`, `npm run typecheck` and `npm run build`. Use a disposable Supabase database for the [SQL regression script](../tests/sql/development-updates.sql). Run as schema owner after installing the migration with no active update. The script rolls back its fixture.
2. In staging, verify anonymous users reach the admin login. Publish a test project, create a draft and confirm that no update appears publicly. Check preview and publication at mobile and desktop widths in both themes.
3. Open two drafts in separate tabs. Publish one and confirm the stale tab cannot replace it without refreshing. Edit a draft in two tabs and check stale saves are rejected. Verify published text and date remain stable while editing.
4. Test optional fields, both link toggles, unavailable demos, archive, copy, unpublish and project visibility. Confirm deleting a disposable project removes only its own history. Verify other homepage content remains intact if the table is unavailable.
5. Before a live release, confirm the Supabase API recognizes the migration and that real admin sign-in and editing work. Local simulations do not establish hosted service readiness. To disable the section, unpublish the current update and retain history.

## P3 · Visual polish and mobile experience (planned)

Review spacing, screenshot crops, typography, touch targets, dialog scrolling and focus return. Preserve each demo’s visual identity. Test both themes and reduced motion.

## P4 · Release verification (planned)

Run type checking, Vitest and the production build. Exercise the staging CMS and test production links after an authorized release. Check widths from 320 to 1440 pixels. Target Lighthouse performance of 90 or higher and accessibility and SEO of 95 or higher. Report measured results and remaining gaps.
