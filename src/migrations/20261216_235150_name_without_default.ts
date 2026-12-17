import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_locales" ALTER COLUMN "name" DROP DEFAULT;`)
}

// The name stays out of code, so going back leaves the column without a default; what is written stays.
export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {}
