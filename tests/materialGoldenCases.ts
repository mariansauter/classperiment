import { afpMaterialFor } from "../src/lib/tasks/affectivePrimingMaterials"
import { allaisLanguage, getAllaisMaterial } from "../src/lib/tasks/allaisChoicesMaterials"
import { ANCHORING_MATERIAL_VERSION, anchoringMaterialLanguage, getAnchoringMaterial } from "../src/lib/tasks/anchoringMaterials"
import { aazLanguageOf, aazPoolOf } from "../src/lib/tasks/approachAvoidanceZoomMaterials"
import { describeCardToSort, describeExample, describeKeyCard, KEY_CARDS } from "../src/lib/tasks/cardSortingLogic"
import { ceMaterialVersion } from "../src/lib/tasks/classicalExpectancyMaterials"
import { CL_WORD_SETS, getWordSet } from "../src/lib/tasks/contingencyLearningLogic"
import { cbLanguage, getCbMaterial } from "../src/lib/tasks/countingBouncesMaterials"
import { dgMaterialVersion, isDgMaterialVersion } from "../src/lib/tasks/discriminationGeneralizationMaterials"
import { drmVariantFor } from "../src/lib/tasks/drmMaterials"
import { EOR_MATERIAL_VERSIONS, eorMaterialLanguage, getEorMaterial } from "../src/lib/tasks/easeOfRetrievalMaterials"
import { eabLanguageOf, eabMaterialFor } from "../src/lib/tasks/emotionalAttentionalBlinkMaterials"
import { edpLanguage, getEdpMaterial } from "../src/lib/tasks/emotionalDotProbeMaterials"
import { esLanguageOf, getEsMaterial } from "../src/lib/tasks/emotionalStroopMaterials"
import { ewmLanguageOf, ewmMaterialFor, isEwmLanguage } from "../src/lib/tasks/emotionalWordMemoryMaterials"
import { endowmentMaterialLanguage, endowmentMaterialVersion, getEndowmentMaterial } from "../src/lib/tasks/endowmentHypotheticalMaterials"
import { EC_MATERIAL_SPEC, EC_MATERIAL_VERSIONS } from "../src/lib/tasks/evaluativeConditioningMaterials"
import { FC_MATERIAL_VERSIONS, falseConsensusLanguage, getFalseConsensusMaterial } from "../src/lib/tasks/falseConsensusMaterials"
import { fsjVariantFor } from "../src/lib/tasks/fontSizeJolMaterials"
import { FRAMING_MATERIAL_VERSION, framingMaterialLanguage, getFramingMaterial } from "../src/lib/tasks/framingMaterials"
import { iatMaterialFor } from "../src/lib/tasks/iatMaterials"
import { getMlsMaterial, mlsLanguage } from "../src/lib/tasks/mouselabSearchMaterials"
import { isPaiLanguage, PAI_MATERIALS, paiLanguageOf } from "../src/lib/tasks/pairedAssociateInterferenceMaterials"
import { getRpcMaterial, rpcLanguage, rpcMaterialVersion } from "../src/lib/tasks/repeatedPairChoicesMaterials"
import { getRepresentativenessMaterial, REPRESENTATIVENESS_MATERIAL_VERSION, representativenessLanguage } from "../src/lib/tasks/representativenessMaterials"
import {
    isRifKnownMaterialVersion,
    isRifLanguage,
    isRifRetiredVersion,
    RIF_MATERIALS,
    rifLanguageOf
} from "../src/lib/tasks/retrievalInducedForgettingMaterials"
import { getRlMaterial, rlLanguage } from "../src/lib/tasks/riskyLotteriesMaterials"
import { SCM_MATERIAL_SPEC, SCM_MATERIAL_VERSIONS } from "../src/lib/tasks/schemaSceneMaterials"
import { getMaterial as getSpmMaterial } from "../src/lib/tasks/semanticPrimingLogic"
import { getWordPool } from "../src/lib/tasks/serialPositionLogic"
import {
    AAZ_MATERIAL_VERSIONS,
    AFP_MATERIAL_VERSION,
    ALLAIS_MATERIAL_VERSIONS,
    AMP_MATERIAL_VERSION,
    CB_MATERIAL_VERSION,
    CE_MATERIAL_VERSIONS,
    CHB_MATERIAL_VERSION,
    DG_MATERIAL_VERSIONS,
    DRM_MATERIAL_VERSION,
    EAB_MATERIAL_VERSIONS,
    EC_MATERIAL_VERSION,
    EDP_MATERIAL_VERSIONS,
    EFS_MATERIAL_VERSION,
    ES_MATERIAL_VERSIONS,
    EWM_MATERIAL_VERSIONS,
    FDL_MATERIAL_VERSION,
    FSJ_MATERIAL_VERSION,
    HS_MATERIAL_VERSION,
    IAT_MATERIAL_VERSION,
    ME_MATERIAL_VERSION,
    MLS_MATERIAL_VERSIONS,
    MSK_MATERIAL_VERSION,
    ODD_MATERIAL_VERSION,
    OP_MATERIAL_VERSION,
    PAI_MATERIAL_VERSIONS,
    PEN_MATERIAL_VERSION,
    PRP_MATERIAL_VERSION,
    RIF_MATERIAL_VERSIONS,
    RL_MATERIAL_VERSIONS,
    RPC_MATERIAL_VERSIONS,
    RPR_MATERIAL_VERSION,
    SCM_MATERIAL_VERSION,
    SNARC_MATERIAL_VERSION,
    TE_MATERIAL_VERSION,
    TI_MATERIAL_VERSIONS,
    VCL_MATERIAL_VERSIONS,
    WASON_MATERIAL_VERSIONS,
    WP_MATERIAL_VERSIONS
} from "../src/lib/tasks/taskMetadata"
import { isTiMaterialVersion, tiMaterialVersion } from "../src/lib/tasks/transitiveInferenceMaterials"
import { teMaterialForLocale } from "../src/lib/tasks/truthEffectLogic"
import { resolveMaterial } from "../src/lib/tasks/material/resolve"
import { vclLanguageOf, vclMaterialOf, vclMaterialVersion } from "../src/lib/tasks/valenceContingencyMaterials"
import { getWasonMaterial, wasonLanguage } from "../src/lib/tasks/wasonSelectionMaterials"
import { isWpMaterialVersion, wpMaterialVersion } from "../src/lib/tasks/weatherPredictionMaterials"

