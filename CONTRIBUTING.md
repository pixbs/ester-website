# Contributing

This is one person's portfolio. Only collaborators can open pull requests. If you see something wrong, open an issue.

## From issue to merge

1. Every change starts as an issue, and the issue says when it is done.
2. Branch from `main`: `<type>/<issue>-<slug>`, for example `feat/12-first-screen`.
3. Open one pull request per issue. Its title is a Conventional Commit (`feat: first screen`). Its description starts with `Closes #12`, then says in up to three lines what changed, then names the design it was compared with.
4. When the required checks pass, the pull request is squash-merged. The commit takes the pull request's title.

Above roughly 800 hand-written lines, the issue is split.

## What the checks enforce

| Check         | Enforces                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conventions` | No tool attribution in the title, the description, the branch name or any commit's message, author or committer. No bot as author. A Conventional Commit title. A linked issue. |
| `ci`          | Format, lint, types, generated files up to date, the dependency audit, migrations, tests and the production build.                                                              |
| CodeQL        | No alert at high or above.                                                                                                                                                      |

`main` takes squash merges of up-to-date branches only, and nobody bypasses that. The preview deployment becomes a fourth check when the Vercel project exists.

## Dependencies

Once a month a person runs a round: `pnpm outdated`, `pnpm audit`, then the checks, and opens one pull request with what is safe to move. A finding at high or above is fixed at once, not at the next round. GitHub alerts on vulnerable dependencies; `ci` fails on high or above. A finding that has no fix, or that no visitor can reach, stays with one line in `pnpm-workspace.yaml` that says why. Payload stays on the beta line until the stable release (issue 25). Dependabot and Renovate open no pull requests here: a bot may not be an author here, and its pull requests would fail `conventions`.

## No tool attribution

Commits, pull requests, issues and comments carry no co-author line for a tool, no "generated with" footer and no session link, and a branch carries no tool's name. The commit hook removes such lines, and `conventions` fails on what is left.
