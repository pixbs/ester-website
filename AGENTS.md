# Ester Xiao's website: rules for coding agents

The portfolio of Ester Xiao, climate risk analyst. Its goal is a full-time job; its readers are managers and C-level officers in companies and NGOs. Payload CMS 4 (beta), Next.js 16, Postgres on Neon, Vercel. English, German and Traditional Chinese.

## Enforced, not asked

1. No tool attribution anywhere: no co-author trailer or "generated with" line in a commit, pull request, issue or comment, no session link, no tool's name in a branch, no bot as author.
2. A pull request title is a Conventional Commit: `feat: first screen`.
3. A pull request closes one issue: its description starts with `Closes #n`.

The commit hook, `.claude/hooks/guard.js` and the required check `conventions` enforce these. Do not work around them. The repository's rules are set by `scripts/repo/apply-settings.sh` from the files here; a change to them is a pull request.

## From issue to merge

Take one issue. Branch `<type>/<issue>-<slug>` from `main`. Build only what the issue lists; above about 800 hand-written lines, stop and split it. Open one pull request: `Closes #n`, up to three lines on what changed, the design it was compared with. When the required checks pass, merge with `gh pr merge <n> --squash --auto`.

## Private folders

`references/`, `design-kit/` and `content/` are on the owner's machine only and git ignores them. Nothing from their notes goes into code, commits, issues or pull requests. The design and the drafts are read there.

## Content is not code

Ester's texts, photographs, email address, phone number and every legal text are content in the admin. They never appear in code, fixtures, commits or issues. The site never names a client.

## Where things go

- `src/app`: routes. `(frontend)` is the site, `(payload)` the admin.
- `src/data`: the only place that calls Payload for the site.
- `src/collections`, `src/globals`, `src/blocks`, `src/fields`: what the admin holds. A section is a block with a config, and a component in `src/ds/templates` that draws it. A block of a page is done only with its picture for the admin, `public/blocks/<slug>.webp`, which shows neutral content.
- `src/ds`: the design system, in layers: `atoms`, `molecules`, `organisms`, `templates`. Each is built from the layer below. Never style a one-off. No part assumes a text, a language, a number of items or that a picture is there.
- `src/ds/atoms/tokens.css`: the only file that holds raw values; stylelint enforces it.
- `src/i18n`: addresses, and the words of the interface in each language.
- `src/consent`: what needs a yes, and the statistics it switches on.

Climate is blue on this site, not green.

## Payload and Next.js

- This is Payload 4 beta. The types and docs in `node_modules` and `payloadcms.com/docs/beta` win over memory. Always write out `depth`, `locale`, `fallbackLocale`, `versions` and access.
- Reuse first: Payload's slug field, drafts, localisation, uploads, blocks, form builder, jobs queue, MCP plugin and rich text come before code of our own.
- Read before writing code for either: Payload's agent skill at `node_modules/payload/skills/payload/SKILL.md`, and the docs Next.js ships at `node_modules/next/dist/docs/`.

## Smallest diff that passes

Only what the issue lists. No export without a caller. A comment is one sentence that says why. An admin description is one line or absent. A test asserts a behaviour the issue lists.

## The database

- The local database is a sandbox: when the migration tool asks a question, wipe it.
- Only `payload migrate` in a build ever touches preview or production. No dev server, test or seed does.
- One migration when the feature is finished. A migration only adds or only removes; a removing one merges alone, and after it production is fixed forward.
