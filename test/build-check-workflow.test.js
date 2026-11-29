// The build stub's `with:` block is the only place this repo turns the shared
// Node CI's Knip step on; dropping the input leaves `npm run verify` green and
// Knip silently off (#16). The workflow is read as text: no YAML dependency.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const WORKFLOW = readFileSync(
  new URL("../.github/workflows/build-check.yml", import.meta.url),
  "utf8",
)

const indentOf = line => line.match(/^ */)[0].length

// The lines of the block opened by `key:` at `indent`, comments and blank
// lines dropped, ending where a line at `indent` or less starts.
function block(lines, key, indent) {
  const start = lines.findIndex(
    line => indentOf(line) === indent && line.trim() === `${key}:`,
  )
  if (start === -1) return null
  const body = []
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim()
    if (trimmed === "" || trimmed.startsWith("#")) continue
    if (indentOf(line) <= indent) break
    body.push(line)
  }
  return body
}

function buildWith(text) {
  const jobs = block(text.split("\n"), "jobs", 0)
  assert.ok(jobs, "build-check.yml has a top-level `jobs:`")
  const build = block(jobs, "build", 2)
  assert.ok(build, "build-check.yml has a `build` job")
  const withBlock = block(build, "with", 4)
  assert.ok(withBlock, "the `build` job has a `with:` block")
  return Object.fromEntries(
    withBlock
      .filter(line => indentOf(line) === 6)
      .map(line => {
        const [key, ...rest] = line.trim().split(":")
        const value = rest
          .join(":")
          .replace(/\s+#.*$/, "")
          .trim()
          .replace(/^(["'])(.*)\1$/, "$2")
        return [key.trim(), value]
      }),
  )
}

test("the build job passes knip: true to the shared Node CI", () => {
  assert.equal(buildWith(WORKFLOW).knip, "true")
})

test("the check fails when the knip input is dropped, commented or off", () => {
  const without = WORKFLOW.replace(/^ {6}knip: true\n/m, "")
  assert.notEqual(without, WORKFLOW, "the fixture removed the line")
  assert.equal(buildWith(without).knip, undefined)
  const commented = WORKFLOW.replace(/^ {6}knip: true$/m, "      # knip: true")
  assert.equal(buildWith(commented).knip, undefined)
  const off = WORKFLOW.replace(/^ {6}knip: true$/m, "      knip: false")
  assert.equal(buildWith(off).knip, "false")
})

test("a knip input outside the build job's with: block does not count", () => {
  const moved = WORKFLOW.replace(/^ {6}knip: true\n/m, "").replace(
    /^ {6}NODE_AUTH_TOKEN:/m,
    "      knip: true\n      NODE_AUTH_TOKEN:",
  )
  assert.equal(buildWith(moved).knip, undefined)
})
