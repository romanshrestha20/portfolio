# Working on Roman Shrestha’s portfolio

This repository serves the public Northern Signal portfolio and the private Signal Control CMS. Apply these defaults to every task in this repository.

## Limit the change

- Start from the latest user request. Identify the expected result and the behavior that must stay unchanged. A review, question or plan calls for an answer only unless the user also asks for edits.
- Read the relevant section of [the code map](docs/code-map.md), then inspect the current implementation and nearby tests. Check the working tree and preserve unrelated edits.
- Treat README ideas, earlier conversations, mockups and TODOs as context. They do not authorize implementation. If a material decision is ambiguous, ask one focused question. Otherwise use the smallest change that satisfies the request.
- Reuse existing components, utilities, styles and packages. Leave unrelated refactors, formatting, dependency upgrades, lockfile changes and speculative abstractions out of the diff. Introduce a dependency or schema change only when the requested outcome requires it. Explain why.
- Keep public and admin work separate unless the requested behavior crosses both. Preserve existing routes, published links, themes, keyboard behavior and responsive layouts.
- Use verified project and personal information. Never invent outcomes, qualifications, metrics or links. Check whether the CMS supplies the value before changing a fallback.
- Keep secrets and privileged clients server-side. Preserve authorization and publication checks. Do not expose private messages, drafts or credentials in logs, examples or fixtures.
- A code edit does not imply permission to publish content, run remote migrations, send messages, merge or deploy. Follow the user's explicit authorization for those actions.

## Examples of scope

| Request | Expected change | Leave out |
| --- | --- | --- |
| Review project previews | Describe options and trade-offs | Code, dependencies and schema changes |
| Add a preview for one project | Implement the requested interaction and keep its case-study link usable | Other demos, analytics, a new CMS editor or live AI calls |
| Fix mobile spacing | Adjust the affected layout and check adjacent widths | New typography, animations or rewritten copy |

## Finish

- Check the diff against the request. Remove changes you introduced that serve no acceptance criterion.
- For documentation, check links, paths, commands and claims against the source. For code, run relevant tests and type checking. Use the build for routing, rendering or configuration changes. See [verification](docs/code-map.md#verification).
- Report the result, checks run and any gaps. Mention important unrelated findings separately without implementing them. Update guidance when a change makes it inaccurate.
