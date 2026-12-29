# Spec: Publish the shared configs under a scope, as @chrisgriffinio/config

## Overview

The configs are on npm as `cg-config`. Packages for the owner's own repos go under an npm scope, and public products keep a plain name. So the package becomes `@chrisgriffinio/config`, under the npm account that already publishes it.

## Scenarios

- A repo runs `npm install --save-dev @chrisgriffinio/config` and points Prettier, ESLint and TypeScript at it.
- A repo on `cg-config` 1.2.0 keeps installing, and sees a deprecation notice that names the new package.
- A repo that installs `github:chrisgriffin/config#v1` as `@chrisgriffin/config` notices nothing.

## Requirements

- The package name, the lockfile, the tests, the docs and the release workflow use the new name.
- The README says what a repo on either older install changes.
- No export, packed file or peer range changes.

## Success criteria

- [ ] The package publishes as `@chrisgriffinio/config` with the same exports: `./prettier`, `./eslint` and `./tsconfig.json`.
- [ ] The README, `CLAUDE.md` and the release workflow use the new name, and the README says what a repo on `cg-config` or the GitHub install changes to move.
- [ ] **Runnable:** `node -p 'require("./package.json").name' | grep -qx '@chrisgriffinio/config'` exits 0. It exits 1 on `develop` today.
- [ ] after-merge: once the release that carries this is out, `npm view @chrisgriffinio/config version` prints a version. It fails with a 404 today.
- [ ] after-merge: once the new name is on npm, `npm view cg-config deprecated` prints a notice that names `@chrisgriffinio/config`. It prints nothing today.
