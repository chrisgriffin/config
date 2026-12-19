# Spec: Remove every copied block of code jscpd finds

**Issue**: [#45](https://github.com/chrisgriffin/config/issues/45)

## Overview

jscpd 5.4.3 finds two copied blocks on `develop`, both in `test/workflow-stubs.test.js`: the indented-block walk that `passedSecrets` and `workflowRunNames` each repeat, and the add-a-person-token loop that the release-pr and gate-stub tests each repeat. Each becomes one helper both places call; no test changes what it asserts.

## Success criteria

- [x] No block of code in the repo is a copy of another: the command below finds none.
- [x] Each copy becomes one shared piece that both places use, never a catch-all file.
- [x] No test is deleted or weakened to remove a copy.
- [x] **Runnable:** `npx --yes jscpd@5.4.3 --silent --threshold 0 $(git ls-files '*.js' '*.mjs' '*.cjs' '*.jsx' '*.ts' '*.tsx' '*.css' '*.scss' '*.sh' '*.zsh' '*.py' ':!specs' ':!.specify' ':!**/fixtures/**' ':!**/__snapshots__/**' ':!public' ':!**/public/**' ':!*.d.ts' ':!*.min.*')` exits 0 (exits 1 on `develop`).

## Needs from Chris

none
