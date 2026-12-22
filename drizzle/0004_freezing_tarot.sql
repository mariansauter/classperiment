DROP INDEX "coil_links_publication_a_idx";--> statement-breakpoint
DROP INDEX "coil_links_publication_b_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "coil_links_publication_a_idx" ON "coil_links" USING btree ("publication_a");--> statement-breakpoint
CREATE UNIQUE INDEX "coil_links_publication_b_idx" ON "coil_links" USING btree ("publication_b");