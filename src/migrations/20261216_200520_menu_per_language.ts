import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_menu_by_language" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_foot_by_language" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  ALTER TABLE "site_menu_by_language" ADD CONSTRAINT "site_menu_by_language_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_foot_by_language" ADD CONSTRAINT "site_foot_by_language_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_menu_by_language_order_idx" ON "site_menu_by_language" USING btree ("_order");
  CREATE INDEX "site_menu_by_language_parent_id_idx" ON "site_menu_by_language" USING btree ("_parent_id");
  CREATE INDEX "site_menu_by_language_locale_idx" ON "site_menu_by_language" USING btree ("_locale");
  CREATE INDEX "site_foot_by_language_order_idx" ON "site_foot_by_language" USING btree ("_order");
  CREATE INDEX "site_foot_by_language_parent_id_idx" ON "site_foot_by_language" USING btree ("_parent_id");
  CREATE INDEX "site_foot_by_language_locale_idx" ON "site_foot_by_language" USING btree ("_locale");`)
  // The shared rows are copied into each language they have a name in; the old tables stay until a later migration.
  for (const name of ['menu', 'foot'])
    await db.execute(
      sql.raw(`
  INSERT INTO "site_${name}_by_language" ("_order", "_parent_id", "_locale", "id", "label", "url")
  SELECT shared."_order", shared."_parent_id", named."_locale", substr(md5(shared."id" || named."_locale"), 1, 24), named."label", shared."url"
  FROM "site_${name}" shared JOIN "site_${name}_locales" named ON named."_parent_id" = shared."id";`),
    )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "site_menu_by_language" CASCADE;
  DROP TABLE "site_foot_by_language" CASCADE;`)
}
