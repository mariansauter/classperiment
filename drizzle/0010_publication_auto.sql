-- A publication gains the mark "auto": the server created the entry itself
-- when the session ended or expired with the pre-selected option "Publish
-- the class result anonymously" (privacy policy section 8). Such a row names
-- no institution and no session label and stores the month as its public
-- time; recorded_at holds when it was written, for the operator's evening
-- report only. Every existing row was published by its lecturer: auto reads
-- false, recorded_at NULL. A constant default and a nullable column:
-- Postgres adds both to the catalogue only, no row is rewritten.
ALTER TABLE "published_sessions" ADD COLUMN "auto" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "published_sessions" ADD COLUMN "recorded_at" timestamp with time zone;
