# Spec: CODEOWNERS gives the owner only itself, the gate stub and agent permissions

**Issue**: [#33](https://github.com/chrisgriffin/config/issues/33)

## Overview

`.github/CODEOWNERS` is `* @chrisgriffin`. The operator's merge lane now reads this file and holds a passing PR only if it changes a path the file gives the owner (the last matching pattern decides), so the catch-all holds every PR. This repo holds shared Prettier, ESLint and TypeScript configs; nothing in it grades a PR, decides a merge or holds a secret except the Evaluator gate stub and the agent permissions file.

## Success criteria

- [x] `.github/CODEOWNERS` has no `*` rule and gives `@chrisgriffin` only: itself, `.claude/settings.json`, `.github/workflows/evaluator-gate.yml`; not the shared configs, CI, tests or docs.
- [x] A test in `test/` fails if the file regains `*`, names an owner other than `@chrisgriffin`, or stops listing itself, and `build-check.yml` no longer counts `.github/CODEOWNERS` as docs-only, so that test runs on a PR that changes it.
- [x] **Runnable:** `npm run verify` and `npx --yes knip@6.46.1` pass.

## Out of scope

- The other fleet repos' CODEOWNERS: one PR each.
