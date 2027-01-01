// Each config is checked the way a repo uses it: from a throwaway consumer
// that installs the package npm would publish, so its file list, dependencies
// and `exports` map are what resolve `@chrisgriffinio/config/<name>`.
import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import {
  mkdtempSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import { spawnSync } from "node:child_process"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import * as prettier from "prettier"
import { ESLint } from "eslint"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
let dir

const npm = (...args) => {
  const run = spawnSync("npm", args, { cwd: dir, encoding: "utf8" })
  assert.equal(run.status, 0, run.stderr)
}

before(() => {
  dir = mkdtempSync(join(tmpdir(), "config-consumer-"))
  const write = (name, text) => writeFileSync(join(dir, name), text)
  write(
    "package.json",
    JSON.stringify({
      type: "module",
      prettier: "@chrisgriffinio/config/prettier",
    }),
  )
  write(
    "eslint.config.js",
    'import base from "@chrisgriffinio/config/eslint"\n\nexport default [...base]\n',
  )
  write("a.ts", "const unused: number = 1\nexport const cwd = process.cwd()\n")
  write("b.js", "const unused = 1\nexport const home = process.env.HOME\n")
  write("d.cjs", "const unused = 1\nif (!process.env.CI) return\n")
  write(
    "tsconfig.json",
    JSON.stringify({
      extends: "@chrisgriffinio/config/tsconfig.json",
      compilerOptions: {
        noEmit: true,
        module: "NodeNext",
        moduleResolution: "NodeNext",
      },
      files: ["c.ts"],
    }),
  )
  write("c.ts", "export function id(x) {\n  return x\n}\n")
  npm("pack", ROOT)
  const tarball = readdirSync(dir).find(name => name.endsWith(".tgz"))
  // The second is how a repo on the git install lists it: under the name the
  // package had before it was on npm.
  npm(
    "install",
    `./${tarball}`,
    `@chrisgriffin/config@file:./${tarball}`,
    "--prefer-offline",
    "--no-audit",
    "--no-fund",
  )
})

after(() => rmSync(dir, { recursive: true, force: true }))

test("prettier: the fleet style, no semicolons and no parens on a lone arrow parameter", async () => {
  const options = await prettier.resolveConfig(join(dir, "a.js"))
  assert.deepEqual(options, {
    arrowParens: "avoid",
    proseWrap: "never",
    semi: false,
  })
  const out = await prettier.format("const f = (x) => x;\n", {
    ...options,
    parser: "babel",
  })
  assert.equal(out, "const f = x => x\n")
})

test("prettier: a hard-wrapped Markdown paragraph is joined onto one line (#28)", async () => {
  const options = await prettier.resolveConfig(join(dir, "a.md"))
  const out = await prettier.format("One sentence\nwrapped by hand.\n", {
    ...options,
    parser: "markdown",
  })
  assert.equal(out, "One sentence wrapped by hand.\n")
})

test("prettier: CLAUDE.md and the fleet docs the shared CI hashes keep their wrapping (#28)", async () => {
  for (const file of [
    "CLAUDE.md",
    "docs/adr/README.md",
    "docs/architecture.md",
    "docs/releasing.md",
    "docs/testing.md",
  ]) {
    const options = await prettier.resolveConfig(join(dir, file))
    assert.equal(options.proseWrap, "preserve", file)
  }
  const other = await prettier.resolveConfig(join(dir, "docs/other.md"))
  assert.equal(other.proseWrap, "never")
})

test("eslint: recommended rules on JS and TS, typescript-eslint on TS only, Node globals", async () => {
  const results = await new ESLint({ cwd: dir }).lintFiles(["a.ts", "b.js"])
  const rules = Object.fromEntries(
    results.map(r => [
      r.filePath.split("/").pop(),
      r.messages.map(m => m.ruleId),
    ]),
  )
  assert.deepEqual(rules["a.ts"], ["@typescript-eslint/no-unused-vars"])
  assert.deepEqual(rules["b.js"], ["no-unused-vars"])
})

test("#70 eslint: a .cjs file is parsed as CommonJS, every other file as an ES module", async () => {
  const eslint = new ESLint({ cwd: dir })
  const [cjs] = await eslint.lintFiles(["d.cjs"])
  assert.deepEqual(
    cjs.messages.map(m => m.ruleId ?? m.message),
    ["no-unused-vars"],
  )
  for (const ext of ["js", "mjs", "ts", "tsx", "mts", "cts"]) {
    const config = await eslint.calculateConfigForFile(`x.${ext}`)
    assert.equal(config.languageOptions.sourceType, "module", ext)
  }
})

test("tsconfig: extending it turns on strict type checking", () => {
  const tsc = join(ROOT, "node_modules", "typescript", "bin", "tsc")
  const shown = spawnSync(process.execPath, [tsc, "-p", dir, "--showConfig"], {
    encoding: "utf8",
  })
  assert.equal(JSON.parse(shown.stdout).compilerOptions.strict, true)
  const run = spawnSync(process.execPath, [tsc, "-p", dir], {
    encoding: "utf8",
  })
  assert.notEqual(run.status, 0)
  assert.match(run.stdout, /c\.ts\(1,\d+\): error TS7006/)
})

test("#60 a repo that lists the package as @chrisgriffin/config still resolves all three", () => {
  const { resolve } = createRequire(join(dir, "package.json"))
  for (const [name, file] of [
    ["prettier", "prettier.json"],
    ["eslint", "eslint.js"],
    ["tsconfig.json", "tsconfig.json"],
  ]) {
    assert.equal(
      resolve(`@chrisgriffin/config/${name}`),
      join(realpathSync(dir), "node_modules", "@chrisgriffin", "config", file),
    )
  }
})
