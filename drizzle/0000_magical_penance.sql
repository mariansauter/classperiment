CREATE TABLE "published_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"manage_token" uuid DEFAULT gen_random_uuid() NOT NULL,
	"task_name" text NOT NULL,
	"task_version" text NOT NULL,
	"country" varchar(2) NOT NULL,
	"institution" text NOT NULL,
	"session_label" text,
	"participant_count" integer NOT NULL,
	"headline_metric" double precision,
	"headline_label" text,
	"aggregate" jsonb NOT NULL,
	"distribution" jsonb NOT NULL,
	"demographics" jsonb,
	"app_version" text NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"retracted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "published_sessions_task_country_idx" ON "published_sessions" USING btree ("task_name","country");