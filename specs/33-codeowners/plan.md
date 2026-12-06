# Plan: CODEOWNERS keeps the bootstrap rule, pinned by a test

## Approach

- `.github/CODEOWNERS`: unchanged, `* @chrisgriffin`.
- `test/codeowners.test.js` (`node:test`, no new dependency): the file carries the rule `* @chrisgriffin`, every rule is owned by `@chrisgriffin` alone, and no `docs_only_paths` glob in `build-check.yml` covers `.github/CODEOWNERS`, matched as the shared CI matches it, a git `:(glob)` pathspec.
- `.github/workflows/build-check.yml` drops `docs_only_paths: .github/CODEOWNERS`: a test now reads the file, and the shared CI's rule is to list only paths no test reads.

## Surfaces touched

- None published: `prettier.json`, `eslint.js` and `tsconfig.json` are unchanged, so no consumer sees a difference.
- cost — a CODEOWNERS-only PR now runs the full verify chain (about a minute) instead of Prettier alone; such PRs are rare.
