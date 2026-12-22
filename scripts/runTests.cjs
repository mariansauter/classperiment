const fs = require("node:fs")
const path = require("node:path")
const { spawnSync } = require("node:child_process")
const ts = require("typescript")

const projectRoot = path.resolve(__dirname, "..")
const outDir = path.join(projectRoot, ".test-dist")
const testsDir = path.join(projectRoot, "tests")

function formatDiagnostics(diagnostics) {
    return ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: (fileName) => fileName,
        getCurrentDirectory: () => projectRoot,
        getNewLine: () => "\n"
    })
}

function collectTestEntryFiles() {
    return fs
        .readdirSync(testsDir)
        .filter((fileName) => fileName.endsWith(".test.ts"))
        .map((fileName) => path.join(testsDir, fileName))
}

function compileTests(entryFiles) {
    fs.rmSync(outDir, { recursive: true, force: true })

    const program = ts.createProgram(entryFiles, {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        moduleResolution: ts.ModuleResolutionKind.NodeJs,
        esModuleInterop: true,
        // serverStore (tests/serverStoreReset.test.ts) reaches usageStats.ts,
        // which imports package.json for the app version
        resolveJsonModule: true,
        strict: true,
        skipLibCheck: true,
        noEmit: false,
        outDir,
        rootDir: projectRoot
    })

    const diagnostics = ts.getPreEmitDiagnostics(program)
    if (diagnostics.length > 0) {
        throw new Error(formatDiagnostics(diagnostics))
    }

    const result = program.emit()
    if (result.emitSkipped) {
        throw new Error(formatDiagnostics(result.diagnostics))
    }
}

function runCompiledTests(entryFiles) {
    const compiledFiles = entryFiles.map((entryFile) =>
        path.join(outDir, "tests", path.basename(entryFile).replace(/\.ts$/, ".js"))
    )

    const result = spawnSync(process.execPath, ["--test", ...compiledFiles], {
        cwd: projectRoot,
        stdio: "inherit"
    })

    if (result.status !== 0) {
        process.exitCode = result.status ?? 1
    }
}

const entryFiles = collectTestEntryFiles()
if (entryFiles.length === 0) {
    console.error("No test files found in tests/")
    process.exitCode = 1
} else {
    try {
        compileTests(entryFiles)
        runCompiledTests(entryFiles)
    } finally {
        fs.rmSync(outDir, { recursive: true, force: true })
    }
}
