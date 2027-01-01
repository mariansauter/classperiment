import { section, type TaskRuntimeCopyEntry } from "../types"

export default {
    instructions: section({
        "Mental Rotation (3D Objects)": "心的回転（3D 図形）",
        "You will see a pair of three-dimensional shapes.": "2 つの立体図形が並んで表示されます。",
        "The shape on the right will be rotated. It might be the ": "右の図形は回転しています。左の図形と ",
        " object, just turned in space, or it might be a backward ": " 図形の向きを変えただけのときと、左右が逆の ",
        " of the shape on the left.": " のときがあります。",
        "Identify whether the two shapes are the SAME or MIRROR versions.": "2 つの図形が同じ図形か、鏡像かを答えてください。",
        "Respond as accurately as you can, and quickly.": "できるだけ正確に、そして手早く答えてください。",
        "Same Object": "同じ図形",
        "Mirror Object": "鏡像の図形"
    }),
    // the reminder after a wrong practice answer (v0.25.0)
    runner: section({
        "Same if the right shape is only turned, Mirror if it is a mirror image.": "右の図形が回転しているだけなら「同じ」、鏡像なら「鏡像」です。"
    }),
    summary: section({
        "3D Rotation Slope": "3D 回転の傾き",
        "Increase in RT per degree of rotation (Mental Rotation Engine Speed)": "回転角度 1 度あたりの RT の増加（心的回転の速さ）",
        "ms/deg": "ms/度",
        "RT by Disparity (ms)": "角度差ごとの RT（ms）",
        "Errors by Disparity (%)": "角度差ごとの誤答率（%）"
    })
} satisfies TaskRuntimeCopyEntry
