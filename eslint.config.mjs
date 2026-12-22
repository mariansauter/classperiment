import coreWebVitals from "eslint-config-next/core-web-vitals"

// Next 16 removed `next lint`; eslint-config-next now ships native flat
// configs for ESLint 9, replacing the previous .eslintrc.json.
const config = [
    ...coreWebVitals,
    {
        rules: {
            // New React-Compiler-era rules (react-hooks v6). The task runners'
            // phase state machines intentionally set state inside effects;
            // keep these visible as warnings rather than refactoring 33
            // working runners during a framework migration.
            "react-hooks/set-state-in-effect": "warn",
            "react-hooks/purity": "warn"
        }
    },
    {
        ignores: [
            "node_modules/**",
            ".next/**",
            "drizzle/**",
            "scripts/**",
            "tests/**"
        ]
    }
]

export default config
