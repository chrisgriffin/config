// Every stub calls its chrisgriffin/workflows body at `develop`, and
// release-pr passes only the secret its body declares there, no person's
// token (#42), and the release stub publishes to npm (#60). The workflows are read as text: no YAML dependency.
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

// The lines indented under the first line `key` matches, blank and comment
// lines dropped; null when no line matches.
function blockUnder(text, key) {
  const lines = text.split("\n")
  const start = lines.findIndex(line => key.test(line))
  if (start === -1) return null
  const indent = lines[start].match(/^ */)[0].length
  const body = []
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim()
    if (trimmed === "" || trimmed.startsWith("#")) continue
    if (line.match(/^ */)[0].length <= indent) break
    body.push(line)
  }
  return body
}

// The names of the secrets passed under a `secrets:` block, comments dropped.
function passedSecrets(text) {
  const body = blockUnder(text, /^\s+secrets:\s*$/) ?? []
  return body.map(line => line.trim().split(":")[0].trim())
}

// Adding an OPS_GH_TOKEN or a TARGET_TOKEN line after the line `anchor` finds
// in `text` puts that secret in passedSecrets.
function assertPersonTokensCaught(text, anchor) {
  assert.match(text, anchor, "the fixture finds the line")
  for (const secret of ["OPS_GH_TOKEN", "TARGET_TOKEN"]) {
    const added = text.replace(
      anchor,
      (line, pad) => `${line}\n${pad}${secret}: \${{ secrets.${secret} }}`,
    )
    assert.ok(passedSecrets(added).includes(secret), `${secret} is caught`)
  }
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
  assertPersonTokensCaught(text, anchor)
  const commented = text.replace(
    anchor,
    (line, pad) =>
      `${line}\n${pad}# OPS_GH_TOKEN: \${{ secrets.OPS_GH_TOKEN }}`,
  )
  assert.deepEqual(passedSecrets(commented), ["RELEASE_PR_TOKEN"])
})

// The `key: value` lines indented under `key:`, comments dropped.
function pairsUnder(text, key) {
  const body = blockUnder(text, new RegExp(`^\\s+${key}:\\s*$`)) ?? []
  return Object.fromEntries(
    body.map(line => {
      const [name, ...value] = line.trim().split(":")
      return [name, value.join(":").trim()]
    }),
  )
}

test("a release publishes to npm with provenance, and can be run again by hand", () => {
  const text = read("create-github-release.yml")
  assert.deepEqual(pairsUnder(text, "with"), {
    floating_major_tag: "true",
    npm_registry_url: "https://registry.npmjs.org",
    npm_scope: '"@chrisgriffinio"',
    npm_provenance: "true",
  })
  assert.deepEqual(pairsUnder(text, "permissions"), {
    contents: "write",
    "id-token": "write",
  })
  assert.deepEqual(pairsUnder(text, "secrets"), {
    NPM_TOKEN: "${{ secrets.NPM_TOKEN }}",
  })
  assert.match(text, /^ {2}workflow_dispatch:$/m)
  assert.match(text, /github\.event_name == 'workflow_dispatch' \|\|/)
})
