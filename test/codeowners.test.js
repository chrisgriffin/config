// `.github/CODEOWNERS` keeps the fleet's bootstrap rule, `* @chrisgriffin`
// (#33): GitHub requests the owner's review on every PR, and no rule names
// another owner. `build-check.yml` leaves it off `docs_only_paths`, so this
// test runs on a PR that changes it.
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

// The value of `docs_only_paths:` in a workflow: a plain or quoted scalar, or
// a block scalar's indented lines; empty when the key is absent.
const docsOnlyPaths = workflow => {
  const lines = workflow.split("\n")
  const at = lines.findIndex(l => /^\s*docs_only_paths:/.test(l))
  if (at === -1) return []
  const indent = lines[at].search(/\S/)
  let value = lines[at].replace(/^\s*docs_only_paths:\s*/, "")
  if (/^[|>][-+]?\s*$/.test(value)) {
    value = lines
      .slice(at + 1)
      .filter((l, i, all) =>
        all.slice(0, i + 1).every(x => !x.trim() || x.search(/\S/) > indent),
      )
      .join(" ")
  }
  return value
    .replace(/#.*$/, "")
    .replace(/^["']|["']$/g, "")
    .split(/\s+/)
    .filter(Boolean)
}

// Matched the way the reusable workflow does it: a git `:(glob)` pathspec.
const globMatches = (glob, path) =>
  execFileSync("git", ["ls-files", "--", `:(glob)${glob}`], {
    cwd: ROOT,
    encoding: "utf8",
  })
    .split("\n")
    .includes(path)

const RULES = rules(
  readFileSync(new URL("../.github/CODEOWNERS", import.meta.url), "utf8"),
)

test("CODEOWNERS keeps the bootstrap rule `* @chrisgriffin`", () => {
  assert.ok(
    RULES.some(
      r => r.pattern === "*" && r.owners.join(" ") === "@chrisgriffin",
    ),
  )
})

test("#36 every CLAUDE.md, at any depth, is @chrisgriffin's", () => {
  assert.ok(
    RULES.some(
      r => r.pattern === "CLAUDE.md" && r.owners.join(" ") === "@chrisgriffin",
    ),
  )
})

test("every rule is @chrisgriffin's alone", () => {
  for (const { pattern, owners } of RULES) {
    assert.deepEqual(owners, ["@chrisgriffin"], pattern)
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
  for (const glob of docsOnlyPaths(workflow)) {
    assert.ok(!globMatches(glob, ".github/CODEOWNERS"), glob)
  }
})

test("every form of docs_only_paths that covers CODEOWNERS is caught", () => {
  const covers = workflow =>
    docsOnlyPaths(workflow).some(g => globMatches(g, ".github/CODEOWNERS"))
  for (const workflow of [
    "    with:\n      docs_only_paths: .github/CODEOWNERS\n",
    "      docs_only_paths: .github/**\n",
    '      docs_only_paths: "docs/** .github/*"\n',
    "      docs_only_paths: '**/CODEOWNERS'\n",
    "      docs_only_paths: >-\n        docs/**\n        .github/**\n      knip: true\n",
  ]) {
    assert.ok(covers(workflow), workflow)
  }
  for (const workflow of [
    "      knip: true\n",
    "      docs_only_paths: docs/** README.md\n",
    "      docs_only_paths: >-\n        docs/**\n      knip: .github/**\n",
  ]) {
    assert.ok(!covers(workflow), workflow)
  }
})
