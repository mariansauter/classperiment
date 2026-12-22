import assert from "node:assert/strict"
import test from "node:test"
import { formatDurationLabel } from "../src/lib/tasks/durationText"
import { estimateTaskDurationMs, getTaskDurationLabel, getTaskDurationRange, hasDurationModel, toDurationLabel } from "../src/lib/tasks/taskDuration"
import { clampConfigToFields, taskDefinitions } from "../src/lib/tasks/taskMetadata"

// Seconds for one run with DEFAULT settings, worked out from each runner's
// timers (2026-09-30). "limit" = every response runs into the time limit; a
// run without any response in the real app took this long, within 1-3 s.
// Attentional blink has no limit on its two digit reports, so both modes agree.
const REFERENCE_SECONDS: Record<string, { typical: number; limit: number }> = {
    // v0.25.0: 2 practice streams and the practice-end button (186 s without them)
    attentional_blink: { typical: 201.4, limit: 201.4 },
    attentional_network: { typical: 158.4, limit: 234.6 },
    // 2.0 (v0.12.5): adaptive length; "limit" = no answer at all, so no
    // category is completed and all 64 cards wait out the 15 s limit
    card_sorting: { typical: 162.4, limit: 1077.6 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (88.5 / 151.5 s without them)
    change_detection: { typical: 105, limit: 180 },
    // 2.0 (v0.13.1): practice + two sequences per length, forward passed up
    // to 7 and backward to 5 digits; "limit" administers every length, each
    // sequence waiting out 15 s and the "Time is up" note (v0.13.5)
    digit_span: { typical: 289.4, limit: 736 },
    // v0.25.0: 2 practice trials before each of the three blocks, with
    // feedback and the practice-end button (74.4 / 109.3 s without them)
    donders_response_types: { typical: 95.9, limit: 140.5 },
    flanker: { typical: 53.7, limit: 96.8 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (137.7 / 192.7 s without them)
    inhibition_of_return: { typical: 153.4, limit: 216.4 },
    // v0.25.0: 2 practice trials before each of the three blocks, with
    // feedback and the practice-end button (46.4 / 98.4 s without them)
    hearts_and_flowers: { typical: 64.5, limit: 129.7 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (48.7 / 86.7 s without them)
    left_right: { typical: 58.6, limit: 104 },
    location_probability: { typical: 327.2, limit: 810.2 },
    mental_rotation_letters: { typical: 71.6, limit: 143.6 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (115.6 / 295.6 s without them)
    motion_decision: { typical: 128.2, limit: 323.8 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (131.7 / 259.7 s without them)
    mental_rotation_objects: { typical: 153, limit: 300.6 },
    mueller_lyer: { typical: 40.8, limit: 84.8 },
    n_back: { typical: 64.4, limit: 104.3 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (118.3 / 183.1 s without them)
    navon_global_local: { typical: 133.2, limit: 207 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (73.2 / 140.7 s without them)
    negative_priming: { typical: 84.1, limit: 160.6 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (44.9 / 116.9 s without them)
    popout_search: { typical: 57.2, limit: 144.8 },
    posner_cueing: { typical: 79.8, limit: 137 },
    posner_letter_match: { typical: 91.4, limit: 160.0 },
    // v0.25.0: 2 practice trials (no feedback) and the practice-end button
    // (183.7 / 275.5 s without them)
    psychomotor_vigilance: { typical: 192.8, limit: 288 },
    // 1.1: 4 practice trials, 64 trials with a dot (16 per side, 32 with
    // two dots), 8 catch trials that wait out the whole window; no pause
    // between trials
    redundant_target: { typical: 141.4, limit: 223.0 },
    // five self-paced decisions after the "is the money real?" question; no time limits
    delay_discounting: { typical: 36, limit: 36 },
    // colour check, 16 practice trials with feedback, 144 test trials in three
    // blocks with two pauses, five questions; "limit" = every stimulus waits
    // out its 2 s
    contingency_learning: { typical: 309.5, limit: 521.2 },
    // two buttons, the practice list, two lists of 15 words with 60 s of
    // recall each and the switch notice; paced by the runner, no limits
    serial_position: { typical: 195.5, limit: 195.5 },
    // start screen, 12 practice trials with feedback, 96 test trials with two
    // pauses, the closing line; "limit" = every target waits out its 1.5 s
    semantic_priming: { typical: 224.3, limit: 316.1 },
    framing: { typical: 46, limit: 46 },
    anchoring: { typical: 149, limit: 149 },
    representativeness: { typical: 174, limit: 174 },
    // start screen, 12 practice trials with feedback, the section screen, 96
    // trials with two pauses, the closing line; "limit" = every target waits
    // out its 1.8 s
    affective_priming: { typical: 237.1, limit: 350.5 },
    // two buttons, the practice (two words, 10 s of recall), the fixation,
    // 24 words with a judgement of about 2 s, 60 s of recall; "limit" waits
    // out every judgement page: 229 s of test and 24 s of practice
    font_size_jol: { typical: 182, limit: 260 },
    // start screen, the untimed try-out, 6 practice trials with feedback, 48
    // trials in two blocks with a pause, three frame measurements; "limit" =
    // every answer waits out its 8 s and the omission note
    color_report: { typical: 281.9, limit: 626.9 },
    // the overview, seven section screens with their 500 ms blank, 70 single
    // and 120 combined words without a deadline (750 and 1000 ms, 250 ms
    // blank each), the closing line; no limit, so both modes agree. The
    // catalogue shows the specification's span (6-9 min) instead
    iat_flowers_insects: { typical: 349, limit: 349 },
    // the start screen, the optional practice (counted), 12 exposure
    // statements of 6 s + 300 ms, the filler (10 x 3 s) with its screen,
    // the test screen and 24 ratings of about 5 s (300 ms blank each), the
    // closing line; "limit" = every rating waits out its 12 s and the 1-s
    // note. The catalogue shows the specification's span (4-6 min, slow up
    // to about 8) instead
    truth_effect: { typical: 267.9, limit: 467.9 },
    // the start screen, three frame measurements, 8 practice trials (800 ms
    // of fixation, pattern and blank, an answer of about 0.7 s, 500 ms of
    // feedback, 300 ms), the screen before the main part, 2 x 30 trials
    // (800 ms + 0.7 s + 300 ms) with the pause between, the closing line;
    // "limit" = every answer waits out 1.8 s ("No answer recorded." stands
    // during the 300 ms interval, no extra time). The catalogue shows the
    // specification's span (3-4 min, slow up to about 5) instead
    gabor_contrast: { typical: 143.2, limit: 218 },
    // the start screen, three frame measurements, 6 practice trials (800 ms
    // of fixation, photo, blank and symbol, an answer of about 1.2 s, 1000
    // ms with "Answer recorded"), the screen before the sections, 2 x 30
    // trials (800 ms + 1.2 s + 300 ms) with the pause between, the closing
    // question and line; "limit" = every answer waits out the 5 s (the main
    // part alone about 6 min). The catalogue shows the specification's span
    // (3-5 min, slow up to about 7) instead
    affect_misattribution: { typical: 183.8, limit: 434.6 },
    // the start screen, the practice (two words, two decisions of about
    // 1.2 s with 300 ms blank), the practice-done screen, the 41 s of
    // study, the 5 s transition and 28 questions (300 ms fixation, an
    // answer of about 1.2 s, 300 ms blank), the closing line; "limit" =
    // every 6-s window used (the specification's 246.4 s plus the screens).
    // The catalogue shows the span 2-2.5 min, slow up to about 4.5
    drm_false_recognition: { typical: 114.9, limit: 258.9 },
    // the start screen, 3 untimed examples (about 12 s each), the practice
    // screen, four frame measurements, 6 practice trials (fixation, field,
    // a blank of 500 ms on average, cue, an answer of about 3.5 s, 1 s of
    // feedback, 300 ms), the screen before the main part, 36 trials without
    // feedback, two pauses of about 5 s and the closing line; "limit" =
    // every 8-s answer used. The catalogue shows the span 4-5 min, slow up
    // to about 8
    sperling_partial_report: { typical: 283, limit: 472 },
    // the start screen, 4 practice questions (400 ms fixation, an answer of
    // about 1.3 s, 800 ms feedback, 300 ms blank), the screen before
    // learning, three learning blocks of 20 with two 3-s notes, the page
    // before the test, 48 test questions (300 + 1300 + 300 ms) and the
    // closing line; "limit" = every 4-s window and all four blocks (the
    // specification's 691.8 s plus the screens). The catalogue shows the
    // span 6-9 min, up to about 11½ plus the introduction
    transitive_inference: { typical: 293.9, limit: 709.3 },
    // v0.25.0: 2 practice streams with feedback and the practice-end button
    // (55.9 / 77.5 s without them)
    rapid_visual_processing: { typical: 64.4, limit: 89.6 },
    serial_reaction_time: { typical: 124.8, limit: 242.6 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (86.6 / 171.6 s without them)
    signal_detection: { typical: 98.4, limit: 193.8 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (44.9 / 85.7 s without them)
    simon: { typical: 54.3, limit: 102.8 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (43.6 / 94.8 s without them)
    stimulus_quality: { typical: 53, limit: 112.9 },
    // v0.25.0: 2 practice sequences of length 3 with feedback, the
    // practice-end button and a second get-ready (164.5 / 250.5 s without them)
    spatial_working_memory: { typical: 180.6, limit: 279.6 },
    stop_signal: { typical: 73.5, limit: 112.6 },
    stroop_short: { typical: 39.4, limit: 77.2 },
    // v0.25.0: 4 practice trials with feedback and the practice-end button
    // (37.2 / 83.4 s without them)
    symbol_digit_substitution: { typical: 47.6, limit: 104 },
    task_switching: { typical: 95.2, limit: 154.6 },
    // v0.25.0: a practice board of 6 circles before each part, with its
    // instruction, feedback and the practice-end button (21.9 / 43.5 s without)
    trail_making: { typical: 45.9, limit: 94.5 },
    visual_search_2afc: { typical: 107.8, limit: 264.4 },
    // >>> b3:21
    // four questions, each a choice page (about 12 s) and an estimate page
    // (about 16 s), and the closing line; no time limits. The catalogue shows
    // the specification's span 2-4 min
    false_consensus: { typical: 113, limit: 113 },
    // <<< b3:21
    // >>> b3:22a
    // the comprehension question (about 25 s), two self-paced decision pages
    // with two offers to read (about 50 s each) and the closing line; no
    // limits, so both modes agree. The catalogue shows the specification's
    // span (2-4 min) instead
    allais_choices: { typical: 126.2, limit: 126.2 },
    // <<< b3:22a
    // >>> b3:22b
    // the comprehension question (20 s), 40 self-paced decisions of about
    // 6.5 s, three pauses of about 8 s and the closing line; no time limits,
    // so "limit" equals "typical". The catalogue shows the span 5-8 min
    repeated_pair_choices: { typical: 305.5, limit: 305.5 },
    // <<< b3:22b
    // >>> b3:23
    // the start screen, the viewing phase (1000 ms empty field, then 40 x
    // 1500 ms: 61 s), the transition page, twelve ratings of about 4 s with
    // 300 ms of empty field each and the closing line; no time limit, so
    // both modes agree. The catalogue shows the specification's span (3-5 min)
    mere_exposure: { typical: 127.4, limit: 127.4 },
    // <<< b3:23
    // >>> b3:24
    // the start page (25 s), the recall (about 90 s typed keywords, at most
    // 120 s), the two self-paced questions (10 s and 8 s) and the closing
    // line; "limit" = the full two minutes of recall. The catalogue shows
    // the specification's span 3-5 min
    ease_of_retrieval: { typical: 134, limit: 164 },
    // <<< b3:24
    // >>> b3:25
    // the start screen, three frame measurements, 8 practice trials
    // (fixation, the T, 300 ms to the answer, an answer of about 0.8 s,
    // 700 ms feedback, 400 ms), the screen before the main part, 64 trials
    // without feedback, one pause of about 5 s and the closing line;
    // "limit" = every 2-s answer window used. The catalogue shows the span
    // 3-5 min
    visual_masking: { typical: 170.8, limit: 257.2 },
    // <<< b3:25
    // >>> b3:26
    // the start screen, 4 practice and 24 lines (Ready about 0.9 s, 250 ms
    // blank, a marking of about 1.5 s and 1.2 s to "Confirm", 350 ms), the
    // screen before the 24 lines, the closing line; "limit" = every marker
    // waits out its 20 s after a first press of 1.5 s (with marking 0 every
    // line waits out its 10 s and the 1 s note: 358.5 s). The catalogue
    // shows the specification's span (2-3 min, slow up to about 11) instead
    line_bisection: { typical: 126.1, limit: 652.5 },
    // <<< b3:26
    // >>> b3:27
    // the start screen, 4 practice and 112 main trials (300 ms fixation, an
    // answer of about 1 s, 700 ms weather, 200 ms blank), the screen before
    // the main part, three pauses (6 s each) and the closing line; "limit" =
    // every 2.5-s window (the specification's 429.2 s plus the screens). The
    // catalogue shows the span 5-8 min, pauses extra
    weather_prediction: { typical: 285.7, limit: 459.7 },
    // <<< b3:27
    // >>> b3:28
    // the start screen, the practice rating, 6 name ratings (about 2 s,
    // 200 ms blank), the screen before the pairings, 48 pairings of 2.4 s, a
    // pause of about 5 s, the sentence before the ratings after, 6 name
    // ratings, 12 word ratings (about 1.5 s), 6 questions (about 2.2 s), the
    // screens between and the closing line; "limit" = every window used with
    // the 1-s timeout note after each. The catalogue shows the span 3-5 min,
    // slow up to about 6
    evaluative_conditioning: { typical: 213.9, limit: 338.7 },
    // <<< b3:28
    // >>> b3:29
    // the size check (about 35 s), the screen before the picture, the 30-s
    // picture, the 30-s digits, the test instruction, 16 items (300 ms
    // fixation, an answer of about 1.3 s) and the closing line; "limit" =
    // every 6-s window. The catalogue shows the specification's span 3-5 min
    schema_scene_memory: { typical: 138.1, limit: 213.3 },
    // <<< b3:29
    // >>> b3:30
    endowment_hypothetical: { typical: 76.2, limit: 76.2 },
    // <<< b3:30
    // >>> b4:31
    // the practice field 15 s, two fields of 40 s (limit: 30 s and 2 x 60 s, the longer closing line)
    cancellation_task: { typical: 116.5, limit: 173 },
    // <<< b4:31
    // >>> b4:32
    // the colour check (20 s), 12 practice and 96 main trials (400 ms cross,
    // an answer of about 750 ms, 500 ms blank), the screen after the
    // practice, three automatic 10-s pauses and the closing line; "limit" =
    // every 1.8-s window used. The catalogue shows the span 4-6 min, slow
    // up to about 7
    emotional_stroop: { typical: 234.7, limit: 348.1 },
    // <<< b4:32
    // >>> b4:33
    // start screen, three frame measurements, 8 practice trials with feedback,
    // 48 trials in two blocks with one pause, the closing line; "limit" =
    // both 3-s questions of every trial waited out
    emotional_attentional_blink: { typical: 299.6, limit: 512.4 },
    // <<< b4:33
    // >>> b4:34
    // the start screen with the word table, 12 practice and 144 main trials
    // (300 ms fixation, 250 ms letter string, an answer of about 700 ms,
    // 300 ms feedback, 200 ms blank), the practice screen, two pauses (8 s
    // each), the screen before the questions, four questions (about 2.5 s,
    // 200 ms blank) and the closing line; "limit" = every 1.8-s and 6-s
    // window. The catalogue shows the span 4-6 min, pauses extra
    valence_contingency: { typical: 335.3, limit: 520.9 },
    // <<< b4:34
    // >>> b4:35
    // the start screen, 2 practice trials of 4.8 s, the screen before the
    // initial estimates, 2 initial estimates (about 2 s, 200 ms blank), the
    // screen before the main part, 48 trials of exactly 4.8 s and the closing
    // line; "limit" = both initial estimates wait out their 6 s. The catalogue
    // shows the span 4-6 min
    classical_expectancy: { typical: 262.9, limit: 270.9 },
    // <<< b4:35
    // >>> b4:36
    // the input choice, 20 s of practice after a 3-s countdown, four rounds
    // of a 3-s countdown and 75 s, three pauses (5 s each) and the screens;
    // nothing waits for a response ("limit" = "typical"). The catalogue
    // shows the span 6-7 min, pauses extra
    operant_fixed_schedules: { typical: 372, limit: 372 },
    // <<< b4:36
    // >>> b4:37
    // the start screen, twice a measurement, 8 practice trials (400 ms
    // fixation, about 800 ms answer, 400 ms zoom, 300 ms feedback), the
    // screen before the section, a measurement and 64 main trials of the
    // same timing; the pause, the new rule and the closing line; the word
    // has no limit since task version 2.0 ("limit" = "typical"). The
    // catalogue shows 4-6 min, slow up to 8
    approach_avoidance_zoom: { typical: 310.5, limit: 310.5 },
    // <<< b4:37
    // >>> b4:38
    // the start screen, the practice (two words, 10 s of recall), the screen
    // before the list, the 1-s fixation and 36 words of 1.5 s, ten digits of
    // 3 s, the 90-s recall and the closing lines; every part is timed, so
    // "limit" equals "typical". The catalogue shows the span 3-5 min
    emotional_word_memory: { typical: 207.5, limit: 207.5 },
    // <<< b4:38
    // >>> b4:39
    // the start screen, three frame measurements, 8 practice trials (400 ms
    // cross, 500 ms words, an answer of about 0.5 s, 500 ms feedback,
    // 300 ms), the screen before the main part, 96 trials without feedback,
    // one pause of about 6 s and the closing line; "limit" = every 1.5-s
    // window used with the 500 ms note. The catalogue shows the span 4-5
    // min, slow up to about 6
    emotional_dot_probe: { typical: 201.6, limit: 353.6 },
    // <<< b4:39
    // >>> b4:40
    // the start screen, the six intros, five field checks with frame
    // measurements, 8 practice trials (500 ms, an answer of about 0.9 s,
    // 700 ms solution, 300 ms), 64 main trials (500 ms, the answer, 300 ms),
    // two ratings and the closing line; "limit" = every 3-s field with the
    // 700-ms note. The catalogue shows the span 3-5 min, slow up to 6
    emotional_face_search: { typical: 180, limit: 376 },
    // <<< b4:40
    // >>> b4:41
    // the start screen, 2 practice draws (about 2 s each), the transition
    // screen, 100 decisions (a choice of about 2.5 s plus 800 + 1,200 + 300 ms
    // of feedback) and the closing line; no time limits (self-paced), so
    // both modes agree. The catalogue shows 8-12 min, pauses extra
    four_deck_learning: { typical: 503.1, limit: 503.1 },
    // <<< b4:41
    // >>> b4:42
    // the start screen, 2 practice and 32 learning trials of 4.8 s, the
    // screen before the learning phase, the transition text, 28 test
    // questions (1.1 s plus a rating of about 1.5 s) and the closing line;
    // "limit" = every 4-s test window (the specification's 306 s plus the
    // screens). The catalogue shows the span 4-6 min
    discrimination_generalization: { typical: 259.5, limit: 329.5 },
    // <<< b4:42
    // >>> b5:43
    // practice, two lists of 15 pairs, 20 questions (typical 6 s, at most 12 s
    // with the 0.5-s note) and the screens
    paired_associate_interference: { typical: 349.1, limit: 492.1 },
    // <<< b5:43
    // >>> b5:44
    // the screens (about 40 s), the practice pairs and two sample questions,
    // the fixation and 24 pairs, 18 interim questions, ten digits and 24
    // final questions; "limit" = every answer window to the full (the
    // specification's 372 s and 516 s). The catalogue shows the span 6-8 min
    retrieval_induced_forgetting: { typical: 371.6, limit: 516.6 },
    // <<< b5:44
    // >>> b5:45
    // two self-paced problems (about 60 s and 35 s), the closing question
    // (about 8 s) and the closing line; no time limits, so both modes agree.
    // The catalogue shows the span 2-4 min
    wason_selection: { typical: 104.2, limit: 104.2 },
    // <<< b5:45
    // >>> b5:46
    // the start screen, three frame measurements, 8 practice trials (700 ms
    // empty frames, 500 ms fixation, 500 ms mean SOA, answers of about 0.9 s,
    // feedback 600 ms / 1.5 s), the screen before the main part, 80 trials
    // (answers of about 0.71 s, feedback 100 ms on average), one pause of
    // about 6 s and the closing line; "limit" = every 3-s window used with its
    // feedback. The catalogue shows the span 4-6 min, slow up to about 9
    psychological_refractory_period: { typical: 247.2, limit: 526.4 },
    // <<< b5:46
    // >>> b5:47
    // the start screen, four frame measurements, 8 practice trials with
    // feedback, the screen before part 1, 180 trials in three parts with two
    // breaks and the 8 squares of part 3, the final question and the closing
    // line; "limit" = every arrow waits out its 1.5 s and the 500 ms note
    habituation_sensitisation: { typical: 330.9, limit: 618.3 },
    // <<< b5:47
    // >>> b6:48
    // the question, 14 self-paced decisions with 400 ms of empty page after
    // each, the final question and the closing line; no time limits, so both
    // modes agree. The catalogue shows the span 3-5 min
    risky_lotteries: { typical: 129.8, limit: 129.8 },
    // <<< b6:48
    // >>> b6:49
    // the start screen, the practice, the screen between, four self-paced
    // decisions (2 x 2 rooms, 2 x 5 rooms), three empty stages and the closing
    // line; no time limits, so both modes agree. The catalogue shows 2-4 min
    // (up to about 6, plus the instructions)
    mouselab_search: { typical: 138.1, limit: 138.1 },
    // <<< b6:49
    // >>> b6:50
    // the start screen, the practice-end screen, three frame measurements, 8
    // practice trials with feedback, 168 main trials, the break and the
    // closing line; "limit" = every shape waits out its 1.5 s and its feedback
    oddball: { typical: 245.6, limit: 512.8 },
    // <<< b6:50
    // >>> b6:51
    // the start screen, the screen before block 1, the break, the screen
    // before the identification part, four frame measurements, 12 practice
    // trials with feedback, 168 main trials, 24 identification trials and
    // the closing line; "limit" = every answer window used up
    response_priming: { typical: 344.6, limit: 724.1 },
    // <<< b6:51
    // >>> b6:52
    // the start screen, two practice-end screens, the switch screen, four
    // frame measurements, 2 x 4 practice trials with feedback, 108 main
    // trials and the closing line; "limit" = every answer window used up
    prior_entry: { typical: 275.5, limit: 528.1 },
    // <<< b6:52
    // >>> b6:53
    // the start screen, four ready screens, four rounds of 16 s, three numbers,
    // four questions and the closing line; no time limits, so both modes
    // agree. The catalogue shows the span 3-5 min
    counting_bounces: { typical: 149.5, limit: 149.5 },
    // <<< b6:53
    // >>> b6:54
    // the start screen, two frame measurements, the practice end, 2 practice
    // and 12 main pictures (pre, search, box, feedback) and the closing line;
    // "limit" = every search at 30 s
    change_blindness: { typical: 174.6, limit: 521.1 },
    // <<< b6:54
    // >>> b6:55
    // the start screen, the switch screen, two practice ends, four frame
    // measurements, 16 practice trials with feedback, 160 main trials and the
    // closing line; "limit" = every digit waits out its 1.5 s and the feedback
    snarc: { typical: 292.3, limit: 521.1 },
    // <<< b6:55
    // the start screen, and per part the screen with its targets, the practice
    // field, the screen before the scored fields and four fields with their
    // button and their 0.4 s of empty field, then the closing line; "limit" =
    // every field runs into its time limit
    visual_foraging: { typical: 167.5, limit: 599.5 },
}

// the reference values carry one decimal
const TOLERANCE_SECONDS = 0.2

function seconds(taskName: string, config?: unknown, mode: "typical" | "limit" = "typical") {
    const durationMs = estimateTaskDurationMs(taskName, config, mode)
    assert.notEqual(durationMs, null, `${taskName} has no estimate`)
    return (durationMs as number) / 1000
}

test("every registered task has a duration model", () => {
    const missing = Object.keys(taskDefinitions).filter((taskName) => !hasDurationModel(taskName))
    assert.deepEqual(missing, [])
    assert.deepEqual(Object.keys(REFERENCE_SECONDS).sort(), Object.keys(taskDefinitions).sort())
})

test("default settings reproduce the reference durations", () => {
    for (const [taskName, reference] of Object.entries(REFERENCE_SECONDS)) {
        assert.ok(Math.abs(seconds(taskName) - reference.typical) <= TOLERANCE_SECONDS,
            `${taskName} typical: ${seconds(taskName)} vs ${reference.typical}`)
        assert.ok(Math.abs(seconds(taskName, undefined, "limit") - reference.limit) <= TOLERANCE_SECONDS,
            `${taskName} limit: ${seconds(taskName, undefined, "limit")} vs ${reference.limit}`)
    }
})

test("default settings show the label that belongs to the reference duration", () => {
    for (const [taskName, reference] of Object.entries(REFERENCE_SECONDS)) {
        // a task with a span of its own (v0.16.3) shows the span, with the
        // model's typical value kept for the dashboard
        const range = getTaskDurationRange(taskName)
        if (range) {
            assert.deepEqual(getTaskDurationLabel(taskName), { kind: "range", ...range, typicalMinutes: Math.round((reference.typical * 1000) / 30_000) / 2 }, taskName)
            continue
        }
        assert.deepEqual(getTaskDurationLabel(taskName), toDurationLabel(reference.typical * 1000), taskName)
    }
})

test("a span of minutes (v0.16.3): the IAT shows 6-9 min with pauses extra, the dashboard adds the model's value", () => {
    assert.deepEqual(getTaskDurationRange("iat_flowers_insects"), { min: 6, max: 9, note: "pausesExtra" })
    assert.equal(getTaskDurationRange("stroop_short"), null)
    const label = getTaskDurationLabel("iat_flowers_insects")
    assert.deepEqual(label, { kind: "range", min: 6, max: 9, note: "pausesExtra", typicalMinutes: 6 })
    const messages: Record<string, string> = {
        range: "{min}–{max} min",
        rangePausesExtra: "{min}–{max} min, pauses extra",
        rangeWithTypical: "{range} (model estimate about {minutes} min)",
        minutes: "about {minutes} min",
        minutesShort: "{minutes} min",
        underMinute: "under 1 min"
    }
    const translate = (key: string, values?: Record<string, string>) => messages[key].replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? "")
    assert.equal(formatDurationLabel(label, "en", translate), "6–9 min, pauses extra")
    assert.equal(formatDurationLabel(label, "en", translate, "short"), "6–9 min")
    assert.equal(formatDurationLabel(label, "en", translate, "detail"), "6–9 min, pauses extra (model estimate about 6 min)")
    // the ordinary labels keep their wording in the detail variant
    assert.equal(formatDurationLabel({ kind: "minutes", minutes: 4 }, "en", translate, "detail"), "about 4 min")
})

test("the estimate describes the session that would be created", () => {
    // a typed fraction is rounded, a value beyond the bounds is clamped — as in the create route
    assert.equal(seconds("attentional_network", { trialsPerCell: 2.4 }), seconds("attentional_network", { trialsPerCell: 2 }))
    assert.equal(seconds("change_detection", { repsPerSetSize: 5.4 }), seconds("change_detection", { repsPerSetSize: 5 }))
    assert.equal(seconds("stroop_short", { trialsCount: 300, timeoutMs: 2000, practiceTrials: 4 }),
        seconds("stroop_short", { trialsCount: 200, timeoutMs: 2000, practiceTrials: 4 }))
    assert.equal(seconds("stroop_short", { trialsCount: 2, timeoutMs: 2000, practiceTrials: 4 }),
        seconds("stroop_short", { trialsCount: 8, timeoutMs: 2000, practiceTrials: 4 }))
    // a huge typed number must not make a model loop for seconds
    const startedAt = Date.now()
    estimateTaskDurationMs("spatial_working_memory", { trialsCount: 1e12, timeoutMs: 8000 })
    estimateTaskDurationMs("digit_span", { maxSpan: 1e12, responseTimeoutMs: 12000 })
    assert.ok(Date.now() - startedAt < 200)
})

test("a run in which every response hits the time limit is never shorter than a typical run", () => {
    for (const taskName of Object.keys(taskDefinitions)) {
        assert.ok(seconds(taskName, undefined, "limit") >= seconds(taskName), taskName)
    }
})

test("more trials take longer, fewer practice trials take less time", () => {
    for (const [taskName, definition] of Object.entries(taskDefinitions)) {
        const base = seconds(taskName)
        for (const field of definition.configFields) {
            const defaultValue = (definition.defaultConfig as Record<string, number>)[field.key]
            if (/trial|reps|repetition/i.test(field.key) && field.max > defaultValue) {
                const more = seconds(taskName, { ...definition.defaultConfig, [field.key]: field.max })
                assert.ok(more > base, `${taskName}.${field.key} at its maximum should take longer (${more} vs ${base})`)
            }
        }
        if ("practiceTrials" in (definition.defaultConfig as Record<string, number>)) {
            const withoutPractice = seconds(taskName, { ...definition.defaultConfig, practiceTrials: 0 })
            assert.ok(withoutPractice < base, `${taskName} without practice should be shorter`)
        }
    }
})

test("a longer time limit changes the worst case, not the typical run of a quick task", () => {
    const base = seconds("stroop_short")
    assert.equal(seconds("stroop_short", { trialsCount: 24, timeoutMs: 5000, practiceTrials: 4 }), base)
    assert.ok(seconds("stroop_short", { trialsCount: 24, timeoutMs: 5000, practiceTrials: 4 }, "limit") > seconds("stroop_short", undefined, "limit"))
    // a limit below the typical response time caps the typical run
    assert.ok(seconds("stroop_short", { trialsCount: 24, timeoutMs: 250, practiceTrials: 4 }) < base)
})

test("card sorting: the length follows the criterion and the card cap, not the time limit", () => {
    const close = (actual: number, expected: number, label: string) =>
        assert.ok(Math.abs(actual - expected) <= TOLERANCE_SECONDS, `${label}: ${actual} vs ${expected}`)
    const base = { criterionRun: 6, maxCards: 64, timeoutMs: 15000, practiceTrials: 4 }

    // typical: 6 categories of criterionRun + 3 cards, capped by maxCards
    // (criterion 10 raises the cap to 72, the smallest that allows 6 categories)
    close(seconds("card_sorting", { ...base, criterionRun: 10 }), 212.8, "criterion 10")
    close(seconds("card_sorting", { ...base, criterionRun: 4 }), 128.8, "criterion 4")
    close(seconds("card_sorting", { ...base, maxCards: 48 }), 145.6, "48 cards")
    close(seconds("card_sorting", { ...base, practiceTrials: 0 }), 151.4, "no practice")
    close(seconds("card_sorting", { ...base, practiceTrials: 8 }), 170.4, "8 practice cards")
    // the time limit is generous, so it never shortens a typical sort
    close(seconds("card_sorting", { ...base, timeoutMs: 5000 }), 162.4, "5 s limit")

    // limit: every card times out, so the cap decides, whatever the criterion
    close(seconds("card_sorting", { ...base, criterionRun: 4 }, "limit"), 1077.6, "criterion 4, limit")
    close(seconds("card_sorting", { ...base, timeoutMs: 5000 }, "limit"), 397.6, "5 s limit, limit")
    // a quick silent check in the running app: the smallest cap and limit
    close(seconds("card_sorting", { ...base, maxCards: 24, timeoutMs: 5000 }, "limit"), 304.8, "silent check")

    // a session of version 1.0 runs with its config mapped to 2.0
    // ({ 6, 48, 15000, 4 }): 145.6 s, label 2.5 min (version 1.0: 69.2 s, 1 min)
    const v1Config = { trialsCount: 24, ruleRunLength: 6, timeoutMs: 3500, practiceTrials: 4 }
    close(seconds("card_sorting", v1Config), 145.6, "v1 config")
    close(seconds("card_sorting", v1Config, "limit"), 824.8, "v1 config, limit")
    assert.deepEqual(getTaskDurationLabel("card_sorting", v1Config), { kind: "minutes", minutes: 2.5 })
    assert.deepEqual(getTaskDurationLabel("card_sorting"), { kind: "minutes", minutes: 2.5 })
})

test("unknown tasks have no estimate, broken settings fall back to valid ones", () => {
    assert.equal(estimateTaskDurationMs("no_such_task"), null)
    assert.equal(estimateTaskDurationMs("__proto__"), null)
    assert.equal(getTaskDurationLabel("no_such_task"), null)
    assert.equal(seconds("flanker", { trialsCount: "abc", timeoutMs: null }), seconds("flanker"))
    assert.equal(seconds("flanker", "not an object"), seconds("flanker"))
})

test("declared settings are whole numbers after clamping", () => {
    const simon = taskDefinitions.simon
    assert.deepEqual(clampConfigToFields(simon, simon.validateConfig({ trialsCount: 9.5, timeoutMs: 1500.4 })), { trialsCount: 10, timeoutMs: 1500, practiceTrials: 4 })
    assert.deepEqual(clampConfigToFields(simon, { trialsCount: 8.4, timeoutMs: 99999.9 }), { trialsCount: 8, timeoutMs: 5000 })
    // every step in the catalog is a whole number, so rounding never changes a value set with the steppers
    for (const definition of Object.values(taskDefinitions)) {
        for (const field of definition.configFields) {
            assert.ok(Number.isInteger(field.min) && Number.isInteger(field.max) && Number.isInteger(field.step ?? 1), field.key)
        }
    }
})

test("durations are shown as under a minute or in half-minute steps", () => {
    assert.deepEqual(toDurationLabel(39_000), { kind: "underMinute" })
    assert.deepEqual(toDurationLabel(44_999), { kind: "underMinute" })
    assert.deepEqual(toDurationLabel(45_000), { kind: "minutes", minutes: 1 })
    assert.deepEqual(toDurationLabel(74_000), { kind: "minutes", minutes: 1 })
    assert.deepEqual(toDurationLabel(88_000), { kind: "minutes", minutes: 1.5 })
    assert.deepEqual(toDurationLabel(125_000), { kind: "minutes", minutes: 2 })
    assert.deepEqual(toDurationLabel(186_000), { kind: "minutes", minutes: 3 })
    assert.deepEqual(getTaskDurationLabel("stroop_short"), { kind: "underMinute" })
    assert.deepEqual(getTaskDurationLabel("psychomotor_vigilance"), { kind: "minutes", minutes: 3 })
})

test("duration text follows the language", () => {
    const messages: Record<string, string> = { underMinute: "unter 1 Min.", minutes: "ca. {minutes} Min.", minutesShort: "{minutes} Min." }
    const translate = (key: string, values?: Record<string, string>) =>
        messages[key].replace("{minutes}", values?.minutes ?? "")
    assert.equal(formatDurationLabel({ kind: "minutes", minutes: 1.5 }, "de", translate), "ca. 1,5 Min.")
    assert.equal(formatDurationLabel({ kind: "minutes", minutes: 1.5 }, "en", translate), "ca. 1.5 Min.")
    assert.equal(formatDurationLabel({ kind: "minutes", minutes: 2 }, "de", translate, "short"), "2 Min.")
    assert.equal(formatDurationLabel({ kind: "underMinute" }, "de", translate), "unter 1 Min.")
    assert.equal(formatDurationLabel({ kind: "underMinute" }, "de", translate, "short"), "<1 Min.")
    assert.equal(formatDurationLabel(null, "de", translate), null)
})
