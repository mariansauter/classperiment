import assert from "node:assert/strict"
import fs from "node:fs"
import Module from "node:module"
import path from "node:path"
import test from "node:test"

import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import {
    artBox,
    boxArea,
    boxCentre,
    boxHeight,
    boxWidth,
    CHB_MAIN_SCENE_IDS,
    CHB_MATERIAL_VERSION,
    CHB_MEASURED_LUMINANCE,
    CHB_PRACTICE_SCENE_IDS,
    CHB_SCENE,
    CHB_SCENE_IDS,
    CHB_SCENES,
    CHB_SET_SCENES,
    changeBox,
    changeDescription,
    changeObject,
    chooseSceneWidth,
    dominantFill,
    estimatedBackgroundLuminance,
    fieldBox,
    fieldCentre,
    fieldOf,
    greyOfLuminance,
    isChbSceneId,
    isMiddleColumn,
    mirrorField,
    objectBox,
    objectCount,
    objectFills,
    objectLuminance,
    polygonArea,
    relativeLuminance,
    sceneHeightOf,
    sceneObjects,
    shapeArea,
    versionA,
    versionAprime,
    type ArtShape,
    type ChbSceneDefinition,
    type ChbSceneId,
    type ChbVersion
} from "../src/lib/tasks/changeBlindnessArt"

// --- the renderer: ChangeBlindnessScene.tsx is compiled here (the test
// compiler of npm test has no JSX setting), next to the art module this run
// loaded, and rendered with react-dom/server --------------------------------------------

interface SceneProps {
    sceneId: ChbSceneId
    version: ChbVersion
    width?: number
    overlay?: { grid?: boolean; mark?: boolean }
    label?: string
}

let sceneComponent: ((props: SceneProps) => React.ReactElement) | null = null

function loadSceneComponent(): (props: SceneProps) => React.ReactElement {
    if (sceneComponent) return sceneComponent
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/ChangeBlindnessScene.tsx"), "utf8")
    const output = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true }
    }).outputText
    const artPath = require.resolve("../src/lib/tasks/changeBlindnessArt")
    const filename = path.join(path.dirname(artPath), "ChangeBlindnessScene.compiled.js")
    const loader = Module as unknown as { new (id: string, parent?: unknown): CompiledModule; _nodeModulePaths(directory: string): string[] }
    const compiled = new loader(filename, module)
    compiled.filename = filename
    compiled.paths = loader._nodeModulePaths(path.dirname(filename))
    compiled._compile(output, filename)
    sceneComponent = (compiled.exports as { ChangeBlindnessScene: (props: SceneProps) => React.ReactElement }).ChangeBlindnessScene
    return sceneComponent
}

interface CompiledModule {
    filename: string
    paths: string[]
    exports: unknown
    _compile(code: string, filename: string): void
}

function renderScene(props: SceneProps): string {
    return renderToStaticMarkup(React.createElement(loadSceneComponent(), props))
}

// --- helpers ------------------------------------------------------------------------------

const scenes = CHB_SCENE_IDS.map((id) => CHB_SCENES[id])
const mainScenes = CHB_MAIN_SCENE_IDS.map((id) => CHB_SCENES[id])
const practiceScenes = CHB_PRACTICE_SCENE_IDS.map((id) => CHB_SCENES[id])
const centreDistance = (definition: ChbSceneDefinition) => {
    const centre = boxCentre(changeBox(definition))
    return Math.hypot(centre.x - CHB_SCENE.VIEW_WIDTH / 2, centre.y - CHB_SCENE.VIEW_HEIGHT / 2)
}
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const relativeDifference = (a: number, b: number) => Math.abs(a - b) / Math.max(a, b)
const rgb = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16))
const colourDistance = (a: string, b: string) => {
    const [r1, g1, b1] = rgb(a)
    const [r2, g2, b2] = rgb(b)
    return Math.hypot(r1 - r2, g1 - g2, b1 - b2)
}

function walk(shapes: readonly ArtShape[], visit: (shape: ArtShape) => void) {
    for (const shape of shapes) {
        visit(shape)
        if (shape.kind === "group") walk(shape.children, visit)
    }
}

// --- the table ------------------------------------------------------------------------------

