// `.github/CODEOWNERS` is the list of what waits for the owner: the merge
// lane holds a passing PR only when it touches a path this file gives
// @chrisgriffin (#33). So it lists the Evaluator gate stub, the agent
// permissions and itself, and never `*`. `build-check.yml` leaves it off
// `docs_only_paths`, so this test runs on a PR that changes it.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("..", import.meta.url))

const rules = text =>
  text
    .split("\n")
    .map(line => line.trim())
    .filter(line => line && !line.startsWith("#"))
    .map(line => {
      const [pattern, ...owners] = line.split(/\s+/)
      return { pattern, owners }
    })

const RULES = rules(
  readFileSync(new URL("../.github/CODEOWNERS", import.meta.url), "utf8"),
)

test("CODEOWNERS has rules and no catch-all", () => {
  assert.ok(RULES.length > 0)
  assert.deepEqual(
    RULES.filter(r => /^\/?\*\*?$/.test(r.pattern)),
    [],
  )
})

test("every rule is @chrisgriffin's alone", () => {
  for (const { pattern, owners } of RULES) {
    assert.deepEqual(owners, ["@chrisgriffin"], pattern)
  }
})

test("CODEOWNERS lists itself and the Evaluator gate stub", () => {
  const patterns = RULES.map(r => r.pattern)
  assert.ok(patterns.includes("/.github/CODEOWNERS"))
  assert.ok(patterns.includes("/.github/workflows/evaluator-gate.yml"))
})

test("every listed path is tracked, so a rename cannot drop a guard silently", () => {
  for (const { pattern } of RULES) {
    const path = pattern.replace(/^\//, "").replace(/\/$/, "")
    const files = execFileSync("git", ["ls-files", "--", path], {
      cwd: ROOT,
      encoding: "utf8",
    }).trim()
    assert.ok(files, `${pattern} matches no tracked file`)
  }
})

test("the parser reads a catch-all and a second owner the way the checks need", () => {
  assert.deepEqual(rules("# c\n* @chrisgriffin\n/a @chrisgriffin @other\n"), [
    { pattern: "*", owners: ["@chrisgriffin"] },
    { pattern: "/a", owners: ["@chrisgriffin", "@other"] },
  ])
})

test("build-check.yml does not count CODEOWNERS as docs-only", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/build-check.yml", import.meta.url),
    "utf8",
  )
  assert.doesNotMatch(workflow, /^\s*docs_only_paths:.*CODEOWNERS/m)
})
