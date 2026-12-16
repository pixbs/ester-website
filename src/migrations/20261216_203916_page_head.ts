import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_locales" ADD COLUMN "search_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_search_title" varchar;
  ALTER TABLE "site" ADD COLUMN "share_id" integer;
  ALTER TABLE "site" ADD CONSTRAINT "site_share_id_media_id_fk" FOREIGN KEY ("share_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_share_idx" ON "site" USING btree ("share_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site" DROP CONSTRAINT "site_share_id_media_id_fk";
  
  DROP INDEX "site_share_idx";
  ALTER TABLE "pages_locales" DROP COLUMN "search_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_search_title";
  ALTER TABLE "site" DROP COLUMN "share_id";`)
}
