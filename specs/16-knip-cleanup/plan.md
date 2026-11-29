# Plan

Knip 6.46.1 exits 0 with no config, so no deletions and no `knip.json`. Add `knip: true` to the `with:` block of the `build` job in `.github/workflows/build-check.yml`. No test pins that workflow's inputs.
