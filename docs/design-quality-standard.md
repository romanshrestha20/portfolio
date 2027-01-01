
# Permanent design quality standard

Apply to all current and future projects of the owner. Preserve approved brand systems, product requirements and architecture; do not force one aesthetic across projects. This standard governs UI planning, design, implementation, testing and review, not unrelated backend work. Do not start a redesign or expand an authorized milestone merely to enforce it.

## Design decisions

- Start with the audience, task, primary action, real content, brand personality and constraints. Use the existing semantic tokens, components and feature-first architecture. Extract reusable primitives only where justified.
- Compose layouts for the content. Avoid repeating centered hero plus three identical icon cards, uniform section spacing, decorative bento boxes, over-rounded containers, excessive shadows or fake tilted floating UI. Editorial/asymmetric layouts and varied spacing suit storytelling; consistent grids and predictable alignment suit menus, forms, dashboards and comparisons. Conventional patterns are valid when they improve the task.
- Establish deliberate typography and hierarchy: approved expressive display and legible text faces, meaningful scale/weight, line height, whitespace and responsive sizing. Do not force oversized type, serif fonts or replace an approved font simply to look different.
- Use brand-grounded colors and semantic tokens across supported themes. Avoid default neon purple/blue glows, indiscriminate gradients, glass effects and color-only indicators. Restrained gradients, radius and elevation are fine when purposeful and accessible.
- Prefer authentic licensed photography, real screenshots, product imagery or a deliberate typography-only approach. Verify relevance, provenance and permissions; never present stock or generated visuals as documented products, customers or operations. Label illustrative/demo material when needed. Avoid glossy generic AI art, sterile stock scenes, fake 3D mockups and lazy icons in colored circles. Functional icons with accessible names are welcome.
- Write direct, specific copy with varied natural sentence structure. Remove vague claims, filler badges, repetitive rule-of-three phrasing and buzzwords (unleash, elevate, seamless, transform, cutting-edge, game-changer, supercharge). Name the real action in CTAs. Avoid invented metrics, fake testimonials, ratings, urgency and unavailable features. Show real people, locations and proof only when approved and verified. Keep navigation/footer links useful and honest.
- Prioritize reliable interaction, readable content and image quality before motion complexity. Animation must clarify or enhance, never delay tasks. Keep native controls, ordinary scrolling, keyboard access and core journeys usable without animation, WebGL or pointer effects; honor reduced motion and provide progressive fallbacks. Optimize images and loading; do not add heavyweight dependencies for decoration.

## Workflow and acceptance gate

1. Inspect applicable AGENTS.md, design tokens, existing UI, product scope, content/assets, relevant tests and current worktree. Preserve user changes and existing business behavior.
2. Select a layout, typography, palette, image direction and copy based on the actual task. Document material choices and exceptions, not subjective "AI detection." Existing grids, fonts, cards, and component libraries are not automatic defects.
3. Implement a complete responsive journey with meaningful default, focus, loading, empty, error, disabled, validation and success states as applicable. Maintain labels, keyboard/focus behavior, touch targets, contrast and WCAG AA goals. Keep core actions real; distinguish prototype from live functionality.
4. Inspect the running result at representative mobile/tablet/desktop sizes and supported themes; check responsive text, cropping, overflow, contrast, keyboard, reduced motion, fallback, links/actions and regression paths. Use focused automated checks and visual inspection where available. Do not claim unrun tests or performance/accessibility compliance.
5. Review against the checklist above and cite evidence. Block acceptance for broken primary actions, misleading content, inaccessible critical paths or missing required verification. Rank aesthetic issues by impact; don't block on arbitrary stylistic preferences. Report evidence, trade-offs, gaps, untested states and follow-ups.

## Role integration

- Product planner/technical lead: include the standard in design brief and slice acceptance; preserve approved project direction.
- UI/UX designer: define content-led art direction, tokens, responsive composition, states and recovery.
- Frontend engineer: implement with existing primitives, feature boundaries, real interactions and progressive enhancement.
- Technical writer/content role: verify claims and actions; remove generic copy and filler.
- Test engineer: verify critical journeys, responsive themes, keyboard and reduced-motion/fallback as relevant.
- Reviewer: independently assess evidence, separate blockers from polish and avoid approving unverified outcomes.

For repository onboarding, record this policy in AGENTS.md or a linked canonical design document. Have UI-facing role skills reference that policy rather than duplicating the full checklist. Preserve each project's milestone and approval gates. Apply to changed surfaces and deliberate audit/redesign tasks; do not churn unrelated screens.
