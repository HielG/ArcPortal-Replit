CREATE TYPE "public"."pending_payment_status" AS ENUM('PENDING', 'PAID', 'FAILED', 'EXPIRED');--> statement-breakpoint
CREATE TABLE "pending_payments" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"hotspot_id" text NOT NULL,
	"tenant_slug" text NOT NULL,
	"hotspot_slug" text NOT NULL,
	"xendit_invoice_id" text NOT NULL,
	"xendit_invoice_url" text NOT NULL,
	"duration_hours" integer NOT NULL,
	"speed_mbps" integer NOT NULL,
	"amount" integer NOT NULL,
	"payment_method" text NOT NULL,
	"voucher_code" text,
	"status" "pending_payment_status" DEFAULT 'PENDING' NOT NULL,
	"session_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pending_payments" ADD CONSTRAINT "pending_payments_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pending_payments" ADD CONSTRAINT "pending_payments_hotspot_id_hotspots_id_fk" FOREIGN KEY ("hotspot_id") REFERENCES "public"."hotspots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pending_payments_xendit_invoice_idx" ON "pending_payments" USING btree ("xendit_invoice_id");--> statement-breakpoint
CREATE INDEX "pending_payments_status_idx" ON "pending_payments" USING btree ("status","created_at");