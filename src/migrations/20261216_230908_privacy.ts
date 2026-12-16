import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site" ADD COLUMN "privacy_id" integer;
  ALTER TABLE "words_locales" ADD COLUMN "privacy" varchar;
  ALTER TABLE "site" ADD CONSTRAINT "site_privacy_id_pages_id_fk" FOREIGN KEY ("privacy_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_privacy_idx" ON "site" USING btree ("privacy_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site" DROP CONSTRAINT "site_privacy_id_pages_id_fk";
  
  DROP INDEX "site_privacy_idx";
  ALTER TABLE "site" DROP COLUMN "privacy_id";
  ALTER TABLE "words_locales" DROP COLUMN "privacy";`)
}
