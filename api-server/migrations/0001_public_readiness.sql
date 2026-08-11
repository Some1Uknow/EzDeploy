CREATE INDEX IF NOT EXISTS "account_user_provider_idx" ON "account" USING btree ("user_id", "provider_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "project_user_created_idx" ON "project" USING btree ("user_id", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "project_status_updated_idx" ON "project" USING btree ("status", "updated_at");
