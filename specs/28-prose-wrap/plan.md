# Plan

Add `"proseWrap": "never"` to `prettier.json`, with an override keeping `CLAUDE.md` and the four fleet docs with hashed fixed blocks on `preserve`, since the shared CI checks those line by line. `test/consumer.test.js` pins it in the resolved config and formats a hand-wrapped paragraph to one line. Run `npm run format` so this repo's own Markdown passes its own check. Each consumer repo picks it up on its next `npm update @chrisgriffin/config` and reformats in its own PR.
