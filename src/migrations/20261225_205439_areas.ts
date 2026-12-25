import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_areas_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"result" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"place" varchar
  );
  
  CREATE TABLE "pages_blocks_areas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_areas_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"result" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"place" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_areas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_areas_items" ADD CONSTRAINT "pages_blocks_areas_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_areas_items" ADD CONSTRAINT "pages_blocks_areas_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_areas" ADD CONSTRAINT "pages_blocks_areas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_areas_items" ADD CONSTRAINT "_pages_v_blocks_areas_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_areas_items" ADD CONSTRAINT "_pages_v_blocks_areas_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_areas" ADD CONSTRAINT "_pages_v_blocks_areas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_areas_items_order_idx" ON "pages_blocks_areas_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_areas_items_parent_id_idx" ON "pages_blocks_areas_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_areas_items_locale_idx" ON "pages_blocks_areas_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_areas_items_picture_idx" ON "pages_blocks_areas_items" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_areas_order_idx" ON "pages_blocks_areas" USING btree ("_order");
  CREATE INDEX "pages_blocks_areas_parent_id_idx" ON "pages_blocks_areas" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_areas_path_idx" ON "pages_blocks_areas" USING btree ("_path");
  CREATE INDEX "pages_blocks_areas_locale_idx" ON "pages_blocks_areas" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_areas_items_order_idx" ON "_pages_v_blocks_areas_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_areas_items_parent_id_idx" ON "_pages_v_blocks_areas_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_areas_items_locale_idx" ON "_pages_v_blocks_areas_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_areas_items_picture_idx" ON "_pages_v_blocks_areas_items" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_areas_order_idx" ON "_pages_v_blocks_areas" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_areas_parent_id_idx" ON "_pages_v_blocks_areas" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_areas_path_idx" ON "_pages_v_blocks_areas" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_areas_locale_idx" ON "_pages_v_blocks_areas" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_areas_items" CASCADE;
  DROP TABLE "pages_blocks_areas" CASCADE;
  DROP TABLE "_pages_v_blocks_areas_items" CASCADE;
  DROP TABLE "_pages_v_blocks_areas" CASCADE;`)
}
