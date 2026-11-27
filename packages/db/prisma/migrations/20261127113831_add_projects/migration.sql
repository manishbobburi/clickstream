
-- 1. Drop old foreign keys before changing the relationships

ALTER TABLE "events"
DROP CONSTRAINT "events_org_id_fkey";

ALTER TABLE "refresh_tokens"
DROP CONSTRAINT "refresh_tokens_org_id_fkey";

ALTER TABLE "write_keys"
DROP CONSTRAINT "write_keys_org_id_fkey";


-- 2. Rename organizations table to users

ALTER TABLE "organizations"
RENAME TO "users";


-- 3. Remove old event/write key indexes

DROP INDEX "events_org_id_event_id_key";

DROP INDEX "events_org_id_timestamp_idx";

DROP INDEX "write_keys_org_id_idx";


-- 4. Create projects table

CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);


-- 5. Create one project for every existing user
-- Preserve the old organization name as the project name

INSERT INTO "projects" ("id", "name", "user_id")
SELECT
    gen_random_uuid()::text,
    "name",
    "id"
FROM "users";


-- 6. Add project_id as nullable initially

ALTER TABLE "events"
ADD COLUMN "project_id" TEXT;

ALTER TABLE "write_keys"
ADD COLUMN "project_id" TEXT;


-- 7. Backfill events with their corresponding project

UPDATE "events" e
SET "project_id" = p."id"
FROM "projects" p
WHERE e."org_id" = p."user_id";


-- 8. Backfill write keys with their corresponding project

UPDATE "write_keys" w
SET "project_id" = p."id"
FROM "projects" p
WHERE w."org_id" = p."user_id";


-- 9. Make project_id required now that data is backfilled

ALTER TABLE "events"
ALTER COLUMN "project_id" SET NOT NULL;

ALTER TABLE "write_keys"
ALTER COLUMN "project_id" SET NOT NULL;


-- 10. Rename refresh_tokens.org_id instead of dropping it

ALTER TABLE "refresh_tokens"
RENAME COLUMN "org_id" TO "user_id";


-- 11. Remove old org_id columns only after backfilling

ALTER TABLE "events"
DROP COLUMN "org_id";

ALTER TABLE "write_keys"
DROP COLUMN "org_id";


-- 12. Create new indexes

CREATE INDEX "projects_user_id_idx"
ON "projects"("user_id");

CREATE INDEX "events_project_id_timestamp_idx"
ON "events"("project_id", "timestamp");

CREATE UNIQUE INDEX "events_project_id_event_id_key"
ON "events"("project_id", "event_id");

CREATE INDEX "write_keys_project_id_idx"
ON "write_keys"("project_id");


-- 13. Add foreign keys

ALTER TABLE "projects"
ADD CONSTRAINT "projects_user_id_fkey"
FOREIGN KEY ("user_id")
REFERENCES "users"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;

ALTER TABLE "events"
ADD CONSTRAINT "events_project_id_fkey"
FOREIGN KEY ("project_id")
REFERENCES "projects"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;

ALTER TABLE "write_keys"
ADD CONSTRAINT "write_keys_project_id_fkey"
FOREIGN KEY ("project_id")
REFERENCES "projects"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;

ALTER TABLE "refresh_tokens"
ADD CONSTRAINT "refresh_tokens_user_id_fkey"
FOREIGN KEY ("user_id")
REFERENCES "users"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;
