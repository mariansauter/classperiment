-- The usage row of a session gains: the task version of its settings,
-- whether it ran as experimental ("in Erprobung"), for such a session one
-- word on whether the result of the whole class lay in the expected
-- direction, and for every task the central result of the class as numbers
-- (kept only from ten persons). Nullable columns without a default:
-- Postgres adds them to the catalogue only, the existing rows read as NULL.
ALTER TABLE "session_usage" ADD COLUMN "task_version" text;--> statement-breakpoint
ALTER TABLE "session_usage" ADD COLUMN "experimental" boolean;--> statement-breakpoint
ALTER TABLE "session_usage" ADD COLUMN "direction" varchar(16);--> statement-breakpoint
ALTER TABLE "session_usage" ADD COLUMN "class_result" jsonb;
