import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "Mentális forgatás (3D tárgyak)",
        "You will see a pair of three-dimensional shapes.": "Két háromdimenziós alakzatot látsz egymás mellett.",
        "The shape on the right will be rotated. It might be the ": "A jobb oldali alakzat el van forgatva. Lehet, hogy ez ",
        " object, just turned in space, or it might be a backward ": " a tárgy, csak elforgatva a térben, de lehet a bal oldali alakzat ",
        " of the shape on the left.": " is.",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "Döntsd el, hogy a két alakzat AZONOS, vagy egymás TÜKÖRKÉPE.",
        "Respond as accurately as you can, and quickly.": "Válaszolj minél pontosabban, de gyorsan.",
        "Same Object": "Azonos tárgy",
        "Mirror Object": "Tükrözött tárgy"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "„Azonos”, ha a jobb oldali alakzat csak el van forgatva, „Tükrözött”, ha tükörkép."
    }),
    summary: section({
        "3D Rotation Slope": "3D forgatási meredekség",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "A reakcióidő növekedése elforgatási fokonként (a mentális forgatás sebessége)",
        "ms/deg": "ms/fok",
        "RT by Disparity (ms)": "RI szögeltérés szerint (ms)",
        "Errors by Disparity (%)": "Hibák szögeltérés szerint (%)"
    })
} satisfies TaskRuntimeCopyEntry
