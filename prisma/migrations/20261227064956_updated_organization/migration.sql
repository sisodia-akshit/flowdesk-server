/*
  Warnings:

  - You are about to drop the column `domain_code` on the `organizations` table. All the data in the column will be lost.
  - You are about to drop the column `synced_at` on the `organizations` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[code]` on the table `organizations` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `code` to the `organizations` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "organizations_domain_code_key";

-- AlterTable
ALTER TABLE "organizations" DROP COLUMN "domain_code",
DROP COLUMN "synced_at",
ADD COLUMN     "code" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "organizations_code_key" ON "organizations"("code");
