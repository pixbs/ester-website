import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" ADD COLUMN "sky_id" integer;
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "sky_id" integer;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_sky_id_media_id_fk" FOREIGN KEY ("sky_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_sky_id_media_id_fk" FOREIGN KEY ("sky_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_sky_idx" ON "pages_blocks_hero" USING btree ("sky_id");
  CREATE INDEX "_pages_v_blocks_hero_sky_idx" ON "_pages_v_blocks_hero" USING btree ("sky_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" DROP CONSTRAINT "pages_blocks_hero_sky_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero" DROP CONSTRAINT "_pages_v_blocks_hero_sky_id_media_id_fk";
  
  DROP INDEX "pages_blocks_hero_sky_idx";
  DROP INDEX "_pages_v_blocks_hero_sky_idx";
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "sky_id";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "sky_id";`)
}