// v0.22.0 (Batch 7, module B2): the characterisation grid behind
// tests/materialGolden.test.ts. For every task whose material depends on the
// language, and for the locales en, de, de-AT, en-US, fr and zz, the material
// a run gets: its version string, its language and a fingerprint of the
// material object (FNV-1a over its JSON; function fields drop out of JSON
// and are pinned by tests/moneyGolden.test.ts where they format money). Plus
// the accepted sets of every material-version and material-language
// validator. The fixture tests/fixtures/materialGolden.json was captured
// from the unchanged W2 seed (b5474ce) before the material registry; for fr
// and zz today's code gives the English variant (the German one for the
// seven German-only tasks), which is exactly the fallback the registry must
// reproduce. v0.23 (batch 10): those seven tasks have French, Spanish,
// Italian and Portuguese sets, so their fr rows name the French set (zz keeps
// the German one; en, de, de-AT and en-US are unchanged).

export const MATERIAL_GOLDEN_LOCALES = ["en", "de", "de-AT", "en-US", "fr", "zz"] as const

export const hashText = (text: string) => {
    let hash = 0x811c9dc5
    for (let index = 0; index < text.length; index += 1) {
        hash ^= text.charCodeAt(index)
        hash = Math.imul(hash, 0x01000193) >>> 0
    }
    return hash.toString(16).padStart(8, "0")
}

const fingerprint = (material: unknown) => (material === null || material === undefined ? "none" : hashText(JSON.stringify(material)))

type Capture = (locale: string) => { version: string; language: string; material: unknown }

