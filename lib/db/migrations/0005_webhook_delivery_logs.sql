CREATE TABLE "webhook_delivery_logs" (
        "id" text PRIMARY KEY NOT NULL,
        "tenant_id" text,
        "webhook_url" text NOT NULL,
        "event_type" text NOT NULL,
        "payload" text NOT NULL,
        "attempts" integer NOT NULL,
        "status" text NOT NULL,
        "last_http_status" integer,
        "last_error" text,
        "created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "webhook_delivery_logs" ADD CONSTRAINT "webhook_delivery_logs_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;
