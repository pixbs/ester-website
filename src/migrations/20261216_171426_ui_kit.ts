import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_title_tone" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_title_tone" AS ENUM('1', '2', '3', '4');
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"note" varchar,
  	"button_label" varchar,
  	"button_url" varchar,
  	"picture_id" integer,
  	"subject_x" numeric DEFAULT 50,
  	"subject_top" numeric DEFAULT 20,
  	"subject_height" numeric DEFAULT 20,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_title" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"tone" "enum_pages_blocks_title_tone" DEFAULT '2',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_topics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"figure" varchar
  );
  
  CREATE TABLE "pages_blocks_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cases_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"url" varchar,
  	"picture_id" integer
  );
  
  CREATE TABLE "pages_blocks_cases" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_roles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"word" varchar,
  	"area" varchar,
  	"note" varchar,
  	"text" varchar,
  	"highlight" boolean
  );
  
  CREATE TABLE "pages_blocks_roles" (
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
  
  CREATE TABLE "pages_blocks_lists_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "pages_blocks_lists" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_entries_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"note" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"second_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_fact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"figure" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_answers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"large" boolean
  );
  
  CREATE TABLE "pages_blocks_answers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"note" varchar,
  	"url" varchar,
  	"picture_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_call" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"button_label" varchar,
  	"button_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_closing" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"picture_id" integer,
  	"turning_picture_id" integer,
  	"turning_x" numeric DEFAULT 50,
  	"turning_y" numeric DEFAULT 50,
  	"turning_axis" numeric DEFAULT 0,
  	"turning_squash" numeric DEFAULT 100,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "_pages_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"note" varchar,
  	"button_label" varchar,
  	"button_url" varchar,
  	"picture_id" integer,
  	"subject_x" numeric DEFAULT 50,
  	"subject_top" numeric DEFAULT 20,
  	"subject_height" numeric DEFAULT 20,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_title" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"tone" "enum__pages_v_blocks_title_tone" DEFAULT '2',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_topics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"figure" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_topics" (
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
  
  CREATE TABLE "_pages_v_blocks_cases_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"url" varchar,
  	"picture_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cases" (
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
  
  CREATE TABLE "_pages_v_blocks_roles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"word" varchar,
  	"area" varchar,
  	"note" varchar,
  	"text" varchar,
  	"highlight" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_roles" (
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
  
  CREATE TABLE "_pages_v_blocks_lists_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lists" (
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
  
  CREATE TABLE "_pages_v_blocks_entries_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"note" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_entries" (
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
  
  CREATE TABLE "_pages_v_blocks_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"anchor" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"second_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_fact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"figure" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_answers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"large" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_answers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_next" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"note" varchar,
  	"url" varchar,
  	"picture_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_call" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"button_label" varchar,
  	"button_url" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_closing" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"picture_id" integer,
  	"turning_picture_id" integer,
  	"turning_x" numeric DEFAULT 50,
  	"turning_y" numeric DEFAULT 50,
  	"turning_axis" numeric DEFAULT 0,
  	"turning_squash" numeric DEFAULT 100,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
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
  
  ALTER TABLE "pages_blocks_text" ADD COLUMN "anchor" varchar;
  ALTER TABLE "pages_blocks_text" ADD COLUMN "contents" boolean;
  ALTER TABLE "pages_blocks_text" ADD COLUMN "picture_id" integer;
  ALTER TABLE "pages_blocks_form" ADD COLUMN "anchor" varchar;
  ALTER TABLE "pages_blocks_form" ADD COLUMN "text" varchar;
  ALTER TABLE "pages_blocks_form" ADD COLUMN "picture_id" integer;
  ALTER TABLE "_pages_v_blocks_text" ADD COLUMN "anchor" varchar;
  ALTER TABLE "_pages_v_blocks_text" ADD COLUMN "contents" boolean;
  ALTER TABLE "_pages_v_blocks_text" ADD COLUMN "picture_id" integer;
  ALTER TABLE "_pages_v_blocks_form" ADD COLUMN "anchor" varchar;
  ALTER TABLE "_pages_v_blocks_form" ADD COLUMN "text" varchar;
  ALTER TABLE "_pages_v_blocks_form" ADD COLUMN "picture_id" integer;
  ALTER TABLE "site" ADD COLUMN "mascot_figure_id" integer;
  ALTER TABLE "site" ADD COLUMN "mascot_crumb_id" integer;
  ALTER TABLE "site" ADD COLUMN "mascot_clouds_id" integer;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_title" ADD CONSTRAINT "pages_blocks_title_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_topics_items" ADD CONSTRAINT "pages_blocks_topics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_topics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_topics" ADD CONSTRAINT "pages_blocks_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cases_items" ADD CONSTRAINT "pages_blocks_cases_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_cases_items" ADD CONSTRAINT "pages_blocks_cases_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cases" ADD CONSTRAINT "pages_blocks_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_roles_items" ADD CONSTRAINT "pages_blocks_roles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_roles" ADD CONSTRAINT "pages_blocks_roles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lists_items" ADD CONSTRAINT "pages_blocks_lists_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lists" ADD CONSTRAINT "pages_blocks_lists_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_entries_items" ADD CONSTRAINT "pages_blocks_entries_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_entries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_entries" ADD CONSTRAINT "pages_blocks_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_story" ADD CONSTRAINT "pages_blocks_story_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_story" ADD CONSTRAINT "pages_blocks_story_second_id_media_id_fk" FOREIGN KEY ("second_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_story" ADD CONSTRAINT "pages_blocks_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_fact" ADD CONSTRAINT "pages_blocks_fact_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_fact" ADD CONSTRAINT "pages_blocks_fact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_answers_items" ADD CONSTRAINT "pages_blocks_answers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_answers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_answers" ADD CONSTRAINT "pages_blocks_answers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_next" ADD CONSTRAINT "pages_blocks_next_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_next" ADD CONSTRAINT "pages_blocks_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_call" ADD CONSTRAINT "pages_blocks_call_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_closing" ADD CONSTRAINT "pages_blocks_closing_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_closing" ADD CONSTRAINT "pages_blocks_closing_turning_picture_id_media_id_fk" FOREIGN KEY ("turning_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_closing" ADD CONSTRAINT "pages_blocks_closing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_texts" ADD CONSTRAINT "pages_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_title" ADD CONSTRAINT "_pages_v_blocks_title_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_topics_items" ADD CONSTRAINT "_pages_v_blocks_topics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_topics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_topics" ADD CONSTRAINT "_pages_v_blocks_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cases_items" ADD CONSTRAINT "_pages_v_blocks_cases_items_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cases_items" ADD CONSTRAINT "_pages_v_blocks_cases_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cases" ADD CONSTRAINT "_pages_v_blocks_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_roles_items" ADD CONSTRAINT "_pages_v_blocks_roles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_roles" ADD CONSTRAINT "_pages_v_blocks_roles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lists_items" ADD CONSTRAINT "_pages_v_blocks_lists_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lists" ADD CONSTRAINT "_pages_v_blocks_lists_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_entries_items" ADD CONSTRAINT "_pages_v_blocks_entries_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_entries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_entries" ADD CONSTRAINT "_pages_v_blocks_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_story" ADD CONSTRAINT "_pages_v_blocks_story_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_story" ADD CONSTRAINT "_pages_v_blocks_story_second_id_media_id_fk" FOREIGN KEY ("second_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_story" ADD CONSTRAINT "_pages_v_blocks_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_fact" ADD CONSTRAINT "_pages_v_blocks_fact_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_fact" ADD CONSTRAINT "_pages_v_blocks_fact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_answers_items" ADD CONSTRAINT "_pages_v_blocks_answers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_answers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_answers" ADD CONSTRAINT "_pages_v_blocks_answers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_next" ADD CONSTRAINT "_pages_v_blocks_next_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_next" ADD CONSTRAINT "_pages_v_blocks_next_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_call" ADD CONSTRAINT "_pages_v_blocks_call_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_closing" ADD CONSTRAINT "_pages_v_blocks_closing_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_closing" ADD CONSTRAINT "_pages_v_blocks_closing_turning_picture_id_media_id_fk" FOREIGN KEY ("turning_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_closing" ADD CONSTRAINT "_pages_v_blocks_closing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_texts" ADD CONSTRAINT "_pages_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_menu" ADD CONSTRAINT "site_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_menu_locales" ADD CONSTRAINT "site_menu_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_menu"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_foot" ADD CONSTRAINT "site_foot_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_foot_locales" ADD CONSTRAINT "site_foot_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_foot"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_locale_idx" ON "pages_blocks_hero" USING btree ("_locale");
  CREATE INDEX "pages_blocks_hero_picture_idx" ON "pages_blocks_hero" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_title_order_idx" ON "pages_blocks_title" USING btree ("_order");
  CREATE INDEX "pages_blocks_title_parent_id_idx" ON "pages_blocks_title" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_title_path_idx" ON "pages_blocks_title" USING btree ("_path");
  CREATE INDEX "pages_blocks_title_locale_idx" ON "pages_blocks_title" USING btree ("_locale");
  CREATE INDEX "pages_blocks_topics_items_order_idx" ON "pages_blocks_topics_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_topics_items_parent_id_idx" ON "pages_blocks_topics_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_topics_items_locale_idx" ON "pages_blocks_topics_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_topics_order_idx" ON "pages_blocks_topics" USING btree ("_order");
  CREATE INDEX "pages_blocks_topics_parent_id_idx" ON "pages_blocks_topics" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_topics_path_idx" ON "pages_blocks_topics" USING btree ("_path");
  CREATE INDEX "pages_blocks_topics_locale_idx" ON "pages_blocks_topics" USING btree ("_locale");
  CREATE INDEX "pages_blocks_cases_items_order_idx" ON "pages_blocks_cases_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_cases_items_parent_id_idx" ON "pages_blocks_cases_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cases_items_locale_idx" ON "pages_blocks_cases_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_cases_items_picture_idx" ON "pages_blocks_cases_items" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_cases_order_idx" ON "pages_blocks_cases" USING btree ("_order");
  CREATE INDEX "pages_blocks_cases_parent_id_idx" ON "pages_blocks_cases" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cases_path_idx" ON "pages_blocks_cases" USING btree ("_path");
  CREATE INDEX "pages_blocks_cases_locale_idx" ON "pages_blocks_cases" USING btree ("_locale");
  CREATE INDEX "pages_blocks_roles_items_order_idx" ON "pages_blocks_roles_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_roles_items_parent_id_idx" ON "pages_blocks_roles_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_roles_items_locale_idx" ON "pages_blocks_roles_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_roles_order_idx" ON "pages_blocks_roles" USING btree ("_order");
  CREATE INDEX "pages_blocks_roles_parent_id_idx" ON "pages_blocks_roles" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_roles_path_idx" ON "pages_blocks_roles" USING btree ("_path");
  CREATE INDEX "pages_blocks_roles_locale_idx" ON "pages_blocks_roles" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lists_items_order_idx" ON "pages_blocks_lists_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_lists_items_parent_id_idx" ON "pages_blocks_lists_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lists_items_locale_idx" ON "pages_blocks_lists_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lists_order_idx" ON "pages_blocks_lists" USING btree ("_order");
  CREATE INDEX "pages_blocks_lists_parent_id_idx" ON "pages_blocks_lists" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lists_path_idx" ON "pages_blocks_lists" USING btree ("_path");
  CREATE INDEX "pages_blocks_lists_locale_idx" ON "pages_blocks_lists" USING btree ("_locale");
  CREATE INDEX "pages_blocks_entries_items_order_idx" ON "pages_blocks_entries_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_entries_items_parent_id_idx" ON "pages_blocks_entries_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_entries_items_locale_idx" ON "pages_blocks_entries_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_entries_order_idx" ON "pages_blocks_entries" USING btree ("_order");
  CREATE INDEX "pages_blocks_entries_parent_id_idx" ON "pages_blocks_entries" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_entries_path_idx" ON "pages_blocks_entries" USING btree ("_path");
  CREATE INDEX "pages_blocks_entries_locale_idx" ON "pages_blocks_entries" USING btree ("_locale");
  CREATE INDEX "pages_blocks_story_order_idx" ON "pages_blocks_story" USING btree ("_order");
  CREATE INDEX "pages_blocks_story_parent_id_idx" ON "pages_blocks_story" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_story_path_idx" ON "pages_blocks_story" USING btree ("_path");
  CREATE INDEX "pages_blocks_story_locale_idx" ON "pages_blocks_story" USING btree ("_locale");
  CREATE INDEX "pages_blocks_story_picture_idx" ON "pages_blocks_story" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_story_second_idx" ON "pages_blocks_story" USING btree ("second_id");
  CREATE INDEX "pages_blocks_fact_order_idx" ON "pages_blocks_fact" USING btree ("_order");
  CREATE INDEX "pages_blocks_fact_parent_id_idx" ON "pages_blocks_fact" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_fact_path_idx" ON "pages_blocks_fact" USING btree ("_path");
  CREATE INDEX "pages_blocks_fact_locale_idx" ON "pages_blocks_fact" USING btree ("_locale");
  CREATE INDEX "pages_blocks_fact_picture_idx" ON "pages_blocks_fact" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_answers_items_order_idx" ON "pages_blocks_answers_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_answers_items_parent_id_idx" ON "pages_blocks_answers_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_answers_items_locale_idx" ON "pages_blocks_answers_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_answers_order_idx" ON "pages_blocks_answers" USING btree ("_order");
  CREATE INDEX "pages_blocks_answers_parent_id_idx" ON "pages_blocks_answers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_answers_path_idx" ON "pages_blocks_answers" USING btree ("_path");
  CREATE INDEX "pages_blocks_answers_locale_idx" ON "pages_blocks_answers" USING btree ("_locale");
  CREATE INDEX "pages_blocks_next_order_idx" ON "pages_blocks_next" USING btree ("_order");
  CREATE INDEX "pages_blocks_next_parent_id_idx" ON "pages_blocks_next" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_next_path_idx" ON "pages_blocks_next" USING btree ("_path");
  CREATE INDEX "pages_blocks_next_locale_idx" ON "pages_blocks_next" USING btree ("_locale");
  CREATE INDEX "pages_blocks_next_picture_idx" ON "pages_blocks_next" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_call_order_idx" ON "pages_blocks_call" USING btree ("_order");
  CREATE INDEX "pages_blocks_call_parent_id_idx" ON "pages_blocks_call" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_call_path_idx" ON "pages_blocks_call" USING btree ("_path");
  CREATE INDEX "pages_blocks_call_locale_idx" ON "pages_blocks_call" USING btree ("_locale");
  CREATE INDEX "pages_blocks_closing_order_idx" ON "pages_blocks_closing" USING btree ("_order");
  CREATE INDEX "pages_blocks_closing_parent_id_idx" ON "pages_blocks_closing" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_closing_path_idx" ON "pages_blocks_closing" USING btree ("_path");
  CREATE INDEX "pages_blocks_closing_locale_idx" ON "pages_blocks_closing" USING btree ("_locale");
  CREATE INDEX "pages_blocks_closing_picture_idx" ON "pages_blocks_closing" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_closing_turning_turning_picture_idx" ON "pages_blocks_closing" USING btree ("turning_picture_id");
  CREATE INDEX "pages_texts_order_parent" ON "pages_texts" USING btree ("order","parent_id");
  CREATE INDEX "pages_texts_locale_parent" ON "pages_texts" USING btree ("locale","parent_id");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_locale_idx" ON "_pages_v_blocks_hero" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_hero_picture_idx" ON "_pages_v_blocks_hero" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_title_order_idx" ON "_pages_v_blocks_title" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_title_parent_id_idx" ON "_pages_v_blocks_title" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_title_path_idx" ON "_pages_v_blocks_title" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_title_locale_idx" ON "_pages_v_blocks_title" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_topics_items_order_idx" ON "_pages_v_blocks_topics_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_topics_items_parent_id_idx" ON "_pages_v_blocks_topics_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_topics_items_locale_idx" ON "_pages_v_blocks_topics_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_topics_order_idx" ON "_pages_v_blocks_topics" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_topics_parent_id_idx" ON "_pages_v_blocks_topics" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_topics_path_idx" ON "_pages_v_blocks_topics" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_topics_locale_idx" ON "_pages_v_blocks_topics" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_cases_items_order_idx" ON "_pages_v_blocks_cases_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cases_items_parent_id_idx" ON "_pages_v_blocks_cases_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cases_items_locale_idx" ON "_pages_v_blocks_cases_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_cases_items_picture_idx" ON "_pages_v_blocks_cases_items" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_cases_order_idx" ON "_pages_v_blocks_cases" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cases_parent_id_idx" ON "_pages_v_blocks_cases" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cases_path_idx" ON "_pages_v_blocks_cases" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_cases_locale_idx" ON "_pages_v_blocks_cases" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_roles_items_order_idx" ON "_pages_v_blocks_roles_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_roles_items_parent_id_idx" ON "_pages_v_blocks_roles_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_roles_items_locale_idx" ON "_pages_v_blocks_roles_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_roles_order_idx" ON "_pages_v_blocks_roles" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_roles_parent_id_idx" ON "_pages_v_blocks_roles" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_roles_path_idx" ON "_pages_v_blocks_roles" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_roles_locale_idx" ON "_pages_v_blocks_roles" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lists_items_order_idx" ON "_pages_v_blocks_lists_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lists_items_parent_id_idx" ON "_pages_v_blocks_lists_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lists_items_locale_idx" ON "_pages_v_blocks_lists_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lists_order_idx" ON "_pages_v_blocks_lists" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lists_parent_id_idx" ON "_pages_v_blocks_lists" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lists_path_idx" ON "_pages_v_blocks_lists" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lists_locale_idx" ON "_pages_v_blocks_lists" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_entries_items_order_idx" ON "_pages_v_blocks_entries_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_entries_items_parent_id_idx" ON "_pages_v_blocks_entries_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_entries_items_locale_idx" ON "_pages_v_blocks_entries_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_entries_order_idx" ON "_pages_v_blocks_entries" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_entries_parent_id_idx" ON "_pages_v_blocks_entries" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_entries_path_idx" ON "_pages_v_blocks_entries" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_entries_locale_idx" ON "_pages_v_blocks_entries" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_story_order_idx" ON "_pages_v_blocks_story" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_story_parent_id_idx" ON "_pages_v_blocks_story" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_story_path_idx" ON "_pages_v_blocks_story" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_story_locale_idx" ON "_pages_v_blocks_story" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_story_picture_idx" ON "_pages_v_blocks_story" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_story_second_idx" ON "_pages_v_blocks_story" USING btree ("second_id");
  CREATE INDEX "_pages_v_blocks_fact_order_idx" ON "_pages_v_blocks_fact" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_fact_parent_id_idx" ON "_pages_v_blocks_fact" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_fact_path_idx" ON "_pages_v_blocks_fact" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_fact_locale_idx" ON "_pages_v_blocks_fact" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_fact_picture_idx" ON "_pages_v_blocks_fact" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_answers_items_order_idx" ON "_pages_v_blocks_answers_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_answers_items_parent_id_idx" ON "_pages_v_blocks_answers_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_answers_items_locale_idx" ON "_pages_v_blocks_answers_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_answers_order_idx" ON "_pages_v_blocks_answers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_answers_parent_id_idx" ON "_pages_v_blocks_answers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_answers_path_idx" ON "_pages_v_blocks_answers" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_answers_locale_idx" ON "_pages_v_blocks_answers" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_next_order_idx" ON "_pages_v_blocks_next" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_next_parent_id_idx" ON "_pages_v_blocks_next" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_next_path_idx" ON "_pages_v_blocks_next" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_next_locale_idx" ON "_pages_v_blocks_next" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_next_picture_idx" ON "_pages_v_blocks_next" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_call_order_idx" ON "_pages_v_blocks_call" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_call_parent_id_idx" ON "_pages_v_blocks_call" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_call_path_idx" ON "_pages_v_blocks_call" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_call_locale_idx" ON "_pages_v_blocks_call" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_closing_order_idx" ON "_pages_v_blocks_closing" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_closing_parent_id_idx" ON "_pages_v_blocks_closing" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_closing_path_idx" ON "_pages_v_blocks_closing" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_closing_locale_idx" ON "_pages_v_blocks_closing" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_closing_picture_idx" ON "_pages_v_blocks_closing" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_closing_turning_turning_picture_idx" ON "_pages_v_blocks_closing" USING btree ("turning_picture_id");
  CREATE INDEX "_pages_v_texts_order_parent" ON "_pages_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_pages_v_texts_locale_parent" ON "_pages_v_texts" USING btree ("locale","parent_id");
  CREATE INDEX "site_menu_order_idx" ON "site_menu" USING btree ("_order");
  CREATE INDEX "site_menu_parent_id_idx" ON "site_menu" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_menu_locales_parent_id_locale_unique" ON "site_menu_locales" USING btree ("_parent_id","_locale");
  CREATE INDEX "site_foot_order_idx" ON "site_foot" USING btree ("_order");
  CREATE INDEX "site_foot_parent_id_idx" ON "site_foot" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_foot_locales_parent_id_locale_unique" ON "site_foot_locales" USING btree ("_parent_id","_locale");
  ALTER TABLE "pages_blocks_text" ADD CONSTRAINT "pages_blocks_text_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_form" ADD CONSTRAINT "pages_blocks_form_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_text" ADD CONSTRAINT "_pages_v_blocks_text_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form" ADD CONSTRAINT "_pages_v_blocks_form_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site" ADD CONSTRAINT "site_mascot_figure_id_media_id_fk" FOREIGN KEY ("mascot_figure_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site" ADD CONSTRAINT "site_mascot_crumb_id_media_id_fk" FOREIGN KEY ("mascot_crumb_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site" ADD CONSTRAINT "site_mascot_clouds_id_media_id_fk" FOREIGN KEY ("mascot_clouds_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_text_picture_idx" ON "pages_blocks_text" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_form_picture_idx" ON "pages_blocks_form" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_text_picture_idx" ON "_pages_v_blocks_text" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_form_picture_idx" ON "_pages_v_blocks_form" USING btree ("picture_id");
  CREATE INDEX "site_mascot_mascot_figure_idx" ON "site" USING btree ("mascot_figure_id");
  CREATE INDEX "site_mascot_mascot_crumb_idx" ON "site" USING btree ("mascot_crumb_id");
  CREATE INDEX "site_mascot_mascot_clouds_idx" ON "site" USING btree ("mascot_clouds_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_title" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_topics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_topics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_cases_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_cases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_roles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_roles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_lists_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_lists" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_entries_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_story" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_fact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_answers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_answers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_call" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_closing" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_title" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_topics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_topics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_cases_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_cases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_roles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_roles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_lists_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_lists" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_entries_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_story" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_fact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_answers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_answers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_next" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_call" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_closing" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_menu" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_menu_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_foot" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_foot_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_title" CASCADE;
  DROP TABLE "pages_blocks_topics_items" CASCADE;
  DROP TABLE "pages_blocks_topics" CASCADE;
  DROP TABLE "pages_blocks_cases_items" CASCADE;
  DROP TABLE "pages_blocks_cases" CASCADE;
  DROP TABLE "pages_blocks_roles_items" CASCADE;
  DROP TABLE "pages_blocks_roles" CASCADE;
  DROP TABLE "pages_blocks_lists_items" CASCADE;
  DROP TABLE "pages_blocks_lists" CASCADE;
  DROP TABLE "pages_blocks_entries_items" CASCADE;
  DROP TABLE "pages_blocks_entries" CASCADE;
  DROP TABLE "pages_blocks_story" CASCADE;
  DROP TABLE "pages_blocks_fact" CASCADE;
  DROP TABLE "pages_blocks_answers_items" CASCADE;
  DROP TABLE "pages_blocks_answers" CASCADE;
  DROP TABLE "pages_blocks_next" CASCADE;
  DROP TABLE "pages_blocks_call" CASCADE;
  DROP TABLE "pages_blocks_closing" CASCADE;
  DROP TABLE "pages_texts" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_title" CASCADE;
  DROP TABLE "_pages_v_blocks_topics_items" CASCADE;
  DROP TABLE "_pages_v_blocks_topics" CASCADE;
  DROP TABLE "_pages_v_blocks_cases_items" CASCADE;
  DROP TABLE "_pages_v_blocks_cases" CASCADE;
  DROP TABLE "_pages_v_blocks_roles_items" CASCADE;
  DROP TABLE "_pages_v_blocks_roles" CASCADE;
  DROP TABLE "_pages_v_blocks_lists_items" CASCADE;
  DROP TABLE "_pages_v_blocks_lists" CASCADE;
  DROP TABLE "_pages_v_blocks_entries_items" CASCADE;
  DROP TABLE "_pages_v_blocks_entries" CASCADE;
  DROP TABLE "_pages_v_blocks_story" CASCADE;
  DROP TABLE "_pages_v_blocks_fact" CASCADE;
  DROP TABLE "_pages_v_blocks_answers_items" CASCADE;
  DROP TABLE "_pages_v_blocks_answers" CASCADE;
  DROP TABLE "_pages_v_blocks_next" CASCADE;
  DROP TABLE "_pages_v_blocks_call" CASCADE;
  DROP TABLE "_pages_v_blocks_closing" CASCADE;
  DROP TABLE "_pages_v_texts" CASCADE;
  DROP TABLE "site_menu" CASCADE;
  DROP TABLE "site_menu_locales" CASCADE;
  DROP TABLE "site_foot" CASCADE;
  DROP TABLE "site_foot_locales" CASCADE;
  ALTER TABLE "pages_blocks_text" DROP CONSTRAINT "pages_blocks_text_picture_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_form" DROP CONSTRAINT "pages_blocks_form_picture_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_text" DROP CONSTRAINT "_pages_v_blocks_text_picture_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_form" DROP CONSTRAINT "_pages_v_blocks_form_picture_id_media_id_fk";
  
  ALTER TABLE "site" DROP CONSTRAINT "site_mascot_figure_id_media_id_fk";
  
  ALTER TABLE "site" DROP CONSTRAINT "site_mascot_crumb_id_media_id_fk";
  
  ALTER TABLE "site" DROP CONSTRAINT "site_mascot_clouds_id_media_id_fk";
  
  DROP INDEX "pages_blocks_text_picture_idx";
  DROP INDEX "pages_blocks_form_picture_idx";
  DROP INDEX "_pages_v_blocks_text_picture_idx";
  DROP INDEX "_pages_v_blocks_form_picture_idx";
  DROP INDEX "site_mascot_mascot_figure_idx";
  DROP INDEX "site_mascot_mascot_crumb_idx";
  DROP INDEX "site_mascot_mascot_clouds_idx";
  ALTER TABLE "pages_blocks_text" DROP COLUMN "anchor";
  ALTER TABLE "pages_blocks_text" DROP COLUMN "contents";
  ALTER TABLE "pages_blocks_text" DROP COLUMN "picture_id";
  ALTER TABLE "pages_blocks_form" DROP COLUMN "anchor";
  ALTER TABLE "pages_blocks_form" DROP COLUMN "text";
  ALTER TABLE "pages_blocks_form" DROP COLUMN "picture_id";
  ALTER TABLE "_pages_v_blocks_text" DROP COLUMN "anchor";
  ALTER TABLE "_pages_v_blocks_text" DROP COLUMN "contents";
  ALTER TABLE "_pages_v_blocks_text" DROP COLUMN "picture_id";
  ALTER TABLE "_pages_v_blocks_form" DROP COLUMN "anchor";
  ALTER TABLE "_pages_v_blocks_form" DROP COLUMN "text";
  ALTER TABLE "_pages_v_blocks_form" DROP COLUMN "picture_id";
  ALTER TABLE "site" DROP COLUMN "mascot_figure_id";
  ALTER TABLE "site" DROP COLUMN "mascot_crumb_id";
  ALTER TABLE "site" DROP COLUMN "mascot_clouds_id";
  DROP TYPE "public"."enum_pages_blocks_title_tone";
  DROP TYPE "public"."enum__pages_v_blocks_title_tone";`)
}
