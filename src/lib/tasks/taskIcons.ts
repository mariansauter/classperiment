// Per-task pictogram icons for the instructor task library (design-AI mock,
// July 2026). Mapped onto the lucide-react set the app already ships, so the
// icons stay stroke-consistent and cost no new assets. Metaphors follow the
// mock where it showed one (Stroop = ink droplet, Flanker = triple chevrons).
import {
    Aperture,
    Blinds,
    CaseUpper,
    Shapes,
    ListChecks,
    Orbit,
    ArrowLeftRight,
    ArrowUpDown,
    BookOpen,
    Columns2,
    Binary,
    Box,
    ChevronsRight,
    CircleDot,
    Crosshair,
    Droplet,
    Hourglass,
    Palette,
    ListOrdered,
    Scale,
    Anchor,
    Percent,
    WholeWord,
    Eye,
    FlaskConical,
    Ghost,
    Grid3x3,
    Hand,
    Hash,
    Haze,
    Heart,
    History,
    Keyboard,
    Layers,
    type LucideIcon,
    MoveHorizontal,
    Network,
    Radio,
    Replace,
    RotateCw,
    Route,
    Ruler,
    ScanSearch,
    Search,
    Shuffle,
    Split,
    ThumbsUp,
    Timer,
    Type,
    Undo2,
    Wind,
    Zap,
    ZoomIn,
    // >>> b3:21
    Vote,
    // <<< b3:21
    // >>> b3:22a
    Signpost,
    // <<< b3:22a
    // >>> b3:22b
    ChartPie,
    // <<< b3:22b
    // >>> b3:23
    Octagon,
    // <<< b3:23
    // >>> b3:24
    NotebookPen,
    // <<< b3:24
    // >>> b3:25
    Focus,
    // <<< b3:25
    // >>> b3:26
    SeparatorVertical,
    // <<< b3:26
    // >>> b3:27
    CloudSunRain,
    // <<< b3:27
    // >>> b3:28
    Tags,
    // <<< b3:28
    // >>> b3:29
    ImageIcon,
    // <<< b3:29
    // >>> b3:30
    HandCoins,
    // <<< b3:30
    // >>> b4:31
    CircleSlash,
    // <<< b4:31
    // >>> b4:32
    Droplets,
    // <<< b4:32
    // >>> b4:33
    ScanEye,
    // <<< b4:33
    // >>> b4:34
    SmilePlus,
    // <<< b4:34
    // >>> b4:35
    BellRing,
    // <<< b4:35
    // >>> b4:36
    MousePointerClick,
    // <<< b4:36
    // >>> b4:37
    Scaling,
    // <<< b4:37
    // >>> b4:38
    BookHeart,
    // <<< b4:38
    // >>> b4:39
    LocateFixed,
    // <<< b4:39
    // >>> b4:40
    ScanFace,
    // <<< b4:40
    // >>> b4:41
    SquareStack,
    // <<< b4:41
    // >>> b4:42
    Diameter,
    // <<< b4:42
    // >>> b5:43
    Blend,
    // <<< b5:43
    // >>> b5:44
    Eraser,
    // <<< b5:44
    // >>> b5:45
    WalletCards,
    // <<< b5:45
    // >>> b5:46
    TimerReset,
    // <<< b5:46
    // >>> b5:47
    TrendingDown,
    // <<< b5:47
    // >>> b6:48
    FlipVertical2,
    // <<< b6:48
    // >>> b6:49
    LayoutGrid,
    // <<< b6:49
    // >>> b6:50
    Diamond,
    // <<< b6:50
    // >>> b6:51
    ChevronsLeftRight,
    // <<< b6:51
    // >>> b6:52
    Clock4,
    // <<< b6:52
    // >>> b6:53
    Volleyball,
    // <<< b6:53
    // >>> b6:54
    Images,
    // <<< b6:54
    // >>> b6:55
    RulerDimensionLine,
    // <<< b6:55
    Grape,
} from "lucide-react"

