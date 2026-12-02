# Tasks

- [x] T001 Confirm `npx knip@6.46.1` exits 0 (nothing to delete, no entry points to declare).
- [x] T002 Pass `knip: true` in `.github/workflows/build-check.yml`.
- [x] T003 Add `test/build-check-workflow.test.js` asserting the `build` job passes `knip: true`; name the Knip step in `CLAUDE.md`'s verify gate.
- [x] T004 Run `npm run verify`; PR closes #16.
