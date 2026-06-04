ALTER TABLE "hotspots" ADD COLUMN "router_auth_url_template" text;--> statement-breakpoint
ALTER TABLE "pending_payments" ADD COLUMN "device_mac" text;--> statement-breakpoint
ALTER TABLE "pending_payments" ADD COLUMN "device_ip" text;--> statement-breakpoint
ALTER TABLE "pending_payments" ADD COLUMN "original_url" text;