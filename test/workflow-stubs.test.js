// Every stub calls its chrisgriffin/workflows body at `develop`, release-pr
// passes only the secret its body declares there, the gate stub passes the
// loop App's secrets and no person's token (#42), and it listens for the CI
// workflow this repo actually names (#37). The workflows are read
// as text: no YAML dependency.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"

const DIR = new URL("../.github/workflows/", import.meta.url)
const read = name => readFileSync(new URL(name, DIR), "utf8")
const STUBS = readdirSync(DIR)
  .filter(name => /\.ya?ml$/.test(name))
  .map(name => [name, read(name)])

// Every `uses:` of a chrisgriffin/workflows body, comments dropped, with the
// ref it pins.
function reusableRefs(text) {
  return text
    .split("\n")
    .filter(line => !line.trim().startsWith("#"))
    .map(line =>
      line.match(
        /^\s*-?\s*uses:\s*["']?chrisgriffin\/workflows\/\.github\/workflows\/(_reusable-[a-z-]+\.yml)@([^\s"'#]+)/,
      ),
    )
    .filter(Boolean)
    .map(([, body, ref]) => ({ body, ref }))
}

// The names of the secrets passed under a `secrets:` block, comments dropped.
function passedSecrets(text) {
  const lines = text.split("\n")
  const start = lines.findIndex(line => /^\s+secrets:\s*$/.test(line))
  if (start === -1) return []
  const indent = lines[start].match(/^ */)[0].length
  const names = []
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim()
    if (trimmed === "" || trimmed.startsWith("#")) continue
    if (line.match(/^ */)[0].length <= indent) break
    names.push(trimmed.split(":")[0].trim())
  }
  return names
}

