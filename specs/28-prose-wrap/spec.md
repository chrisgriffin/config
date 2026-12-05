# Spec: Prettier joins Markdown paragraphs onto one line

**Issue**: [#28](https://github.com/chrisgriffin/config/issues/28)

## Overview

The shared Prettier config leaves `proseWrap` at its default, `preserve`, so every Markdown paragraph keeps the line breaks its author typed and the fleet's docs are wrapped inconsistently. Setting `proseWrap: "never"` joins each paragraph onto one line, and `prettier --check` in each repo's verify gate then refuses a new hard break.

## Success criteria

- [x] `prettier.json` sets `"proseWrap": "never"`, and the README's Prettier section says so.
- [x] The consumer test fails if the resolved config's `proseWrap` is not `"never"`, and checks that a hard-wrapped paragraph is joined.
- [x] This repo's own Markdown is reformatted; `npm run verify` and Knip green.
- [x] **Runnable:** `node -e 'const c=require("./prettier.json"); process.exit(c.proseWrap==="never"?0:1)'` exits 0 (exits 1 on `develop`).

## Needs from Chris

none
