# Plan

Both copies live in `test/workflow-stubs.test.js`, so both helpers stay there. `blockUnder(text, key)` returns the lines indented under the first line `key` matches, blank and comment lines dropped, or null; `passedSecrets` maps it to names (an absent block is still `[]`) and `workflowRunNames` reads its list from it (an absent block is still `null`). `assertPersonTokensCaught(text, anchor)` holds the fixture match and the OPS_GH_TOKEN/TARGET_TOKEN loop the two stub tests share. No jscpd marker or `.jscpd.json`.
