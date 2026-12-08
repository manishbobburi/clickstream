/*
  Warnings:

  - Added the required column `updated_at` to the `projects` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "description" TEXT,
ADD COLUMN     "logo_key" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "website_url" TEXT;

-- AlterTable
ALTER TABLE "users" RENAME CONSTRAINT "organizations_pkey" TO "users_pkey";

-- RenameIndex
ALTER INDEX "organizations_email_key" RENAME TO "users_email_key";