// The `workflows:` list under `workflow_run:`, flow or block form.
function workflowRunNames(text) {
  const lines = text.split("\n")
  const start = lines.findIndex(line => /^\s+workflow_run:\s*$/.test(line))
  if (start === -1) return null
  const indent = lines[start].match(/^ */)[0].length
  const body = []
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim()
    if (trimmed === "" || trimmed.startsWith("#")) continue
    if (line.match(/^ */)[0].length <= indent) break
    body.push(line)
  }
  const at = body.findIndex(line => /^\s*workflows:/.test(line))
  if (at === -1) return null
  const unquote = s => s.trim().replace(/^(["'])(.*)\1$/, "$2")
  const flow = body[at].match(/workflows:\s*\[(.*)\]/)
  if (flow) return flow[1].split(",").map(unquote).filter(Boolean)
  const own = body[at].match(/^ */)[0].length
  const names = []
  for (const line of body.slice(at + 1)) {
    if (line.match(/^ */)[0].length <= own && !line.trim().startsWith("-"))
      break
    const item = line.match(/^\s*-\s*(.+)$/)
    if (!item) break
    names.push(unquote(item[1].replace(/\s+#.*$/, "")))
  }
  return names
}

const nameOf = text => {
  const line = text.split("\n").find(l => /^name:/.test(l))
  return line
    ? line
        .replace(/^name:/, "")
        .trim()
        .replace(/^(["'])(.*)\1$/, "$2")
    : null
}

test("every stub calls its chrisgriffin/workflows body at develop", () => {
  const all = STUBS.flatMap(([name, text]) =>
    reusableRefs(text).map(ref => ({ name, ...ref })),
  )
  assert.ok(all.length > 0, "the stubs call at least one reusable body")
  for (const { name, body, ref } of all)
    assert.equal(ref, "develop", `${name} calls ${body}@${ref}`)
})

test("a body pinned at v1, a tag or a SHA fails the check, quoted or not", () => {
  const line =
    "    uses: chrisgriffin/workflows/.github/workflows/_reusable-node-ci.yml@"
  assert.deepEqual(reusableRefs(`${line}v1`), [
    { body: "_reusable-node-ci.yml", ref: "v1" },
  ])
  assert.equal(reusableRefs(`${line}v1.2.0`)[0].ref, "v1.2.0")
  assert.equal(reusableRefs(`${line}${"a".repeat(40)}`)[0].ref, "a".repeat(40))
  const quoted = `    uses: "chrisgriffin/workflows/.github/workflows/_reusable-node-ci.yml@v1"`
  assert.equal(reusableRefs(quoted)[0].ref, "v1")
  const step = `      - uses: chrisgriffin/workflows/.github/workflows/_reusable-node-ci.yml@v1 # pin`
  assert.equal(reusableRefs(step)[0].ref, "v1")
  assert.deepEqual(reusableRefs(`    # ${line.trim()}v1`), [])
})

test("release-pr passes RELEASE_PR_TOKEN and nothing else", () => {
  assert.deepEqual(passedSecrets(read("release-pr.yml")), ["RELEASE_PR_TOKEN"])
})

test("an OPS_GH_TOKEN or TARGET_TOKEN line in release-pr fails the check", () => {
  const text = read("release-pr.yml")
  const anchor = /^( +)RELEASE_PR_TOKEN: .*$/m
  assert.match(text, anchor, "the fixture finds the line")
  for (const secret of ["OPS_GH_TOKEN", "TARGET_TOKEN"]) {
    const added = text.replace(
      anchor,
      (line, pad) => `${line}\n${pad}${secret}: \${{ secrets.${secret} }}`,
    )
    assert.ok(passedSecrets(added).includes(secret), `${secret} is caught`)
  }
  const commented = text.replace(
    anchor,
    (line, pad) =>
      `${line}\n${pad}# OPS_GH_TOKEN: \${{ secrets.OPS_GH_TOKEN }}`,
  )
  assert.deepEqual(passedSecrets(commented), ["RELEASE_PR_TOKEN"])
})

test("the gate stub passes the loop App's secrets and no person's token", () => {
  assert.deepEqual(passedSecrets(read("evaluator-gate.yml")), [
    "EVALUATOR_FIRE_TOKEN",
    "AUTOFIX_FIRE_TOKEN",
    "LOOP_APP_ID",
    "LOOP_APP_PRIVATE_KEY",
  ])
})

test("an OPS_GH_TOKEN or TARGET_TOKEN line in the gate stub fails the check", () => {
  const text = read("evaluator-gate.yml")
  const anchor = /^( +)LOOP_APP_PRIVATE_KEY: .*$/m
  assert.match(text, anchor, "the fixture finds the line")
  for (const secret of ["OPS_GH_TOKEN", "TARGET_TOKEN"]) {
    const added = text.replace(
      anchor,
      (line, pad) => `${line}\n${pad}${secret}: \${{ secrets.${secret} }}`,
    )
    assert.ok(passedSecrets(added).includes(secret), `${secret} is caught`)
  }
})

test("the gate stub's workflow_run names build-check.yml's name", () => {
  const ci = nameOf(read("build-check.yml"))
  assert.equal(ci, "Build Check")
  assert.deepEqual(workflowRunNames(read("evaluator-gate.yml")), [ci])
})

test("a renamed, dropped or block-form workflow_run list is read as written", () => {
  const gate = read("evaluator-gate.yml")
  const flow = /^( +)workflows: \[Build Check\]$/m
  assert.match(gate, flow, "the fixture finds the line")
  const renamed = gate.replace(flow, "$1workflows: [Build]")
  assert.deepEqual(workflowRunNames(renamed), ["Build"])
  const quoted = gate.replace(flow, '$1workflows: ["Build Check"]')
  assert.deepEqual(workflowRunNames(quoted), ["Build Check"])
  const block = gate.replace(flow, "$1workflows:\n$1  - Build Check")
  assert.deepEqual(workflowRunNames(block), ["Build Check"])
  const dropped = gate.replace(/^ +workflows: \[Build Check\]\n/m, "")
  assert.equal(workflowRunNames(dropped), null)
})
