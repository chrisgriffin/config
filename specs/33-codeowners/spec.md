# Spec: CODEOWNERS keeps the bootstrap rule, pinned by a test

**Issue**: [#33](https://github.com/chrisgriffin/config/issues/33)

## Overview

`.github/CODEOWNERS` is `* @chrisgriffin`, the fleet's bootstrap rule for every repo: GitHub requests the owner's review on every PR. This spec first set out to narrow the file to itself, the Evaluator gate stub and the agent permissions, on the premise that the operator's merge lane reads it and holds a passing PR only for a path it gives the owner. That premise is false (see Corrections), so the file keeps `* @chrisgriffin`, and what remains is a test that pins it and a CI change so that test runs when the file changes.

## Success criteria

- [x] `.github/CODEOWNERS` keeps `* @chrisgriffin`, the fleet's bootstrap rule; it is not narrowed.
- [x] A test in `test/` fails if the file loses the `* @chrisgriffin` rule or names an owner other than `@chrisgriffin`, and `build-check.yml` no longer counts `.github/CODEOWNERS` as docs-only, so that test runs on a PR that changes it.
- [x] **Runnable:** `npm run verify` and `npx --yes knip@6.46.1` pass.

## Corrections

- **Withdrawn: "`.github/CODEOWNERS` has no `*` rule and gives `@chrisgriffin` only: itself, `.claude/settings.json`, `.github/workflows/evaluator-gate.yml`; not the shared configs, CI, tests or docs."** The PR #34 review disproved its premise: the merge lane does not read this file. It holds a PR here on its own path lists, so this file only drives GitHub's review request, and the fleet's bootstrap rule requires `* @chrisgriffin`. Narrowing would fix nothing and would drop the owner's review request from PRs that still wait for him (`release/next`, CI changes).
- **Re-measured: the test criterion.** It said the test fails if the file "regains `*` … or stops listing itself"; with the narrowing withdrawn, it fails if the file loses `* @chrisgriffin`. The owner check and the docs-only change are unchanged.

## Out of scope

- The other fleet repos' CODEOWNERS.
- Narrowing this file once the merge lane reads CODEOWNERS: that needs the lane change and a change to the bootstrap rule first, and its own issue.
