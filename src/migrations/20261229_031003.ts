import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_rail_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"picture_id" integer,
  	"whole" boolean,
  	"phone_picture_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar
  );
  
  CREATE TABLE "pages_blocks_rail" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_stage_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"picture_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar
  );
  
  CREATE TABLE "pages_blocks_stage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rail_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"picture_id" integer,
  	"whole" boolean,
  	"phone_picture_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rail" (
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
  
  CREATE TABLE "_pages_v_blocks_stage_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"picture_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "words_locales" ADD COLUMN "slides_label" varchar;
  ALTER TABLE "words_locales" ADD COLUMN "slides_back" varchar;
  ALTER TABLE "words_locales" ADD COLUMN "slides_on" varchar;
  ALTER TABLE "pages_blocks_rail_items" ADD CONSTRAINT "pages_blocks_rail_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_rail_items" ADD CONSTRAINT "pages_blocks_rail_items_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_rail_items" ADD CONSTRAINT "pages_blocks_rail_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_rail"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rail" ADD CONSTRAINT "pages_blocks_rail_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stage_items" ADD CONSTRAINT "pages_blocks_stage_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_stage_items" ADD CONSTRAINT "pages_blocks_stage_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stage" ADD CONSTRAINT "pages_blocks_stage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rail_items" ADD CONSTRAINT "_pages_v_blocks_rail_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rail_items" ADD CONSTRAINT "_pages_v_blocks_rail_items_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rail_items" ADD CONSTRAINT "_pages_v_blocks_rail_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_rail"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rail" ADD CONSTRAINT "_pages_v_blocks_rail_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stage_items" ADD CONSTRAINT "_pages_v_blocks_stage_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stage_items" ADD CONSTRAINT "_pages_v_blocks_stage_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stage" ADD CONSTRAINT "_pages_v_blocks_stage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_rail_items_order_idx" ON "pages_blocks_rail_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_rail_items_parent_id_idx" ON "pages_blocks_rail_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rail_items_locale_idx" ON "pages_blocks_rail_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_rail_items_picture_idx" ON "pages_blocks_rail_items" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_rail_items_phone_picture_idx" ON "pages_blocks_rail_items" USING btree ("phone_picture_id");
  CREATE INDEX "pages_blocks_rail_order_idx" ON "pages_blocks_rail" USING btree ("_order");
  CREATE INDEX "pages_blocks_rail_parent_id_idx" ON "pages_blocks_rail" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rail_path_idx" ON "pages_blocks_rail" USING btree ("_path");
  CREATE INDEX "pages_blocks_rail_locale_idx" ON "pages_blocks_rail" USING btree ("_locale");
  CREATE INDEX "pages_blocks_stage_items_order_idx" ON "pages_blocks_stage_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_stage_items_parent_id_idx" ON "pages_blocks_stage_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stage_items_locale_idx" ON "pages_blocks_stage_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_stage_items_picture_idx" ON "pages_blocks_stage_items" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_stage_order_idx" ON "pages_blocks_stage" USING btree ("_order");
  CREATE INDEX "pages_blocks_stage_parent_id_idx" ON "pages_blocks_stage" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stage_path_idx" ON "pages_blocks_stage" USING btree ("_path");
  CREATE INDEX "pages_blocks_stage_locale_idx" ON "pages_blocks_stage" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_rail_items_order_idx" ON "_pages_v_blocks_rail_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rail_items_parent_id_idx" ON "_pages_v_blocks_rail_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rail_items_locale_idx" ON "_pages_v_blocks_rail_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_rail_items_picture_idx" ON "_pages_v_blocks_rail_items" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_rail_items_phone_picture_idx" ON "_pages_v_blocks_rail_items" USING btree ("phone_picture_id");
  CREATE INDEX "_pages_v_blocks_rail_order_idx" ON "_pages_v_blocks_rail" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rail_parent_id_idx" ON "_pages_v_blocks_rail" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rail_path_idx" ON "_pages_v_blocks_rail" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_rail_locale_idx" ON "_pages_v_blocks_rail" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_stage_items_order_idx" ON "_pages_v_blocks_stage_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stage_items_parent_id_idx" ON "_pages_v_blocks_stage_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stage_items_locale_idx" ON "_pages_v_blocks_stage_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_stage_items_picture_idx" ON "_pages_v_blocks_stage_items" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_stage_order_idx" ON "_pages_v_blocks_stage" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stage_parent_id_idx" ON "_pages_v_blocks_stage" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stage_path_idx" ON "_pages_v_blocks_stage" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_stage_locale_idx" ON "_pages_v_blocks_stage" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_rail_items" CASCADE;
  DROP TABLE "pages_blocks_rail" CASCADE;
  DROP TABLE "pages_blocks_stage_items" CASCADE;
  DROP TABLE "pages_blocks_stage" CASCADE;
  DROP TABLE "_pages_v_blocks_rail_items" CASCADE;
  DROP TABLE "_pages_v_blocks_rail" CASCADE;
  DROP TABLE "_pages_v_blocks_stage_items" CASCADE;
  DROP TABLE "_pages_v_blocks_stage" CASCADE;
  ALTER TABLE "words_locales" DROP COLUMN "slides_label";
  ALTER TABLE "words_locales" DROP COLUMN "slides_back";
  ALTER TABLE "words_locales" DROP COLUMN "slides_on";`)
}
