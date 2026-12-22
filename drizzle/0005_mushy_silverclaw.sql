CREATE TABLE "feedback" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" varchar(16) NOT NULL,
	"message" text NOT NULL,
	"email" varchar(200),
	"page" varchar(200) NOT NULL,
	"locale" varchar(5) NOT NULL,
	"app_version" varchar(20) NOT NULL,
	"user_agent" varchar(300) NOT NULL,
	"viewport" varchar(20) NOT NULL,
	"touch" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"done_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "feedback_created_at_idx" ON "feedback" USING btree ("created_at");