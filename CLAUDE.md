# config — context for Claude

Shared Prettier, ESLint and TypeScript configs that every repo in the fleet
installs as `github:chrisgriffin/config#v1`. A change here reaches every repo
on its next `npm update`, so a stricter rule is a change to all of them.

Verify gate: `npm run verify`, then `npx --yes knip@6.46.1`.
