# Claude Instructions — config

Shared Prettier, ESLint and TypeScript configs, published to npm as
`@chrisgriffinio/config`. `github:chrisgriffin/config#v1` stays installable.
How it works, for a person: [`README.md`](README.md).

The fleet rules (spec, branch, commit, PR, and how a CI stub on [chrisgriffin/workflows](https://github.com/chrisgriffin/workflows) couples to check names and rulesets) are the fleet's shared `build.md`, `README.md` and `issue-filing.md`, laid as `.agents/` where the build loop runs; this file never restates them.

## Verify gate

`npm run verify`, then `npx --yes knip@6.46.1`; run both before opening a PR.

## Integration branch

`develop`. `main` is the release branch: each push to `develop` refreshes the
rolling `release/next` PR, and merging it cuts the release and publishes to
npm; never hand-bump `version`.

## Repo rules

- A change here reaches every repo that installs it on its next `npm update`,
  so a stricter rule is a change to all of them.
