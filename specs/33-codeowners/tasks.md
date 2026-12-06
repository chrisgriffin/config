# Tasks: CODEOWNERS keeps the bootstrap rule, pinned by a test

- [x] T001 `test/codeowners.test.js`, red against the docs-only line.
- [x] T002 `build-check.yml` drops `docs_only_paths`; `.github/CODEOWNERS` stays `* @chrisgriffin`.
- [x] T003 `npm run verify` and Knip green; PR closes #33.