// task name -> what a run with this UI locale gets today
export const MATERIAL_CAPTURES: Record<string, Capture> = {
    // the seven tasks with German fallback (until v0.23 one German set on every device;
    // since Batch 10 their own set on fr, es, it and pt pages, since Batch 11 on en pages
    // (en, en-US) too, while de and every other locale keep the German set): each capture
    // follows its runner, which hands the page tag as it is to the resolver (review F3)
    affective_priming: (locale) => {
        const material = afpMaterialFor(locale)
        return { version: material.version, language: material.language, material }
    },
    iat_flowers_insects: (locale) => {
        const material = iatMaterialFor(locale)
        return { version: material.version, language: material.language, material }
    },
    drm_false_recognition: (locale) => {
        const variant = drmVariantFor(locale)
        return { version: variant.version, language: variant.language, material: variant.material }
    },
    evaluative_conditioning: (locale) => {
        const resolved = resolveMaterial(EC_MATERIAL_SPEC, locale)
        return { version: resolved.version, language: resolved.materialLanguage, material: resolved.material }
    },
    font_size_jol: (locale) => {
        const variant = fsjVariantFor(locale)
        return { version: variant.version, language: variant.language, material: variant.material }
    },
    schema_scene_memory: (locale) => {
        const resolved = resolveMaterial(SCM_MATERIAL_SPEC, locale)
        return { version: resolved.version, language: resolved.materialLanguage, material: resolved.material }
    },
    // v0.23 (batch 10): the runner's choice (a French page gets the French set, since batch 11 an
    // English page the English one; de, de-AT and zz the German one, exactly as captured from the v0.22 seed)
    truth_effect: (locale) => {
        const { material } = teMaterialForLocale(locale)
        return { version: material.version, language: material.language, material }
    },
    // bilingual words, sentences, vignettes and money
    allais_choices: (locale) => {
        const material = getAllaisMaterial(locale)
        return { version: material.materialVersion, language: allaisLanguage(locale), material }
    },
    anchoring: (locale) => ({ version: ANCHORING_MATERIAL_VERSION, language: anchoringMaterialLanguage(locale), material: getAnchoringMaterial(locale) }),
    approach_avoidance_zoom: (locale) => {
        const pool = aazPoolOf(aazLanguageOf(locale))
        return { version: pool.version, language: aazLanguageOf(locale), material: pool }
    },
    counting_bounces: (locale) => ({ version: CB_MATERIAL_VERSION, language: cbLanguage(locale), material: getCbMaterial(locale) }),
    ease_of_retrieval: (locale) => {
        const language = eorMaterialLanguage(locale)
        return { version: EOR_MATERIAL_VERSIONS[language], language, material: getEorMaterial(locale) }
    },
    emotional_attentional_blink: (locale) => {
        const material = eabMaterialFor(eabLanguageOf(locale))
        return { version: material.materialVersion, language: eabLanguageOf(locale), material }
    },
    emotional_dot_probe: (locale) => {
        const language = edpLanguage(locale)
        return { version: EDP_MATERIAL_VERSIONS[language], language, material: getEdpMaterial(locale) }
    },
    emotional_stroop: (locale) => {
        const material = getEsMaterial(esLanguageOf(locale))
        return { version: material.version, language: esLanguageOf(locale), material }
    },
    emotional_word_memory: (locale) => {
        const material = ewmMaterialFor(ewmLanguageOf(locale))
        return { version: material.materialVersion, language: ewmLanguageOf(locale), material }
    },
    endowment_hypothetical: (locale) => {
        const language = endowmentMaterialLanguage(locale)
        return { version: endowmentMaterialVersion(language), language, material: getEndowmentMaterial(locale) }
    },
    false_consensus: (locale) => {
        const language = falseConsensusLanguage(locale)
        return { version: FC_MATERIAL_VERSIONS[language], language, material: getFalseConsensusMaterial(language) }
    },
    framing: (locale) => ({ version: FRAMING_MATERIAL_VERSION, language: framingMaterialLanguage(locale), material: getFramingMaterial(locale) }),
    mouselab_search: (locale) => {
        const material = getMlsMaterial(locale)
        return { version: material.materialVersion, language: mlsLanguage(locale), material }
    },
    paired_associate_interference: (locale) => {
        const material = PAI_MATERIALS[paiLanguageOf(locale)]
        return { version: material.materialVersion, language: paiLanguageOf(locale), material }
    },
    repeated_pair_choices: (locale) => ({ version: rpcMaterialVersion(locale), language: rpcLanguage(locale), material: getRpcMaterial(locale) }),
    representativeness: (locale) => ({ version: REPRESENTATIVENESS_MATERIAL_VERSION, language: representativenessLanguage(locale), material: getRepresentativenessMaterial(locale) }),
    retrieval_induced_forgetting: (locale) => {
        const material = RIF_MATERIALS[rifLanguageOf(locale)]
        return { version: material.materialVersion, language: rifLanguageOf(locale), material }
    },
    risky_lotteries: (locale) => {
        const material = getRlMaterial(locale)
        return { version: material.materialVersion, language: rlLanguage(locale), material }
    },
    semantic_priming: (locale) => {
        const material = getSpmMaterial(locale)
        return { version: "", language: getSpmMaterial("de") === material ? "de" : "en", material }
    },
    serial_position: (locale) => {
        const pool = getWordPool(locale)
        return { version: "", language: getWordPool("de") === pool ? "de" : "en", material: pool }
    },
    contingency_learning: (locale) => {
        const set = getWordSet(locale)
        return { version: "", language: set === CL_WORD_SETS.de ? "de" : "en", material: set }
    },
    valence_contingency: (locale) => {
        const language = vclLanguageOf(locale)
        return { version: vclMaterialVersion(language), language, material: vclMaterialOf(language) }
    },
    wason_selection: (locale) => {
        const material = getWasonMaterial(locale)
        return { version: material.materialVersion, language: wasonLanguage(locale), material }
    },
    // language-tagged neutral material: the version follows the language
    classical_expectancy: (locale) => ({ version: ceMaterialVersion(locale), language: ceMaterialVersion(locale) === CE_MATERIAL_VERSIONS.de ? "de" : "en", material: null }),
    discrimination_generalization: (locale) => ({ version: dgMaterialVersion(locale), language: dgMaterialVersion(locale) === DG_MATERIAL_VERSIONS.de ? "de" : "en", material: null }),
    transitive_inference: (locale) => ({ version: tiMaterialVersion(locale), language: tiMaterialVersion(locale) === TI_MATERIAL_VERSIONS.de ? "de" : "en", material: null }),
    weather_prediction: (locale) => ({ version: wpMaterialVersion(locale), language: wpMaterialVersion(locale) === WP_MATERIAL_VERSIONS.de ? "de" : "en", material: null }),
    // the card descriptions for screen readers (a German grammar table in code)
    card_sorting: (locale) => ({
        version: "",
        language: describeKeyCard(1, KEY_CARDS[0], locale).startsWith("Schlüsselkarte") ? "de" : "en",
        material: [describeExample(KEY_CARDS[0], locale), describeKeyCard(2, KEY_CARDS[1], locale), describeCardToSort(KEY_CARDS[3], locale)]
    })
}

