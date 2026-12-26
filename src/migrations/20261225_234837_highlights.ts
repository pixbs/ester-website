import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_cases_items" ADD COLUMN "result" varchar;
  ALTER TABLE "pages_blocks_entries_items" ADD COLUMN "link_label" varchar;
  ALTER TABLE "pages_blocks_entries_items" ADD COLUMN "link_url" varchar;
  ALTER TABLE "pages_blocks_call" ADD COLUMN "highlight" boolean;
  ALTER TABLE "_pages_v_blocks_cases_items" ADD COLUMN "result" varchar;
  ALTER TABLE "_pages_v_blocks_entries_items" ADD COLUMN "link_label" varchar;
  ALTER TABLE "_pages_v_blocks_entries_items" ADD COLUMN "link_url" varchar;
  ALTER TABLE "_pages_v_blocks_call" ADD COLUMN "highlight" boolean;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_cases_items" DROP COLUMN "result";
  ALTER TABLE "pages_blocks_entries_items" DROP COLUMN "link_label";
  ALTER TABLE "pages_blocks_entries_items" DROP COLUMN "link_url";
  ALTER TABLE "pages_blocks_call" DROP COLUMN "highlight";
  ALTER TABLE "_pages_v_blocks_cases_items" DROP COLUMN "result";
  ALTER TABLE "_pages_v_blocks_entries_items" DROP COLUMN "link_label";
  ALTER TABLE "_pages_v_blocks_entries_items" DROP COLUMN "link_url";
  ALTER TABLE "_pages_v_blocks_call" DROP COLUMN "highlight";`)
}
