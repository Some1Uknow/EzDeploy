ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "cloudfront_distribution_id" text;
--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "cloudfront_domain_name" text;
--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN IF NOT EXISTS "deletion_requested_at" timestamp;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "project_cloudfront_distribution_idx" ON "project" USING btree ("cloudfront_distribution_id") WHERE "cloudfront_distribution_id" IS NOT NULL;
