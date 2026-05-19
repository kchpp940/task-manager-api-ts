/*
  Warnings:

  - Added the required column `operatorEmail` to the `AuditLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `operatorName` to the `AuditLog` table without a default value. This is not possible if the table is not empty.
  - Added the required column `operatorRole` to the `AuditLog` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_operatorId_fkey";

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "operatorEmail" TEXT NOT NULL,
ADD COLUMN     "operatorName" TEXT NOT NULL,
ADD COLUMN     "operatorRole" TEXT NOT NULL;
