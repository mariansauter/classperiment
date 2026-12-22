// The material registry (v0.22.0, Batch 7, module B2): the types, the
// resolver and the generated index. The specs themselves live with their
// material (the *Materials.ts files, the two logic files with word pools) or,
// for tasks without a materials file, in neutralSpecs.ts; nothing imports
// them all (bundle rule), the index carries what the catalogue needs.
export * from "./types"
export * from "./resolve"
