# Spec: Prettier joins Markdown paragraphs onto one line

**Issue**: [#28](https://github.com/chrisgriffin/config/issues/28)

## Overview

The shared Prettier config leaves `proseWrap` at its default, `preserve`, so every Markdown paragraph keeps the line breaks its author typed and the fleet's docs are wrapped inconsistently. Setting `proseWrap: "never"` joins each paragraph onto one line, and `prettier --check` in each repo's verify gate then refuses a paragraph wrapped by hand; a Markdown hard break (two trailing spaces or a trailing `\`) is kept. The setting is not Markdown-only: Prettier also reflows YAML prose under it, joining a folded block scalar (`>`) onto one line.

## Success criteria

- [x] `prettier.json` sets `"proseWrap": "never"`, and the README's Prettier section says so.
- [x] `CLAUDE.md` and the four fleet docs with hashed fixed blocks keep `proseWrap: preserve`, since the shared CI checks them line by line (the 400-char `CLAUDE.md` cap, the template hashes).
- [x] The consumer test fails if the resolved config's `proseWrap` is not `"never"`, and checks that a hard-wrapped paragraph is joined.
- [x] This repo's own Markdown is reformatted; `npm run verify` and Knip green.
- [x] **Runnable:** `node -e 'const c=require("./prettier.json"); process.exit(c.proseWrap==="never"?0:1)'` exits 0 (exits 1 on `develop`).

## Needs from Chris

none
