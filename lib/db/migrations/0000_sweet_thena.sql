CREATE INDEX IF NOT EXISTS "sessions_tenant_status_idx" ON "sessions" USING btree ("tenant_id","status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "sessions_tenant_hotspot_idx" ON "sessions" USING btree ("tenant_id","hotspot_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "sessions_tenant_started_at_idx" ON "sessions" USING btree ("tenant_id","started_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "transactions_tenant_status_idx" ON "transactions" USING btree ("tenant_id","status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "transactions_tenant_hotspot_idx" ON "transactions" USING btree ("tenant_id","hotspot_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "transactions_tenant_created_at_idx" ON "transactions" USING btree ("tenant_id","created_at");
