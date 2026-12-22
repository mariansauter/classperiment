// v0.21.0 review fix (platform round, module B): the box of every task's
// preview (TaskNode.Preview) in the create page's setup pane, in CSS px
// (width, height and, where it differs, the height in a phone-wide card),
// so the pane reserves the card before the task registry (every runner) has
// loaded and keeps it while the next task's preview loads: the settings
// never move when the card appears. A task without a preview is not listed
// (it shows no card). Measured on the production build in the setup pane
// (1280 x 800, and the card at the 324 px it has at 390 x 844), the larger
// of the English and the German box; a preview whose picture depends on a
// setting (Sperling, cancellation, line bisection) keeps one box for every
// setting (TaskNode.previewSize). A preview that changes its size later
// only makes its card grow or shrink once when it loads; nothing breaks.
//
// No imports: the create page's own bundle reads this synchronously.

export const SETUP_PREVIEW_BOXES: Readonly<Record<string, readonly [number, number] | readonly [number, number, number]>> = {
    affect_misattribution: [352, 64],
    affective_priming: [352, 76],
    allais_choices: [352, 104],
    anchoring: [352, 134, 137],
    approach_avoidance_zoom: [352, 160],
    attentional_network: [352, 178],
    cancellation_task: [352, 272, 348],
    card_sorting: [352, 193],
    change_blindness: [352, 328],
    classical_expectancy: [420, 210],
    color_report: [352, 198],
    contingency_learning: [352, 188],
    counting_bounces: [352, 194],
    delay_discounting: [352, 80, 82],
    digit_span: [352, 70],
    discrimination_generalization: [352, 350],
    emotional_attentional_blink: [352, 156, 308],
    emotional_dot_probe: [396, 200, 412],
    emotional_face_search: [352, 184],
    emotional_stroop: [352, 180],
    emotional_word_memory: [352, 128],
    endowment_hypothetical: [352, 194],
    false_consensus: [352, 154],
    flanker: [352, 97],
    font_size_jol: [384, 176],
    four_deck_learning: [352, 186],
    framing: [352, 80, 82],
    gabor_contrast: [352, 254],
    habituation_sensitisation: [364, 254, 504],
    iat_flowers_insects: [352, 84],
    line_bisection: [352, 238],
    location_probability: [352, 86],
    mental_rotation_letters: [352, 99],
    mouselab_search: [352, 144],
    mueller_lyer: [352, 128],
    n_back: [352, 94],
    oddball: [352, 219, 378],
    operant_fixed_schedules: [352, 256],
    paired_associate_interference: [352, 164],
    // 1.2: measured again with both cue types (flash and arrow): the same box
    posner_cueing: [352, 96],
    posner_letter_match: [352, 133],
    prior_entry: [388, 243, 259],
    psychological_refractory_period: [352, 157],
    redundant_target: [352, 96],
    repeated_pair_choices: [352, 100],
    representativeness: [352, 198],
    response_priming: [352, 180, 266],
    retrieval_induced_forgetting: [352, 99],
    risky_lotteries: [352, 185],
    semantic_priming: [352, 74],
    serial_position: [352, 126],
    serial_reaction_time: [352, 71],
    snarc: [458, 199, 219],
    sperling_partial_report: [352, 120],
    stop_signal: [352, 64],
    stroop_short: [352, 95],
    task_switching: [352, 138],
    transitive_inference: [352, 112],
    valence_contingency: [352, 204],
    visual_masking: [352, 268],
    visual_foraging: [352, 96],
    visual_search_2afc: [354, 178, 194],
    wason_selection: [352, 92],
    weather_prediction: [352, 124],
}

// the card is phone-wide (narrower than the preview's box plus the card's
// and the pane's paddings): the preview may wrap and take more height
export const SETUP_PREVIEW_NARROW_EXTRA_PX = 92

export function setupPreviewBox(taskName: string, viewportWidth?: number): { width: number; height: number } | null {
    const box = Object.prototype.hasOwnProperty.call(SETUP_PREVIEW_BOXES, taskName) ? SETUP_PREVIEW_BOXES[taskName] : undefined
    if (!box) return null
    const narrow = typeof viewportWidth === "number" && viewportWidth > 0 && viewportWidth < box[0] + SETUP_PREVIEW_NARROW_EXTRA_PX
    return { width: box[0], height: narrow && box.length === 3 ? box[2] : box[1] }
}