// every material version string the app knows, plus values a validator must refuse
export const VERSION_PROBES: readonly unknown[] = [
    ...Object.values(TI_MATERIAL_VERSIONS),
    ...Object.values(ALLAIS_MATERIAL_VERSIONS),
    ...Object.values(RPC_MATERIAL_VERSIONS),
    ...Object.values(WP_MATERIAL_VERSIONS),
    ...Object.values(ES_MATERIAL_VERSIONS),
    ...Object.values(EAB_MATERIAL_VERSIONS),
    ...Object.values(VCL_MATERIAL_VERSIONS),
    ...Object.values(CE_MATERIAL_VERSIONS),
    ...Object.values(AAZ_MATERIAL_VERSIONS),
    ...Object.values(EWM_MATERIAL_VERSIONS),
    ...Object.values(EDP_MATERIAL_VERSIONS),
    ...Object.values(DG_MATERIAL_VERSIONS),
    ...Object.values(PAI_MATERIAL_VERSIONS),
    ...Object.values(RIF_MATERIAL_VERSIONS),
    ...Object.values(WASON_MATERIAL_VERSIONS),
    ...Object.values(RL_MATERIAL_VERSIONS),
    ...Object.values(MLS_MATERIAL_VERSIONS),
    ...Object.values(EOR_MATERIAL_VERSIONS),
    ...Object.values(FC_MATERIAL_VERSIONS),
    // v0.23: the further languages of evaluative_conditioning and schema_scene_memory (no other validator accepts them;
    // English since batch 11)
    EC_MATERIAL_VERSIONS.fr, EC_MATERIAL_VERSIONS.es, EC_MATERIAL_VERSIONS.it, EC_MATERIAL_VERSIONS.pt,
    SCM_MATERIAL_VERSIONS.fr, SCM_MATERIAL_VERSIONS.es, SCM_MATERIAL_VERSIONS.it, SCM_MATERIAL_VERSIONS.pt,
    EC_MATERIAL_VERSIONS.en, SCM_MATERIAL_VERSIONS.en,
    EC_MATERIAL_VERSIONS.el, SCM_MATERIAL_VERSIONS.el,
    EC_MATERIAL_VERSIONS.pl, SCM_MATERIAL_VERSIONS.pl, EC_MATERIAL_VERSIONS.tr, SCM_MATERIAL_VERSIONS.tr, EC_MATERIAL_VERSIONS.zh, SCM_MATERIAL_VERSIONS.zh, EC_MATERIAL_VERSIONS.ja, SCM_MATERIAL_VERSIONS.ja,
    EC_MATERIAL_VERSIONS.ar, SCM_MATERIAL_VERSIONS.ar, EC_MATERIAL_VERSIONS.fa, SCM_MATERIAL_VERSIONS.fa, EC_MATERIAL_VERSIONS.he, SCM_MATERIAL_VERSIONS.he, EC_MATERIAL_VERSIONS.hu, SCM_MATERIAL_VERSIONS.hu,
    AFP_MATERIAL_VERSION, FSJ_MATERIAL_VERSION, IAT_MATERIAL_VERSION, TE_MATERIAL_VERSION, AMP_MATERIAL_VERSION, DRM_MATERIAL_VERSION,
    ME_MATERIAL_VERSION, MSK_MATERIAL_VERSION, EC_MATERIAL_VERSION, SCM_MATERIAL_VERSION, OP_MATERIAL_VERSION, EFS_MATERIAL_VERSION,
    FDL_MATERIAL_VERSION, PRP_MATERIAL_VERSION, HS_MATERIAL_VERSION, ODD_MATERIAL_VERSION, RPR_MATERIAL_VERSION, PEN_MATERIAL_VERSION,
    CB_MATERIAL_VERSION, CHB_MATERIAL_VERSION, SNARC_MATERIAL_VERSION, ANCHORING_MATERIAL_VERSION, FRAMING_MATERIAL_VERSION,
    "rif-de-1", "rif-en-1", "rif-de-0", "rif-de-3",
    "de", "en", "fr", "zz", "DE", "", " de", "transitive-six-fr-v1", null, undefined, 1, {}
]

