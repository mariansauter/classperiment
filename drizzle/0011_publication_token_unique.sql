-- One entry per manage token (review of 2026-12, finding 05). A token is
-- created with its entry and stands for it through every republish, so by
-- design no two rows share one; until now nothing enforced that, and two ends
-- of one session at the same moment could both insert the automatic entry.
-- With the index the writers decide in one statement (INSERT ... ON CONFLICT,
-- publish.ts). Production held no duplicate on 2026-12-12 (23 rows, 23
-- tokens). If a database does hold one, this statement fails and the
-- migration stops before anything is changed: the duplicate is then looked
-- at by hand.
CREATE UNIQUE INDEX "published_sessions_manage_token_idx" ON "published_sessions" USING btree ("manage_token");--> statement-breakpoint
-- The stored copy of the session's aggregate is emptied (finding 01). The
-- column took the class median of every field of the students' summaries,
-- also of a field that only one student had a value for, which the privacy
-- policy (section 8) rules out for values that rest on fewer than 5 persons.
-- No code ever read the column; from v0.36.0 on it is written empty. The
-- column itself stays, NOT NULL as before. What the rankings show (headline
-- value, presenter, settings) is in other columns and is not touched.
UPDATE "published_sessions" SET "aggregate" = '{}'::jsonb WHERE "aggregate" <> '{}'::jsonb;
