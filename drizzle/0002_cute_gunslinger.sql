CREATE TABLE "session_usage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"started_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"task_name" text NOT NULL,
	"app_version" text NOT NULL,
	"locale" text,
	"instructor_country" char(2),
	"student_countries" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"joined_count" integer DEFAULT 0 NOT NULL,
	"started_count" integer DEFAULT 0 NOT NULL,
	"finished_count" integer DEFAULT 0 NOT NULL,
	"excluded_count" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"practice_trials" integer
);
