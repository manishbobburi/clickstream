/*
  Warnings:

  - You are about to drop the column `logo_key` on the `projects` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[logo_asset_id]` on the table `projects` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[avatar_asset_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "AssetOwnerType" AS ENUM ('PROJECT', 'USER');

-- CreateEnum
CREATE TYPE "AssetPurpose" AS ENUM ('PROJECT_LOGO', 'USER_AVATAR');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('PENDING', 'ATTACHED', 'DELETING');

-- AlterTable
ALTER TABLE "projects" DROP COLUMN "logo_key",
ADD COLUMN     "logo_asset_id" TEXT,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatar_asset_id" TEXT;

-- CreateTable
CREATE TABLE "assets" (
    "id" TEXT NOT NULL,
    "ownerType" "AssetOwnerType" NOT NULL,
    "ownerId" TEXT NOT NULL,
    "uploaded_by_id" TEXT NOT NULL,
    "purpose" "AssetPurpose" NOT NULL,
    "object_key" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "status" "AssetStatus" NOT NULL DEFAULT 'PENDING',
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "assets_object_key_key" ON "assets"("object_key");

-- CreateIndex
CREATE INDEX "assets_ownerType_ownerId_purpose_idx" ON "assets"("ownerType", "ownerId", "purpose");

-- CreateIndex
CREATE INDEX "assets_status_expires_at_idx" ON "assets"("status", "expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "projects_logo_asset_id_key" ON "projects"("logo_asset_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_avatar_asset_id_key" ON "users"("avatar_asset_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_avatar_asset_id_fkey" FOREIGN KEY ("avatar_asset_id") REFERENCES "assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_logo_asset_id_fkey" FOREIGN KEY ("logo_asset_id") REFERENCES "assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
