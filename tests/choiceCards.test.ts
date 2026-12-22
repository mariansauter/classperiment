import assert from "node:assert/strict"
import test from "node:test"

import { choiceCardsKeyTarget, choiceCardsTabStop, nextEnabledIndex } from "../src/lib/tasks/choiceCardsLogic"

const ALL = [true, true, true]
const MIDDLE_DISABLED = [true, false, true]
const NONE = [false, false, false]

test("arrow keys move to the next or previous card and wrap at the ends", () => {
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown" }, 0, ALL), 1)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowRight" }, 1, ALL), 2)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown" }, 2, ALL), 0, "forward from the last card wraps to the first")
    assert.equal(choiceCardsKeyTarget({ key: "ArrowUp" }, 2, ALL), 1)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowLeft" }, 0, ALL), 2, "backward from the first card wraps to the last")
})

test("without a card in focus, forward starts at the first card and backward at the last", () => {
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown" }, -1, ALL), 0)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowRight" }, -1, ALL), 0)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowUp" }, -1, ALL), 2)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowLeft" }, -1, ALL), 2)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown" }, 7, ALL), 0, "an index outside the group counts as none")
})

test("disabled cards are skipped by every movement", () => {
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown" }, 0, MIDDLE_DISABLED), 2)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowUp" }, 2, MIDDLE_DISABLED), 0)
    assert.equal(choiceCardsKeyTarget({ key: "Home" }, 2, [false, true, true]), 1)
    assert.equal(choiceCardsKeyTarget({ key: "End" }, 0, [true, true, false]), 1)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown" }, 0, [true, false, false]), 0, "the only card that can be chosen stays")
    for (const key of ["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "]) {
        assert.equal(choiceCardsKeyTarget({ key }, 0, NONE), null, `${JSON.stringify(key)} does nothing when no card can be chosen`)
    }
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown" }, -1, []), null, "an empty group does nothing")
})

test("Home and End go to the first and the last card", () => {
    assert.equal(choiceCardsKeyTarget({ key: "Home" }, 2, ALL), 0)
    assert.equal(choiceCardsKeyTarget({ key: "End" }, 0, ALL), 2)
    assert.equal(choiceCardsKeyTarget({ key: "Home" }, -1, ALL), 0)
    assert.equal(choiceCardsKeyTarget({ key: "End" }, -1, ALL), 2)
})

test("Enter and Space choose the card in focus, nothing without one", () => {
    for (const key of ["Enter", " ", "Spacebar"]) {
        assert.equal(choiceCardsKeyTarget({ key }, 1, ALL), 1)
        assert.equal(choiceCardsKeyTarget({ key }, -1, ALL), null)
        assert.equal(choiceCardsKeyTarget({ key }, 1, MIDDLE_DISABLED), null, "a disabled card is never chosen")
    }
})

test("keys with Ctrl, Cmd or Alt and other keys are not the group's", () => {
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown", ctrlKey: true }, 0, ALL), null)
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown", metaKey: true }, 0, ALL), null)
    assert.equal(choiceCardsKeyTarget({ key: "Home", altKey: true }, 0, ALL), null)
    assert.equal(choiceCardsKeyTarget({ key: "Enter", ctrlKey: true }, 0, ALL), null)
    for (const key of ["Tab", "Escape", "a", "1", "PageDown"]) {
        assert.equal(choiceCardsKeyTarget({ key }, 0, ALL), null, `${JSON.stringify(key)} is not handled`)
    }
    assert.equal(choiceCardsKeyTarget({ key: "ArrowDown", ctrlKey: false, metaKey: false, altKey: false }, 0, ALL), 1, "false modifiers do not block")
})

test("the group has one tab stop: the chosen card, else the first card that can be chosen", () => {
    assert.equal(choiceCardsTabStop(ALL, 2), 2)
    assert.equal(choiceCardsTabStop(ALL, -1), 0, "nothing is chosen: the first card")
    assert.equal(choiceCardsTabStop([false, true, true], -1), 1, "a disabled first card gives the tab stop on")
    assert.equal(choiceCardsTabStop(MIDDLE_DISABLED, 1), 0, "a chosen card that is disabled cannot hold it")
    assert.equal(choiceCardsTabStop(ALL, 9), 0, "a choice outside the group counts as none")
    assert.equal(choiceCardsTabStop(NONE, -1), -1)
    assert.equal(choiceCardsTabStop([], -1), -1)
})

test("nextEnabledIndex walks in both directions", () => {
    assert.equal(nextEnabledIndex([true, true, true, true], 1, 1), 2)
    assert.equal(nextEnabledIndex([true, true, true, true], 1, -1), 0)
    assert.equal(nextEnabledIndex([true, false, false, true], 0, 1), 3)
    assert.equal(nextEnabledIndex([true, false, false, true], 0, -1), 3, "wraps backward past the start")
    assert.equal(nextEnabledIndex([true, false, false, true], 3, 1), 0, "wraps forward past the end")
    assert.equal(nextEnabledIndex([false, true], -1, -1), 1)
    assert.equal(nextEnabledIndex([false, false], -1, 1), -1)
})
