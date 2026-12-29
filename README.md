# config

Shared Prettier, ESLint and TypeScript configs. A repo installs this package and extends what it needs, so a style or rule is decided once, here.

## Install

```sh
npm install --save-dev @chrisgriffinio/config
```

The lockfile pins the version, so a repo picks up a new release with `npm update @chrisgriffinio/config`.

## Moving from an older install

**From `cg-config`**, the package's name on npm up to 1.2.0: run `npm uninstall cg-config`, then the install above, and change every `cg-config/…` to `@chrisgriffinio/config/…`.

**From GitHub:** a repo that lists `"@chrisgriffin/config": "github:chrisgriffin/config#v1"` keeps working as it is. `v1` moves with every `1.x` release, and npm 12 refuses it unless the repo's `.npmrc` sets `allow-git=root`. To move:

1. Run `npm uninstall @chrisgriffin/config`, then the install above.
2. Change every `@chrisgriffin/config/…` to `@chrisgriffinio/config/…`: the `prettier` line in `package.json`, the import in `eslint.config.mjs` and the `extends` in `tsconfig.json`.
3. Remove `allow-git` from `.npmrc` if nothing else comes from git.

## Prettier

In `package.json`:

```json
{ "prettier": "@chrisgriffinio/config/prettier" }
```

No semicolons, no parentheses around a lone arrow-function parameter, and each paragraph of prose on one line (`proseWrap: never`), so a Markdown paragraph wrapped by hand fails `prettier --check`. A Markdown hard break (two trailing spaces or a trailing `\`) is kept. The setting reflows YAML too: a folded block scalar (`>`) is joined onto one line. Two kinds of file keep their wrapping (`preserve`), because the shared CI checks them line by line: `CLAUDE.md`, whose lines are capped at 400 characters, and the fleet docs whose fixed blocks are hashed against the operator's wrapped templates (`docs/adr/README.md`, `docs/architecture.md`, `docs/releasing.md`, `docs/testing.md`). Everything else is Prettier's default.

## ESLint

In `eslint.config.mjs`, spread the base first and add the repo's own files, globals and rules after it:

```js
import base from "@chrisgriffinio/config/eslint"
import globals from "globals"

export default [
  ...base,
  { files: ["app/**"], languageOptions: { globals: globals.browser } },
]
```

The base is ESLint's recommended rules on every file, typescript-eslint's recommended rules on TypeScript files, and Node globals. It needs ESLint 9, and TypeScript 5.0 to 6.0 in a repo with TypeScript files.

## TypeScript

In `tsconfig.json`, extend the base and set what is the repo's own: `module`, `moduleResolution`, `lib`, `jsx`, `include`, and whether it emits.

```json
{
  "extends": "@chrisgriffinio/config/tsconfig.json",
  "compilerOptions": { "module": "NodeNext", "moduleResolution": "NodeNext" },
  "include": ["src"]
}
```

The base turns on `strict` and `isolatedModules`, targets ES2022, and sets the interop options the repos that install it already used.

## Changing a config

A change here reaches every repo that installs it on its next update, so a stricter rule is a change to all of them. `npm run verify` packs the package, installs it in a throwaway project and checks each config from there.

Merging the `release/next` pull request into `main` cuts the GitHub Release, moves `v1` and publishes to npm. If only the publish fails, run the Create GitHub Release workflow by hand on `main`.
