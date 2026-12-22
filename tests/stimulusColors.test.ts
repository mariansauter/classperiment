import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// v0.24.0 darkened the --success and --destructive tokens so interface text
// reaches 4.5:1. Task stimuli drawn with the same tokens (the stop cue of the
// stop-signal task, the Correct and Wrong feedback of card sorting and of the
// practice blocks) must not change with them: the stage that holds a running
// task pins both tokens to their earlier values.

const root = process.cwd()
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8")

test("stimulus colours: the stage class pins the two tokens to their values of before v0.24.0", () => {
    const css = read("src/app/globals.css")
    const block = /\.task-stimulus-colors\s*\{([^}]*)\}/.exec(css)
    assert.ok(block, "globals.css defines .task-stimulus-colors")
    assert.match(block[1], /--success:\s*172 83% 30%;/)
    assert.match(block[1], /--destructive:\s*0 72% 51%;/)
    // the interface tokens are the darker ones, so the pin is not a no-op
    assert.match(css, /:root\s*\{[\s\S]*?--success:\s*172 83% 24%;[\s\S]*?--destructive:\s*0 72% 46%;/)
})

test("stimulus colours: every running task is mounted inside the pinned stage", () => {
    for (const file of ["src/app/_screens/task-page.tsx", "src/app/_screens/try-task-page.tsx"]) {
        const source = read(file)
        const stage = source.indexOf("task-stimulus-colors flex")
        assert.ok(stage > 0, `${file}: the stage carries the class`)
        const runners = [...source.matchAll(/<TaskRunner\b/g)].map((match) => match.index as number)
        assert.ok(runners.length >= 1, `${file}: mounts a task`)
        for (const at of runners) assert.ok(at > stage, `${file}: a task is mounted before the pinned stage`)
        // the stage closes after the last runner: nothing between the stage's opening and the last runner ends it early
        const between = source.slice(stage, runners[runners.length - 1])
        const opened = (between.match(/<div\b/g) ?? []).length
        const closed = (between.match(/<\/div>/g) ?? []).length
        assert.ok(opened >= closed, `${file}: the stage is still open where the last task is mounted`)
    }
})
