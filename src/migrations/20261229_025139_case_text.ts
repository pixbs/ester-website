import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_passage_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_passage_tone" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_passage_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_passage_tone" AS ENUM('1', '2', '3', '4');
  CREATE TABLE "pages_blocks_description_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_description" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"lead" varchar,
  	"text" varchar,
  	"note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_passage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"whole" boolean,
  	"phone_picture_id" integer,
  	"side" "enum_pages_blocks_passage_side" DEFAULT 'left',
  	"tone" "enum_pages_blocks_passage_tone" DEFAULT '2',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_description_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_description" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"lead" varchar,
  	"text" varchar,
  	"note" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_passage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"whole" boolean,
  	"phone_picture_id" integer,
  	"side" "enum__pages_v_blocks_passage_side" DEFAULT 'left',
  	"tone" "enum__pages_v_blocks_passage_tone" DEFAULT '2',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_description_parts" ADD CONSTRAINT "pages_blocks_description_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_description"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_description" ADD CONSTRAINT "pages_blocks_description_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_passage" ADD CONSTRAINT "pages_blocks_passage_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_passage" ADD CONSTRAINT "pages_blocks_passage_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_passage" ADD CONSTRAINT "pages_blocks_passage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_description_parts" ADD CONSTRAINT "_pages_v_blocks_description_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_description"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_description" ADD CONSTRAINT "_pages_v_blocks_description_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_passage" ADD CONSTRAINT "_pages_v_blocks_passage_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_passage" ADD CONSTRAINT "_pages_v_blocks_passage_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_passage" ADD CONSTRAINT "_pages_v_blocks_passage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_description_parts_order_idx" ON "pages_blocks_description_parts" USING btree ("_order");
  CREATE INDEX "pages_blocks_description_parts_parent_id_idx" ON "pages_blocks_description_parts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_description_parts_locale_idx" ON "pages_blocks_description_parts" USING btree ("_locale");
  CREATE INDEX "pages_blocks_description_order_idx" ON "pages_blocks_description" USING btree ("_order");
  CREATE INDEX "pages_blocks_description_parent_id_idx" ON "pages_blocks_description" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_description_path_idx" ON "pages_blocks_description" USING btree ("_path");
  CREATE INDEX "pages_blocks_description_locale_idx" ON "pages_blocks_description" USING btree ("_locale");
  CREATE INDEX "pages_blocks_passage_order_idx" ON "pages_blocks_passage" USING btree ("_order");
  CREATE INDEX "pages_blocks_passage_parent_id_idx" ON "pages_blocks_passage" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_passage_path_idx" ON "pages_blocks_passage" USING btree ("_path");
  CREATE INDEX "pages_blocks_passage_locale_idx" ON "pages_blocks_passage" USING btree ("_locale");
  CREATE INDEX "pages_blocks_passage_picture_idx" ON "pages_blocks_passage" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_passage_phone_picture_idx" ON "pages_blocks_passage" USING btree ("phone_picture_id");
  CREATE INDEX "_pages_v_blocks_description_parts_order_idx" ON "_pages_v_blocks_description_parts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_description_parts_parent_id_idx" ON "_pages_v_blocks_description_parts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_description_parts_locale_idx" ON "_pages_v_blocks_description_parts" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_description_order_idx" ON "_pages_v_blocks_description" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_description_parent_id_idx" ON "_pages_v_blocks_description" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_description_path_idx" ON "_pages_v_blocks_description" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_description_locale_idx" ON "_pages_v_blocks_description" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_passage_order_idx" ON "_pages_v_blocks_passage" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_passage_parent_id_idx" ON "_pages_v_blocks_passage" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_passage_path_idx" ON "_pages_v_blocks_passage" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_passage_locale_idx" ON "_pages_v_blocks_passage" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_passage_picture_idx" ON "_pages_v_blocks_passage" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_passage_phone_picture_idx" ON "_pages_v_blocks_passage" USING btree ("phone_picture_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_description_parts" CASCADE;
  DROP TABLE "pages_blocks_description" CASCADE;
  DROP TABLE "pages_blocks_passage" CASCADE;
  DROP TABLE "_pages_v_blocks_description_parts" CASCADE;
  DROP TABLE "_pages_v_blocks_description" CASCADE;
  DROP TABLE "_pages_v_blocks_passage" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_passage_side";
  DROP TYPE "public"."enum_pages_blocks_passage_tone";
  DROP TYPE "public"."enum__pages_v_blocks_passage_side";
  DROP TYPE "public"."enum__pages_v_blocks_passage_tone";`)
}
