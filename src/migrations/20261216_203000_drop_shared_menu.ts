import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Removes the menu and foot the languages shared, whose rows the previous migration copied into each language.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "site_menu_locales" CASCADE;
  DROP TABLE "site_menu" CASCADE;
  DROP TABLE "site_foot_locales" CASCADE;
  DROP TABLE "site_foot" CASCADE;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "site_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );

  CREATE TABLE "site_menu_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );

  CREATE TABLE "site_foot" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );

  CREATE TABLE "site_foot_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );

  ALTER TABLE "site_menu" ADD CONSTRAINT "site_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_menu_locales" ADD CONSTRAINT "site_menu_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_menu"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_foot" ADD CONSTRAINT "site_foot_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_foot_locales" ADD CONSTRAINT "site_foot_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_foot"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_menu_order_idx" ON "site_menu" USING btree ("_order");
  CREATE INDEX "site_menu_parent_id_idx" ON "site_menu" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_menu_locales_parent_id_locale_unique" ON "site_menu_locales" USING btree ("_parent_id","_locale");
  CREATE INDEX "site_foot_order_idx" ON "site_foot" USING btree ("_order");
  CREATE INDEX "site_foot_parent_id_idx" ON "site_foot" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_foot_locales_parent_id_locale_unique" ON "site_foot_locales" USING btree ("_parent_id","_locale");`)
}
