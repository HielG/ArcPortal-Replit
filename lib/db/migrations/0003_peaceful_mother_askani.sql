ALTER TABLE "hotspots" ADD COLUMN "router_type" text DEFAULT 'NONE' NOT NULL;--> statement-breakpoint
ALTER TABLE "hotspots" ADD COLUMN "unifi_controller_url" text;--> statement-breakpoint
ALTER TABLE "hotspots" ADD COLUMN "unifi_api_key" text;--> statement-breakpoint
ALTER TABLE "hotspots" ADD COLUMN "unifi_site_id" text;