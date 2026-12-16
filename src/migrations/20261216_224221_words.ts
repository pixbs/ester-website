import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "words" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "words_locales" (
  	"soon" varchar,
  	"languages" varchar,
  	"links" varchar,
  	"main" varchar,
  	"menu" varchar,
  	"skip" varchar,
  	"contents" varchar,
  	"top" varchar,
  	"form_send" varchar,
  	"form_sending" varchar,
  	"form_sent_title" varchar,
  	"form_sent" varchar,
  	"form_missing" varchar,
  	"form_address" varchar,
  	"form_limited" varchar,
  	"form_failed" varchar,
  	"form_choose" varchar,
  	"form_required" varchar,
  	"form_incomplete" varchar,
  	"lost_title" varchar,
  	"lost_text" varchar,
  	"lost_back" varchar,
  	"consent_accept" varchar,
  	"consent_decline" varchar,
  	"consent_settings" varchar,
  	"consent_close" varchar,
  	"consent_save" varchar,
  	"consent_needed" varchar,
  	"consent_always" varchar,
  	"consent_kept" varchar,
  	"draft_text" varchar,
  	"draft_leave" varchar,
  	"error_title" varchar,
  	"error_text" varchar,
  	"error_retry" varchar,
  	"error_back" varchar,
  	"cookies_analytics_title" varchar,
  	"cookies_analytics_purpose" varchar,
  	"cookies_analytics_details" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "words_locales" ADD CONSTRAINT "words_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."words"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "words_locales_parent_id_locale_unique" ON "words_locales" USING btree ("_parent_id","_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "words" CASCADE;
  DROP TABLE "words_locales" CASCADE;`)
}