const TASK_ICONS: Record<string, LucideIcon> = {
    stroop_short: Droplet,
    flanker: ChevronsRight,
    posner_cueing: Crosshair,
    simon: ArrowLeftRight,
    visual_search_2afc: Search,
    popout_search: ScanSearch,
    location_probability: Type,
    attentional_network: Network,
    attentional_blink: Eye,
    inhibition_of_return: Undo2,
    psychomotor_vigilance: Timer,
    rapid_visual_processing: Zap,
    task_switching: Shuffle,
    stop_signal: Hand,
    left_right: MoveHorizontal,
    donders_response_types: Split,
    stimulus_quality: Haze,
    posner_letter_match: Binary,
    hearts_and_flowers: Heart,
    negative_priming: Ghost,
    n_back: History,
    digit_span: Hash,
    spatial_working_memory: Grid3x3,
    change_detection: Replace,
    serial_reaction_time: Keyboard,
    trail_making: Route,
    card_sorting: Layers,
    symbol_digit_substitution: Binary,
    signal_detection: Radio,
    motion_decision: Wind,
    navon_global_local: ZoomIn,
    mental_rotation_letters: RotateCw,
    mental_rotation_objects: Box,
    mueller_lyer: Ruler,
    redundant_target: CircleDot,
    delay_discounting: Hourglass,
    contingency_learning: Palette,
    serial_position: ListOrdered,
    semantic_priming: WholeWord,
    framing: Scale,
    anchoring: Anchor,
    representativeness: Percent,
    affective_priming: ThumbsUp,
    // neutral on purpose: the projector shows the icon before the reveal
    font_size_jol: BookOpen,
    // a wheel-like aperture: the projector shows it before the reveal, it
    // names no load
    color_report: Aperture,
    // two sides: the projector shows it before the reveal, it names no category
    iat_flowers_insects: Columns2,
    // astronomy: the projector shows it before the reveal, it names neither
    // repetition nor credibility
    truth_effect: Orbit,
    // stripes: the projector shows it before the reveal, it names no contrast
    gabor_contrast: Blinds,
    // abstract shapes: the projector shows it before the reveal, it names
    // neither the photos nor their valence
    affect_misattribution: Shapes,
    // a list with checks: the projector shows it before the reveal, it names
    // neither the themes nor the never-shown words
    drm_false_recognition: ListChecks,
    // capital letters: the projector shows it before the reveal, it names
    // neither the cue nor its delay
    sperling_partial_report: CaseUpper,
    // two arrows, up and down: which of two ranks higher; the projector
    // shows it before the reveal, it names neither the inner pairs nor the
    // transfer
    transitive_inference: ArrowUpDown,
    // >>> b3:21
    // a ballot: the projector shows it before the reveal, it names neither
    // the estimate nor the comparison of the choice groups
    false_consensus: Vote,
    // <<< b3:21
    // >>> b3:22a
    // a signpost: a choice between ways; the projector shows it before the
    // reveal, it names neither the offers nor the link between them
    allais_choices: Signpost,
    // <<< b3:22a
    // >>> b3:22b
    // a pie share, as on the offer cards: the projector shows it before the
    // reveal, it names neither cycles nor intransitivity
    repeated_pair_choices: ChartPie,
    // <<< b3:22b
    // >>> b3:23
    // twelve own eight-cornered polygons
    mere_exposure: Octagon,
    // <<< b3:23
    // >>> b3:24
    // a notebook with a pen: the projector shows it before the reveal, it
    // names neither the number of examples nor the heuristic
    ease_of_retrieval: NotebookPen,
    // <<< b3:24
    // >>> b3:25
    // a viewfinder around a dot: look at the middle; the projector shows it
    // before the reveal, it names neither the mask nor the intervals
    visual_masking: Focus,
    // <<< b3:25
    // >>> b3:26
    // a mark between two arrows: the projector shows it before the reveal,
    // it names no side and no bias
    line_bisection: SeparatorVertical,
    // <<< b3:26
    // >>> b3:27
    // a cloud with sun and rain: predicting the weather; the projector shows
    // it before the reveal, it names neither the cues nor the probabilities
    weather_prediction: CloudSunRain,
    // <<< b3:27
    // >>> b3:28
    // name tags: the projector shows it before the reveal, it names neither
    // the pairings nor the valence of the words
    evaluative_conditioning: Tags,
    // <<< b3:28
    // >>> b3:29
    // a framed picture: the projector shows it before the reveal; it names
    // neither the room nor its objects
    schema_scene_memory: ImageIcon,
    // <<< b3:29
    // >>> b3:30
    // a hand with coins: a price, without naming the roles; the projector
    // shows it before the reveal
    endowment_hypothetical: HandCoins,
    // <<< b3:30
    // >>> b4:31
    // a circle with a stroke across it: the projector shows it before the
    // reveal; it names neither the paths nor a side
    cancellation_task: CircleSlash,
    // <<< b4:31
    // >>> b4:32
    // drops of colour: naming the font colour; the projector shows it before
    // the reveal, it names neither the word groups nor the comparison
    emotional_stroop: Droplets,
    // <<< b4:32
    // >>> b4:33
    // an eye in a scanning frame: watching a fast stream, without naming
    // the emotion of the words or the blink; the projector shows it before the reveal
    emotional_attentional_blink: ScanEye,
    // <<< b4:33
    // >>> b4:34
    // a face with a plus: words of a pleasant or unpleasant kind; the
    // projector shows it before the reveal, it names neither the letter
    // strings nor the frequencies
    valence_contingency: SmilePlus,
    // <<< b4:34
    // >>> b4:35
    // a bell that rings: a signal announces an event; the projector shows it
    // before the reveal, it names neither the shapes nor the frequencies
    classical_expectancy: BellRing,
    // <<< b4:35
    // >>> b4:36
    // a pointer clicking: actions that bring points; the projector shows it
    // before the reveal, it names neither the rules nor the evaluation
    operant_fixed_schedules: MousePointerClick,
    // <<< b4:36
    // >>> b4:37
    // a scaling frame: it names neither the valence nor a direction of the effect
    approach_avoidance_zoom: Scaling,
    // <<< b4:37
    // >>> b4:38
    emotional_word_memory: BookHeart,
    // <<< b4:38
    // >>> b4:39
    emotional_dot_probe: LocateFixed,
    // <<< b4:39
    // >>> b4:40
    // a face in a viewfinder: the projector shows it before the reveal; it
    // names neither the emotion nor the target
    emotional_face_search: ScanFace,
    // <<< b4:40
    // >>> b4:41
    // a stack of cards: choosing between decks; the projector shows it
    // before the reveal, it names neither the types nor the schedules
    four_deck_learning: SquareStack,
    // <<< b4:41
    // >>> b4:42
    // a circle with its diameter: the projector shows it before the reveal;
    // it names neither the star nor the sizes' meaning
    discrimination_generalization: Diameter,
    // <<< b4:42
    // >>> b5:43
    // two overlapping circles: the projector shows it before the reveal; it
    // names neither the overlap of the lists nor interference
    paired_associate_interference: Blend,
    // <<< b5:43
    // >>> b5:44
    // an eraser: the projector shows it before the reveal; it names neither
    // the practice nor the forgetting
    retrieval_induced_forgetting: Eraser,
    // <<< b5:44
    // >>> b5:45
    // a few cards fanned out: the projector shows it before the reveal; it
    // names neither the rule nor the solution
    wason_selection: WalletCards,
    // <<< b5:45
    // >>> b5:46
    psychological_refractory_period: TimerReset,
    // <<< b5:46
    // >>> b5:47
    // the owner's icon for the task (DECISIONS-B5): a falling line
    habituation_sensitisation: TrendingDown,
    // <<< b5:47
    // >>> b6:48
    // a shape and its mirror image: the gains mirrored as losses; the
    // projector shows it before the reveal, and it names no effect
    risky_lotteries: FlipVertical2,
    // <<< b6:48
    // >>> b6:49
    // a grid of fields: the board of covered details; the projector shows it
    // before the reveal, and it names no effect
    mouselab_search: LayoutGrid,
    // <<< b6:49
    // >>> b6:50
    // the icon of the fixed map (DECISIONS-B6): a diamond, one of the task's two shapes
    oddball: Diamond,
    // <<< b6:50
    // >>> b6:51
    // the icon of the fixed map (DECISIONS-B6): two chevrons pointing left and right
    response_priming: ChevronsLeftRight,
    // <<< b6:51
    // >>> b6:52
    // the icon of the fixed map (DECISIONS-B6): a clock, the timing of two events
    prior_entry: Clock4,
    // <<< b6:52
    // >>> b6:53
    // a ball with its curved seams: the moving shapes that bounce off the
    // edges; the projector shows it before the reveal, and it names no effect
    counting_bounces: Volleyball,
    // <<< b6:53
    // >>> b6:54
    // the icon of the fixed map (DECISIONS-B6): pictures, the scenes that alternate
    change_blindness: Images,
    // <<< b6:54
    // >>> b6:55
    // the icon of the fixed map (DECISIONS-B6): a ruler with a dimension line
    snarc: RulerDimensionLine,
    // <<< b6:55
    // berries to pick: collecting targets of two kinds
    visual_foraging: Grape,
}

export function getTaskIcon(taskName: string): LucideIcon {
    return TASK_ICONS[taskName] ?? FlaskConical
}
