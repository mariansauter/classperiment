// A material text with slots (v0.22.0, Batch 7, module B2): "{amount} in
// {wins} of {cases} cases". Material texts that put a number or an amount into
// a sentence are kept as such templates (pure data a translator can supply);
// the task fills the slots, an amount through formatMoney
// (src/lib/locale/money.ts). A slot without a value stays as written. No
// imports.

export function fillTemplate(template: string, values: Readonly<Record<string, string | number>>): string {
    return template.replace(/\{(\w+)\}/g, (slot, name: string) => (Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : slot))
}
