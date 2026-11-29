# Spec: Clear Knip findings and turn on the knip input

**Issue**: [#16](https://github.com/chrisgriffin/config/issues/16)

## Overview

The shared Node CI has an opt-in `knip` input that runs Knip pinned to one version. Knip 6.46.1 already exits 0 on this repo with no `knip.json`, so nothing needs deleting or declaring; the stub only has to pass `knip: true`.

## Success criteria

- [x] Everything Knip reports that is truly unused is deleted.
- [x] Each real entry point Knip cannot see is declared in this repo's `knip.json`, the only config file this adds.
- [x] The repo's call of the shared Node CI passes `knip: true`.
- [x] **Runnable:** `grep -c 'knip: true' .github/workflows/build-check.yml` prints `1` (it prints `0` on `develop`).
- [x] The repo's own verify gate is green.

## Needs from Chris

none