test("material: version cb-scenes-1, 14 scenes p, q, a-l with names, sets and kinds", () => {
    assert.equal(CHB_MATERIAL_VERSION, "cb-scenes-1")
    assert.deepEqual([...CHB_SCENE_IDS], ["p", "q", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"])
    assert.deepEqual([...CHB_PRACTICE_SCENE_IDS], ["p", "q"])
    assert.deepEqual([...CHB_SET_SCENES[1]], ["a", "b", "c", "d", "e", "f"])
    assert.deepEqual([...CHB_SET_SCENES[2]], ["g", "h", "i", "j", "k", "l"])
    const names = Object.fromEntries(scenes.map((definition) => [definition.id, `${definition.name.de} / ${definition.name.en}`]))
    assert.deepEqual(names, {
        p: "Tisch / Table",
        q: "Garten / Garden",
        a: "Küche / Kitchen",
        b: "Hafen / Harbour",
        c: "Park / Park",
        d: "Straße / Street",
        e: "Markt / Market",
        f: "Wohnzimmer / Living room",
        g: "Bauernhof / Farm",
        h: "Werkstatt / Workshop",
        i: "Winter / Winter",
        j: "Bahnhof / Station",
        k: "Strand / Beach",
        l: "Spielplatz / Playground"
    })
    for (const definition of scenes) {
        assert.equal(definition.id, CHB_SCENE_IDS[scenes.indexOf(definition)])
        assert.ok(isChbSceneId(definition.id))
    }
    assert.equal(isChbSceneId("m"), false)
    assert.equal(isChbSceneId(6), false)
    for (const definition of practiceScenes) {
        assert.equal(definition.set, "practice")
        assert.equal(definition.interest, "central")
    }
    for (const id of CHB_SET_SCENES[1]) assert.equal(CHB_SCENES[id].set, 1)
    for (const id of CHB_SET_SCENES[2]) assert.equal(CHB_SCENES[id].set, 2)
})

// d: the owner's decision of 2026-11-06 (the specification's object of field 3
// gave way to another marginal object of the same field and size range)
test("change descriptions DE / EN as specified (d as the owner decided)", () => {
    const expected: Record<string, [string, string]> = {
        a: ["Kochtopf auf dem Herd", "pot on the stove"],
        b: ["Leuchtturm auf der Klippe", "lighthouse on the cliff"],
        c: ["Ente auf dem Teich", "duck on the pond"],
        d: ["Antenne auf dem rechten Haus", "antenna on the right house"],
        e: ["Korb am Boden", "basket on the ground"],
        f: ["Topfpflanze auf dem Wandregal", "plant pot on the wall shelf"],
        g: ["Kuh auf der Weide", "cow in the pasture"],
        h: ["Bohrmaschine an der Lochwand", "drill on the pegboard"],
        i: ["Schneemann auf dem Hügel", "snowman on the hill"],
        j: ["Taube auf dem Dach", "pigeon on the roof"],
        k: ["Sandburg", "sandcastle"],
        l: ["Eimer im Sandkasten", "bucket in the sandpit"]
    }
    for (const [id, [de, en]] of Object.entries(expected)) {
        assert.equal(changeDescription(id as ChbSceneId, "de"), de)
        assert.equal(changeDescription(id as ChbSceneId, "en"), en)
    }
    for (const definition of practiceScenes) {
        assert.ok(definition.change.de.length > 0 && definition.change.en.length > 0)
    }
})

// --- the grid --------------------------------------------------------------------------------

test("grid helpers: field = 4 * row + column, mirror fields, boxes and centres", () => {
    assert.equal(CHB_SCENE.VIEW_WIDTH, 800)
    assert.equal(CHB_SCENE.VIEW_HEIGHT, 600)
    assert.equal(CHB_SCENE.BOX_UNITS * CHB_SCENE.GRID_COLUMNS, CHB_SCENE.VIEW_WIDTH)
    assert.equal(CHB_SCENE.BOX_UNITS * CHB_SCENE.GRID_ROWS, CHB_SCENE.VIEW_HEIGHT)
    assert.equal(fieldOf(0, 0), 0)
    assert.equal(fieldOf(799, 0), 3)
    assert.equal(fieldOf(200, 200), 5)
    assert.equal(fieldOf(100, 599), 8)
    assert.equal(fieldOf(800, 600), 11)
    assert.equal(fieldOf(-5, 700), 8)
    const mirrors = Array.from({ length: 12 }, (_, field) => mirrorField(field))
    assert.deepEqual(mirrors, [3, 2, 1, 0, 7, 6, 5, 4, 11, 10, 9, 8])
    assert.deepEqual(fieldBox(6), { minX: 400, minY: 200, maxX: 600, maxY: 400 })
    assert.deepEqual(fieldCentre(9), { x: 300, y: 500 })
    assert.deepEqual([0, 1, 2, 3].map(isMiddleColumn), [false, true, true, false])
})

test("area and luminance helpers", () => {
    assert.equal(polygonArea([0, 0, 10, 0, 10, 10, 0, 10]), 100)
    assert.equal(polygonArea([0, 0, 10, 0, 0, 10]), 50)
    assert.equal(shapeArea({ kind: "rect", x: 0, y: 0, w: 4, h: 5 }), 20)
    assert.equal(shapeArea({ kind: "line", x1: 0, y1: 0, x2: 4, y2: 5 }), 0)
    assert.equal(shapeArea({ kind: "path", d: "M 0 0 L 10 0 L 10 10 L 0 10 Z" }), 100)
    assert.ok(Math.abs(relativeLuminance("#a3a3a3") - 0.366) < 0.001)
    assert.equal(relativeLuminance("#ffffff"), 1)
    assert.equal(relativeLuminance("#000000"), 0)
    assert.ok(Math.abs(relativeLuminance(CHB_SCENE.BLANK_MIN) - 0.32) < 0.005)
    assert.ok(Math.abs(relativeLuminance(CHB_SCENE.BLANK_MAX) - 0.58) < 0.005)
    assert.throws(() => relativeLuminance("grey"))
    assert.equal(greyOfLuminance(relativeLuminance("#a3a3a3")), "#a3a3a3")
})

// --- the change objects ----------------------------------------------------------------------------

test("exactly one change object per scene, an object group with the dark outline", () => {
    for (const definition of scenes) {
        const changes = definition.shapes.filter((shape) => shape.layer === "object" && shape.change === true)
        assert.equal(changes.length, 1, definition.id)
        // no background shape is marked
        assert.ok(definition.shapes.every((shape) => shape.layer === "object" || !("change" in shape)), definition.id)
        const group = changeObject(definition)
        assert.equal(group.kind, "group")
        let outlined = false
        walk(group.children, (shape) => {
            if (shape.kind !== "group" && shape.stroke === CHB_SCENE.OUTLINE && (shape.sw ?? 1) >= CHB_SCENE.OUTLINE_MIN_WIDTH && (shape.sw ?? 1) <= CHB_SCENE.OUTLINE_MAX_WIDTH && shape.fill && shape.fill !== "none") outlined = true
        })
        assert.ok(outlined, `${definition.id}: the change object has a filled shape with the dark outline`)
    }
})

test("change object boxes: 50-90 units each way, 3,500-5,500 units² (practice 90-120 each way)", () => {
    for (const definition of mainScenes) {
        const box = changeBox(definition)
        for (const side of [boxWidth(box), boxHeight(box)]) {
            assert.ok(side >= CHB_SCENE.CHANGE_MIN_SIDE && side <= CHB_SCENE.CHANGE_MAX_SIDE, `${definition.id}: side ${side}`)
        }
        assert.ok(boxArea(box) >= CHB_SCENE.CHANGE_MIN_AREA && boxArea(box) <= CHB_SCENE.CHANGE_MAX_AREA, `${definition.id}: area ${boxArea(box)}`)
    }
    for (const definition of practiceScenes) {
        const box = changeBox(definition)
        for (const side of [boxWidth(box), boxHeight(box)]) {
            assert.ok(side >= CHB_SCENE.PRACTICE_MIN_SIDE && side <= CHB_SCENE.PRACTICE_MAX_SIDE, `${definition.id}: side ${side}`)
        }
    }
})

test("change objects lie inside their field with a 16-unit margin, centre at most 30 units from the field centre", () => {
    assert.equal(CHB_SCENE.FIELD_MARGIN, 16)
    assert.equal(CHB_SCENE.OBJECT_CENTRE_MAX_OFFSET, 30)
    for (const definition of scenes) {
        const box = changeBox(definition)
        const field = fieldBox(definition.changeField)
        assert.ok(box.minX >= field.minX + CHB_SCENE.FIELD_MARGIN, `${definition.id}: left`)
        assert.ok(box.minY >= field.minY + CHB_SCENE.FIELD_MARGIN, `${definition.id}: top`)
        assert.ok(box.maxX <= field.maxX - CHB_SCENE.FIELD_MARGIN, `${definition.id}: right`)
        assert.ok(box.maxY <= field.maxY - CHB_SCENE.FIELD_MARGIN, `${definition.id}: bottom`)
        const centre = boxCentre(box)
        const target = fieldCentre(definition.changeField)
        assert.ok(Math.hypot(centre.x - target.x, centre.y - target.y) <= CHB_SCENE.OBJECT_CENTRE_MAX_OFFSET, `${definition.id}: centre offset`)
        assert.equal(fieldOf(centre.x, centre.y), definition.changeField, definition.id)
    }
})

test("field plan: the specified fields, mirror pairs per set, each field once, 3 + 3 in the middle and outer columns", () => {
    const plan = Object.fromEntries(scenes.map((definition) => [definition.id, [definition.changeField, definition.interest]]))
    assert.deepEqual(plan, {
        p: [6, "central"], q: [9, "central"],
        a: [6, "central"], b: [0, "central"], c: [10, "central"], d: [3, "marginal"], e: [9, "marginal"], f: [5, "marginal"],
        g: [4, "central"], h: [7, "marginal"], i: [2, "central"], j: [1, "marginal"], k: [11, "central"], l: [8, "marginal"]
    })
    // each field exactly once over the twelve main scenes
    assert.deepEqual(mainScenes.map((definition) => definition.changeField).sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    for (const set of [1, 2] as const) {
        const members = CHB_SET_SCENES[set].map((id) => CHB_SCENES[id])
        const central = members.filter((definition) => definition.interest === "central")
        const marginal = members.filter((definition) => definition.interest === "marginal")
        // set contents: 3 + 3 in 6 distinct fields
        assert.equal(central.length, 3)
        assert.equal(marginal.length, 3)
        assert.equal(new Set(members.map((definition) => definition.changeField)).size, 6)
        // mirror pairs: every central field's mirror is a marginal field of the same set
        assert.deepEqual(central.map((definition) => mirrorField(definition.changeField)).sort((a, b) => a - b), marginal.map((definition) => definition.changeField).sort((a, b) => a - b), `set ${set}`)
    }
    for (const kind of ["central", "marginal"] as const) {
        const fields = mainScenes.filter((definition) => definition.interest === kind).map((definition) => definition.changeField)
        assert.equal(fields.filter(isMiddleColumn).length, 3, kind)
        assert.equal(fields.filter((field) => !isMiddleColumn(field)).length, 3, kind)
    }
})

test("balance: mean centre distance per set and kind and mean box area per kind within 15 %", () => {
    assert.equal(CHB_SCENE.BALANCE_TOLERANCE, 0.15)
    for (const set of [1, 2] as const) {
        const members = CHB_SET_SCENES[set].map((id) => CHB_SCENES[id])
        const central = mean(members.filter((definition) => definition.interest === "central").map(centreDistance))
        const marginal = mean(members.filter((definition) => definition.interest === "marginal").map(centreDistance))
        assert.ok(relativeDifference(central, marginal) <= CHB_SCENE.BALANCE_TOLERANCE, `set ${set}: ${central} vs ${marginal}`)
    }
    const centralArea = mean(mainScenes.filter((definition) => definition.interest === "central").map((definition) => boxArea(changeBox(definition))))
    const marginalArea = mean(mainScenes.filter((definition) => definition.interest === "marginal").map((definition) => boxArea(changeBox(definition))))
    assert.ok(relativeDifference(centralArea, marginalArea) <= CHB_SCENE.BALANCE_TOLERANCE, `${centralArea} vs ${marginalArea}`)
})

test("no pop-out by colour: at least two other objects share the change object's main colour; it is neither the lightest nor the darkest object", () => {
    for (const definition of scenes) {
        const change = changeObject(definition)
        const main = dominantFill(change)
        assert.ok(main, definition.id)
        const similar = sceneObjects(definition).filter((group) => group !== change && objectFills(group).some((item) => colourDistance(item.fill, main!) <= 40))
        assert.ok(similar.length >= 2, `${definition.id}: ${similar.length} similar objects`)
        const luminances = sceneObjects(definition).filter((group) => group !== change).map(objectLuminance)
        const own = objectLuminance(change)
        assert.ok(own < Math.max(...luminances) && own > Math.min(...luminances), `${definition.id}: lightest or darkest`)
    }
})

// --- the objects ------------------------------------------------------------------------------

test("object counts: 22-40 per main scene, 10-16 per practice scene", () => {
    for (const definition of mainScenes) {
        const count = objectCount(definition)
        assert.ok(count >= CHB_SCENE.MAIN_MIN_OBJECTS && count <= CHB_SCENE.MAIN_MAX_OBJECTS, `${definition.id}: ${count}`)
    }
    for (const definition of practiceScenes) {
        const count = objectCount(definition)
        assert.ok(count >= CHB_SCENE.PRACTICE_MIN_OBJECTS && count <= CHB_SCENE.PRACTICE_MAX_OBJECTS, `${definition.id}: ${count}`)
    }
})

test("every object is a group measuring at least 20 units in its larger extent, with the dark outline, and lies in the picture", () => {
    for (const definition of scenes) {
        for (const [index, group] of sceneObjects(definition).entries()) {
            assert.equal(group.kind, "group")
            assert.ok(group.children.length > 0)
            const box = objectBox(group)
            assert.ok(Math.max(boxWidth(box), boxHeight(box)) >= CHB_SCENE.MIN_OBJECT_EXTENT, `${definition.id} object ${index}`)
            // mostly inside the picture (objects may run off an edge, never off the picture)
            assert.ok(box.maxX > 0 && box.minX < CHB_SCENE.VIEW_WIDTH && box.maxY > 0 && box.minY < CHB_SCENE.VIEW_HEIGHT, `${definition.id} object ${index}`)
            // the dark outline: a stroke in the outline colour (thick lines get it as a dark line under the coloured one)
            let outlined = false
            walk(group.children, (shape) => {
                if (shape.kind !== "group" && shape.stroke === CHB_SCENE.OUTLINE) outlined = true
            })
            assert.ok(outlined, `${definition.id} object ${index} has the dark outline`)
        }
        // every top-level shape carries its layer; background shapes are never groups
        for (const shape of definition.shapes) {
            assert.ok(shape.layer === "background" || shape.layer === "object")
            if (shape.layer === "background") assert.notEqual(shape.kind, "group")
        }
        // every path uses only absolute M, L, Q, C and Z (artBox throws otherwise)
        assert.doesNotThrow(() => artBox(definition.shapes as readonly ArtShape[]))
    }
})

// --- luminance --------------------------------------------------------------------------------

test("background luminance estimate 0.25-0.65 per scene; large light areas at most 0.60", () => {
    for (const definition of scenes) {
        const estimate = estimatedBackgroundLuminance(definition)
        assert.ok(estimate >= CHB_SCENE.BACKGROUND_MIN_LUMINANCE && estimate <= CHB_SCENE.BACKGROUND_MAX_LUMINANCE, `${definition.id}: ${estimate}`)
        for (const shape of definition.shapes) {
            if (shape.layer !== "background" || !shape.fill || shape.fill === "none") continue
            if (shapeArea(shape) >= CHB_SCENE.LARGE_AREA_UNITS) {
                assert.ok(relativeLuminance(shape.fill) <= CHB_SCENE.LARGE_AREA_MAX_LUMINANCE, `${definition.id}: ${shape.fill}`)
            }
        }
    }
})

test("the blank: the measured grey within #999999-#c8c8c8, every scene within 0.15 of it", () => {
    const blank = relativeLuminance(CHB_SCENE.BLANK_COLOUR)
    assert.ok(blank >= relativeLuminance(CHB_SCENE.BLANK_MIN) && blank <= relativeLuminance(CHB_SCENE.BLANK_MAX))
    const measured = CHB_SCENE_IDS.map((id) => CHB_MEASURED_LUMINANCE[id])
    assert.ok(Math.abs(mean(measured) - CHB_SCENE.MEASURED_MEAN_LUMINANCE) < 0.0005)
    assert.equal(CHB_SCENE.BLANK_COLOUR, greyOfLuminance(CHB_SCENE.MEASURED_MEAN_LUMINANCE))
    for (const id of CHB_SCENE_IDS) {
        assert.ok(Math.abs(CHB_MEASURED_LUMINANCE[id] - blank) <= CHB_SCENE.LUMINANCE_TOLERANCE, id)
    }
})

// --- versions and the renderer -------------------------------------------------------------------

test("version A' equals version A without the change object", () => {
    for (const definition of scenes) {
        const a = versionA(definition)
        const prime = versionAprime(definition)
        assert.equal(a, definition.shapes)
        assert.equal(prime.length, a.length - 1)
        assert.deepEqual(prime, a.filter((shape) => shape !== changeObject(definition)))
        assert.ok(prime.every((shape) => !(shape.layer === "object" && shape.change === true)))
    }
})

test("no text: no text shape in the data and no text element in the rendered markup", () => {
    const kinds = new Set<string>()
    for (const definition of scenes) walk(definition.shapes as readonly ArtShape[], (shape) => kinds.add(shape.kind))
    for (const kind of kinds) assert.ok(["rect", "circle", "ellipse", "line", "poly", "path", "group"].includes(kind), kind)
    assert.ok(!/"kind":"text"/.test(JSON.stringify(CHB_SCENES)))
    const source = fs.readFileSync(path.resolve(process.cwd(), "src/lib/tasks/ChangeBlindnessScene.tsx"), "utf8")
    assert.ok(!/<text|<tspan|<title|<desc/.test(source))
    for (const id of CHB_SCENE_IDS) {
        for (const version of ["A", "Aprime"] as const) {
            const markup = renderScene({ sceneId: id, version, width: 320, overlay: { grid: true, mark: true } })
            assert.ok(markup.startsWith("<svg"), id)
            assert.ok(!/<text|<tspan|<title|<desc|<foreignObject/i.test(markup), `${id} ${version}`)
        }
    }
})

test("renderer: ladder size, versions, layers, overlay drawn twice, light stage without forced colours", () => {
    const a = renderScene({ sceneId: "a", version: "A", width: 640 })
    const prime = renderScene({ sceneId: "a", version: "Aprime", width: 640 })
    assert.ok(a.includes('width="640"') && a.includes('height="480"'))
    assert.ok(a.includes('viewBox="0 0 800 600"'))
    assert.ok(a.includes('data-chb-scene="a"') && a.includes('data-chb-version="A"'))
    assert.ok(prime.includes('data-chb-version="Aprime"'))
    // no hook tells the change object apart (the page must not give the answer away)
    assert.ok(!/data-chb-object/.test(a) && !/data-chb-object/.test(prime))
    // A' lacks exactly the change object's group
    assert.ok(objectCount(CHB_SCENES.a) > 0 && prime.length < a.length)
    assert.ok(/forced-color-adjust:\s*none/.test(a))
    assert.ok(/color-scheme:\s*light/.test(a))
    // no overlay unless asked
    assert.ok(!a.includes("data-chb-overlay"))
    const overlaid = renderScene({ sceneId: "a", version: "A", width: 320, overlay: { grid: true, mark: true } })
    assert.ok(overlaid.includes('width="320"') && overlaid.includes('height="240"'))
    // five grid lines, each white 3 px under black 1 px
    assert.equal((overlaid.match(/stroke="#ffffff" stroke-width="3"/g) ?? []).length, 5)
    assert.equal((overlaid.match(/stroke="#000000" stroke-width="1"/g) ?? []).length, 5)
    assert.ok(overlaid.includes("data-chb-mark"))
    // a neutral accessible name only when given; hidden otherwise
    assert.ok(a.includes('aria-hidden="true"'))
    const labelled = renderScene({ sceneId: "a", version: "A", width: 320, label: "Bild" })
    assert.ok(labelled.includes('role="img"') && labelled.includes('aria-label="Bild"'))
})

// --- sizes ------------------------------------------------------------------------------------

test("size ladder: 640 to 320 px at 4:3, the largest width that fits", () => {
    assert.deepEqual([...CHB_SCENE.LADDER_WIDTHS], [640, 560, 480, 400, 352, 320])
    assert.deepEqual(CHB_SCENE.LADDER_WIDTHS.map(sceneHeightOf), [480, 420, 360, 300, 264, 240])
    assert.equal(chooseSceneWidth(1200, 800), 640)
    assert.equal(chooseSceneWidth(1200, 430), 560)
    assert.equal(chooseSceneWidth(374, 700), 352)
    assert.equal(chooseSceneWidth(344, 600), 320)
    assert.equal(chooseSceneWidth(300, 600), null)
    assert.equal(chooseSceneWidth(640, 239), null)
    assert.equal(chooseSceneWidth(Number.NaN, 500), null)
})
