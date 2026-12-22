CREATE TABLE "coil_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"link_code" varchar(8) NOT NULL,
	"publication_a" uuid NOT NULL,
	"publication_b" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"redeemed_at" timestamp with time zone,
	CONSTRAINT "coil_links_link_code_unique" UNIQUE("link_code")
);
--> statement-breakpoint
ALTER TABLE "coil_links" ADD CONSTRAINT "coil_links_publication_a_published_sessions_id_fk" FOREIGN KEY ("publication_a") REFERENCES "public"."published_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coil_links" ADD CONSTRAINT "coil_links_publication_b_published_sessions_id_fk" FOREIGN KEY ("publication_b") REFERENCES "public"."published_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "coil_links_publication_a_idx" ON "coil_links" USING btree ("publication_a");--> statement-breakpoint
CREATE INDEX "coil_links_publication_b_idx" ON "coil_links" USING btree ("publication_b");