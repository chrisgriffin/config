# Plan: CODEOWNERS gives the owner only itself, the gate stub and agent permissions

## Approach

- `.github/CODEOWNERS`: one rule per guarded path, a header saying what the file is for, no `*`.
- `test/codeowners.test.js` (`node:test`, no new dependency): no catch-all in any form (a pattern of only `/` and `*`), every rule owned by `@chrisgriffin` alone, the file lists itself, the gate stub and `.claude/settings.json`, every rule is a literal tracked path (CODEOWNERS globs and git pathspecs disagree), and no `docs_only_paths` glob in `build-check.yml` covers `.github/CODEOWNERS`, matched as the shared CI matches it, a git `:(glob)` pathspec.
- `.github/workflows/build-check.yml` drops `docs_only_paths: .github/CODEOWNERS`: a test now reads the file, and the shared CI's rule is to list only paths no test reads.

## Surfaces touched

- None published: `prettier.json`, `eslint.js` and `tsconfig.json` are unchanged, so no consumer sees a difference.
- cost — a CODEOWNERS-only PR now runs the full verify chain (about a minute) instead of Prettier alone; such PRs are rare.
