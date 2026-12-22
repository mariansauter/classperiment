const fs = require("node:fs")
const path = require("node:path")
const ts = require("typescript")

const projectRoot = path.resolve(__dirname, "..")
const outDir = path.join(projectRoot, ".smoke-dist")
const entryFile = path.join(projectRoot, "tests", "smoke.ts")

function formatDiagnostics(diagnostics) {
    return ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: (fileName) => fileName,
        getCurrentDirectory: () => projectRoot,
        getNewLine: () => "\n"
    })
}

function compileSmokeChecks() {
    fs.rmSync(outDir, { recursive: true, force: true })

    const program = ts.createProgram([entryFile], {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        moduleResolution: ts.ModuleResolutionKind.NodeJs,
        esModuleInterop: true,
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

try {
    compileSmokeChecks()
    require(path.join(outDir, "tests", "smoke.js"))
} finally {
    fs.rmSync(outDir, { recursive: true, force: true })
}
