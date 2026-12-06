# Plan: CODEOWNERS gives the owner only itself, the gate stub and agent permissions

## Approach

- `.github/CODEOWNERS`: one rule per guarded path, a header saying what the file is for, no `*`.
- `test/codeowners.test.js` (`node:test`, no new dependency): no catch-all, every rule owned by `@chrisgriffin` alone, the file lists itself and the gate stub, every listed path is tracked.
- `.github/workflows/build-check.yml` drops `docs_only_paths: .github/CODEOWNERS`: a test now reads the file, and the shared CI's rule is to list only paths no test reads.

## Surfaces touched

- None published: `prettier.json`, `eslint.js` and `tsconfig.json` are unchanged, so no consumer sees a difference.
- cost — a CODEOWNERS-only PR now runs the full verify chain (about a minute) instead of Prettier alone; such PRs are rare.
