-- Publications hold class-level statistics only (privacy policy section 8).
-- Rows written before v0.12.0 still carried one headline value per student
-- in distribution.values: remove the array, keep the label.
UPDATE "published_sessions"
SET "distribution" = "distribution" - 'values'
WHERE "distribution" -> 'values' IS NOT NULL;
--> statement-breakpoint
-- Demographic counts: "prefer not to say" (na) is not an answer. Empty a
-- question that fewer than 10 students (MIN_DEMOGRAPHICS_RESPONDENTS at the
-- time of this migration) really answered ...
UPDATE "published_sessions"
SET "demographics" = jsonb_set("demographics", '{ageBands}', '{}'::jsonb)
WHERE jsonb_typeof("demographics" -> 'ageBands') = 'object'
  AND (
    SELECT COALESCE(SUM(entry.value::numeric), 0)
    FROM jsonb_each_text("demographics" -> 'ageBands') AS entry
    WHERE entry.key <> 'na'
  ) < 10;
--> statement-breakpoint
UPDATE "published_sessions"
SET "demographics" = jsonb_set("demographics", '{languageMatch}', '{}'::jsonb)
WHERE jsonb_typeof("demographics" -> 'languageMatch') = 'object'
  AND (
    SELECT COALESCE(SUM(entry.value::numeric), 0)
    FROM jsonb_each_text("demographics" -> 'languageMatch') AS entry
    WHERE entry.key <> 'na'
  ) < 10;
--> statement-breakpoint
-- ... drop the "prefer not to say" counts from the questions that remain ...
UPDATE "published_sessions"
SET "demographics" = jsonb_set(
    jsonb_set("demographics", '{ageBands}', COALESCE("demographics" -> 'ageBands', '{}'::jsonb) - 'na'),
    '{languageMatch}', COALESCE("demographics" -> 'languageMatch', '{}'::jsonb) - 'na'
)
WHERE jsonb_typeof("demographics") = 'object';
--> statement-breakpoint
-- ... and remove the object when no question is left. Small cells in the
-- remaining rows are folded whenever a publication is read
-- (toPublishableDemographics), so they never reach a public page either.
UPDATE "published_sessions"
SET "demographics" = NULL
WHERE jsonb_typeof("demographics") = 'object'
  AND COALESCE("demographics" -> 'ageBands', '{}'::jsonb) = '{}'::jsonb
  AND COALESCE("demographics" -> 'languageMatch', '{}'::jsonb) = '{}'::jsonb;