export const VALIDATORS: Record<string, (value: unknown) => boolean> = {
    isDgMaterialVersion,
    isTiMaterialVersion,
    isWpMaterialVersion,
    isEwmLanguage,
    isPaiLanguage,
    isRifLanguage,
    isRifKnownMaterialVersion,
    isRifRetiredVersion
}

const show = (value: unknown) => (value === undefined ? "undefined" : value === null ? "null" : JSON.stringify(value))

export function computeMaterialGolden(): Record<string, string> {
    const out: Record<string, string> = {}
    const put = (key: string, value: string) => {
        if (Object.prototype.hasOwnProperty.call(out, key)) throw new Error(`duplicate golden key ${key}`)
        out[key] = value
    }
    for (const [task, capture] of Object.entries(MATERIAL_CAPTURES)) {
        for (const locale of MATERIAL_GOLDEN_LOCALES) {
            const { version, language, material } = capture(locale)
            put(`material|${task}|${locale}`, `${version}|${language}|${fingerprint(material)}`)
        }
    }
    for (const [name, validate] of Object.entries(VALIDATORS)) {
        put(`validator|${name}`, VERSION_PROBES.filter((value) => validate(value)).map(show).join(" "))
    }
    return out
}

// one key per line, every character outside printable ASCII as \uXXXX
export function serialiseMaterialGolden(golden: Record<string, string>): string {
    const keys = Object.keys(golden).sort()
    const lines = keys.map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(golden[key])}`)
    const text = `{\n${lines.join(",\n")}\n}\n`
    return text.replace(/[^\x20-\x7e\n]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`)
}
