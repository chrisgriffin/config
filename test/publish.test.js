// What npm needs before a release can publish this package (#60), and what
// the package holds.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const PKG = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url)),
)

test("the package can be published, publicly, to npm", () => {
  assert.equal(PKG.name, "@chrisgriffinio/config")
  assert.notEqual(PKG.private, true)
  assert.deepEqual(PKG.publishConfig, {
    access: "public",
    registry: "https://registry.npmjs.org",
  })
})

// npm refuses a publish whose provenance names a repository other than this.
test("the package names the repository its provenance is signed for", () => {
  assert.deepEqual(PKG.repository, {
    type: "git",
    url: "git+https://github.com/chrisgriffin/config.git",
  })
})

test("the package holds the three configs and nothing else of the repo's", () => {
  const run = spawnSync("npm", ["pack", "--dry-run", "--json"], {
    cwd: ROOT,
    encoding: "utf8",
  })
  assert.equal(run.status, 0, run.stderr)
  // npm 12 prints an object keyed by package name, earlier ones an array.
  const [packed] = Object.values(JSON.parse(run.stdout))
  assert.deepEqual(packed.files.map(file => file.path).sort(), [
    "LICENSE",
    "README.md",
    "eslint.js",
    "package.json",
    "prettier.json",
    "tsconfig.json",
  ])
})
