import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_pictures_items" (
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
  
  CREATE TABLE "pages_blocks_pictures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"flush" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_small_pictures_items" (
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
  
  CREATE TABLE "pages_blocks_small_pictures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pictures_items" (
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
  
  CREATE TABLE "_pages_v_blocks_pictures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"flush" boolean,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_small_pictures_items" (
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
  
  CREATE TABLE "_pages_v_blocks_small_pictures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_pictures_items" ADD CONSTRAINT "pages_blocks_pictures_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pictures_items" ADD CONSTRAINT "pages_blocks_pictures_items_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pictures_items" ADD CONSTRAINT "pages_blocks_pictures_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pictures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pictures" ADD CONSTRAINT "pages_blocks_pictures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_small_pictures_items" ADD CONSTRAINT "pages_blocks_small_pictures_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_small_pictures_items" ADD CONSTRAINT "pages_blocks_small_pictures_items_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_small_pictures_items" ADD CONSTRAINT "pages_blocks_small_pictures_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_small_pictures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_small_pictures" ADD CONSTRAINT "pages_blocks_small_pictures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pictures_items" ADD CONSTRAINT "_pages_v_blocks_pictures_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pictures_items" ADD CONSTRAINT "_pages_v_blocks_pictures_items_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pictures_items" ADD CONSTRAINT "_pages_v_blocks_pictures_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pictures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pictures" ADD CONSTRAINT "_pages_v_blocks_pictures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_small_pictures_items" ADD CONSTRAINT "_pages_v_blocks_small_pictures_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_small_pictures_items" ADD CONSTRAINT "_pages_v_blocks_small_pictures_items_phone_picture_id_media_id_fk" FOREIGN KEY ("phone_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_small_pictures_items" ADD CONSTRAINT "_pages_v_blocks_small_pictures_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_small_pictures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_small_pictures" ADD CONSTRAINT "_pages_v_blocks_small_pictures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_pictures_items_order_idx" ON "pages_blocks_pictures_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_pictures_items_parent_id_idx" ON "pages_blocks_pictures_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pictures_items_locale_idx" ON "pages_blocks_pictures_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_pictures_items_picture_idx" ON "pages_blocks_pictures_items" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_pictures_items_phone_picture_idx" ON "pages_blocks_pictures_items" USING btree ("phone_picture_id");
  CREATE INDEX "pages_blocks_pictures_order_idx" ON "pages_blocks_pictures" USING btree ("_order");
  CREATE INDEX "pages_blocks_pictures_parent_id_idx" ON "pages_blocks_pictures" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pictures_path_idx" ON "pages_blocks_pictures" USING btree ("_path");
  CREATE INDEX "pages_blocks_pictures_locale_idx" ON "pages_blocks_pictures" USING btree ("_locale");
  CREATE INDEX "pages_blocks_small_pictures_items_order_idx" ON "pages_blocks_small_pictures_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_small_pictures_items_parent_id_idx" ON "pages_blocks_small_pictures_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_small_pictures_items_locale_idx" ON "pages_blocks_small_pictures_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_small_pictures_items_picture_idx" ON "pages_blocks_small_pictures_items" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_small_pictures_items_phone_picture_idx" ON "pages_blocks_small_pictures_items" USING btree ("phone_picture_id");
  CREATE INDEX "pages_blocks_small_pictures_order_idx" ON "pages_blocks_small_pictures" USING btree ("_order");
  CREATE INDEX "pages_blocks_small_pictures_parent_id_idx" ON "pages_blocks_small_pictures" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_small_pictures_path_idx" ON "pages_blocks_small_pictures" USING btree ("_path");
  CREATE INDEX "pages_blocks_small_pictures_locale_idx" ON "pages_blocks_small_pictures" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_pictures_items_order_idx" ON "_pages_v_blocks_pictures_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pictures_items_parent_id_idx" ON "_pages_v_blocks_pictures_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pictures_items_locale_idx" ON "_pages_v_blocks_pictures_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_pictures_items_picture_idx" ON "_pages_v_blocks_pictures_items" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_pictures_items_phone_picture_idx" ON "_pages_v_blocks_pictures_items" USING btree ("phone_picture_id");
  CREATE INDEX "_pages_v_blocks_pictures_order_idx" ON "_pages_v_blocks_pictures" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pictures_parent_id_idx" ON "_pages_v_blocks_pictures" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pictures_path_idx" ON "_pages_v_blocks_pictures" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_pictures_locale_idx" ON "_pages_v_blocks_pictures" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_small_pictures_items_order_idx" ON "_pages_v_blocks_small_pictures_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_small_pictures_items_parent_id_idx" ON "_pages_v_blocks_small_pictures_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_small_pictures_items_locale_idx" ON "_pages_v_blocks_small_pictures_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_small_pictures_items_picture_idx" ON "_pages_v_blocks_small_pictures_items" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_small_pictures_items_phone_picture_idx" ON "_pages_v_blocks_small_pictures_items" USING btree ("phone_picture_id");
  CREATE INDEX "_pages_v_blocks_small_pictures_order_idx" ON "_pages_v_blocks_small_pictures" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_small_pictures_parent_id_idx" ON "_pages_v_blocks_small_pictures" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_small_pictures_path_idx" ON "_pages_v_blocks_small_pictures" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_small_pictures_locale_idx" ON "_pages_v_blocks_small_pictures" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_pictures_items" CASCADE;
  DROP TABLE "pages_blocks_pictures" CASCADE;
  DROP TABLE "pages_blocks_small_pictures_items" CASCADE;
  DROP TABLE "pages_blocks_small_pictures" CASCADE;
  DROP TABLE "_pages_v_blocks_pictures_items" CASCADE;
  DROP TABLE "_pages_v_blocks_pictures" CASCADE;
  DROP TABLE "_pages_v_blocks_small_pictures_items" CASCADE;
  DROP TABLE "_pages_v_blocks_small_pictures" CASCADE;`)
}
