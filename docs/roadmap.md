# Portfolio roadmap

Use [AGENTS.md](../AGENTS.md) for scope. Only P0 and P1 belong to the current implementation. Later phases need a separate request. A merged code change does not publish CMS records.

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

## P2 · Currently building (planned)

Place a compact update after the hero. Begin with JobPilot. Reference a published project and show its phase, three recent achievements, technologies, optional next milestone and last published date. Manage visibility, preview links and separate draft and published versions in Signal Control. Preserve other site settings and hide missing or unpublished records.

## P3 · Visual polish and mobile experience (planned)

Review spacing, screenshot crops, typography, touch targets, dialog scrolling and focus return. Preserve each demo’s visual identity. Test both themes and reduced motion.

## P4 · Release verification (planned)

Run type checking, Vitest and the production build. Exercise the staging CMS and test production links after an authorized release. Check widths from 320 to 1440 pixels. Target Lighthouse performance of 90 or higher and accessibility and SEO of 95 or higher. Report measured results and remaining gaps.

## GitHub Project Import (G0, G1 and G2)

Implemented together on the feature branch. Deployment requires the [GitHub import migration](../supabase/migrations/20261219_github_import.sql) on existing databases. Independent of P2.

- G0 protects analysis with admin authorization, limits GitHub reads and keeps imported drafts separate from manual work. One imported project per GitHub repository ID.
- G1 reads public repository metadata and a README excerpt. The first save creates a draft. Publishing stays in the existing editor.
- G2 suggests the primary language and recognized root package.json dependencies. Review, edit or omit each populated field. Confirm personal contributions, results and demo choices yourself.

### Import verification

1. Run the migration twice in a disposable database with manual projects. Verify existing rows still work and duplicate non-null repository IDs fail.
2. Run `npm run typecheck`, `npm test` and `npm run build`. The automated import tests use GitHub and database fixtures.
3. In an authorized staging CMS, begin a manual draft. Try an invalid URL, then a public repository. Verify cancellation, optional file failures, edited suggestions, excluded links and mobile controls.
4. Switch drafts and reanalyze the same repository. Check local edits survive. Select a cover, preview the case study and save. Verify the draft stays off public pages and importing again links to the existing record. Reopen for publication review.

### Later proposals

G3 could add evidence-based writing suggestions. G4 could support selected README images. G5 could compare revisions without overwriting edits. G6 could propose P2 updates after that feature ships. G7 and G8 cover private access and notifications. Each needs a separate scope decision.
