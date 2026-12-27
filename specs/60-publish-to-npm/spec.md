# Spec: Publish @chrisgriffin/config to npm

## Overview

`@chrisgriffin/config` can only be installed from GitHub, and npm 12 refuses a git dependency unless the project allows it. A release publishes it to the public npm registry too, under the same name, and the git install keeps working.

## Scenarios

- A repo runs `npm install --save-dev @chrisgriffin/config` on any npm, with no git setting, and points Prettier, ESLint and TypeScript at it.
- A repo that still installs `github:chrisgriffin/config#v1` notices nothing.
- A publish fails after the GitHub Release is made. The release workflow is run by hand on `main` and publishes that version.

## Requirements

- The package is publishable, public, and names this repository, which npm checks against the provenance.
- The release stub asks the shared body to publish to `https://registry.npmjs.org` with provenance and passes `NPM_TOKEN` by name.
- The tests use the packed package, never the checkout.
- No export, packed file or peer range changes.

## Success criteria

- [ ] A release publishes `@chrisgriffin/config` to the public npm registry with provenance, and a failed publish can be run again by hand.
- [ ] The tests install the packed package into a throwaway project and use all three configs from there.
- [ ] `github:chrisgriffin/config#v1` still installs, and a release still moves `v1`.
- [ ] The README and `CLAUDE.md` give the npm install.
- [ ] **Runnable:** `node --test test/publish.test.js` exits 0. The work adds the file, so it exits 1 on `develop` today.
