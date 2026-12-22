-- The validated settings of a publication's session. A nullable column
-- without a default: Postgres adds it to the catalogue only and leaves the
-- existing rows as they are (they read as NULL, "settings not recorded").
ALTER TABLE "published_sessions" ADD COLUMN "settings" jsonb;
