import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.22.0 (Batch 7, module B2): the material index
// (src/lib/tasks/material/languages.ts) is generated from the specs by
// scripts/i18n/generateMaterialIndex.cjs; a spec change without a new run of
// the script fails here. Compared without regard to line endings (the file
// keeps CRLF in the worktree).

type Generator = {
    render: (root?: string) => { text: string; tasks: string[]; sources: Record<string, string> }
    OUTPUT: string
}

function loadGenerator(): Generator {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require(path.resolve(process.cwd(), "scripts", "i18n", "generateMaterialIndex.cjs")) as Generator
}

const normalise = (text: string) => text.replace(/\r\n/g, "\n")

test("material index: the generated file equals a fresh run of the generator", () => {
    const generator = loadGenerator()
    const rendered = generator.render(process.cwd())
    const onDisk = fs.readFileSync(path.resolve(process.cwd(), generator.OUTPUT), "utf8")
    assert.equal(normalise(onDisk), normalise(rendered.text))
})

test("material index: one spec per task, from the expected source files", () => {
    const { tasks, sources } = loadGenerator().render(process.cwd())
    assert.deepEqual(tasks, [...tasks].sort())
    assert.equal(new Set(tasks).size, tasks.length)
    for (const [taskName, source] of Object.entries(sources)) {
        assert.match(source.replace(/\\/g, "/"), /^src\/lib\/tasks\/(?:[A-Za-z]+Materials\.ts|serialPositionLogic\.ts|contingencyLearningLogic\.ts|material\/neutralSpecs\.ts)$/, taskName)
    }
    // the index carries no material: only the six fields per task
    const text = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "tasks", "material", "languages.ts"), "utf8")
    for (const line of normalise(text).split("\n").filter((row) => row.startsWith("    \""))) {
        assert.match(line, /^ {4}"[a-z_0-9]+": \{ languages: \[[^\]]*\], versions: \[[^\]]*\], fallback: "[a-z]+", kinds: \[[^\]]*\], whenMissing: "[a-z-]+", pooling: "[a-z-]+" \},?$/, line)
    }
})
