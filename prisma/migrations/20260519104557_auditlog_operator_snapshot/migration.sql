-- DropForeignKey
ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_operatorId_fkey";

-- AlterTable: add nullable columns first
ALTER TABLE "AuditLog" ADD COLUMN "operatorEmail" TEXT;
ALTER TABLE "AuditLog" ADD COLUMN "operatorName" TEXT;
ALTER TABLE "AuditLog" ADD COLUMN "operatorRole" TEXT;

-- Backfill data from existing User records
UPDATE "AuditLog" al
SET
  "operatorName" = COALESCE(u.name, 'Unknown User'),
  "operatorEmail" = COALESCE(u.email, 'unknown@example.com'),
  "operatorRole" = COALESCE(u.role, 'user')
FROM "User" u
WHERE al."operatorId" = u.id;

-- Handle records where operatorId doesn't match any User (deleted users)
UPDATE "AuditLog"
SET
  "operatorName" = 'Unknown User',
  "operatorEmail" = 'unknown@example.com',
  "operatorRole" = 'user'
WHERE "operatorName" IS NULL;

-- AlterTable: make columns NOT NULL after backfill
ALTER TABLE "AuditLog" ALTER COLUMN "operatorEmail" SET NOT NULL;
ALTER TABLE "AuditLog" ALTER COLUMN "operatorName" SET NOT NULL;
ALTER TABLE "AuditLog" ALTER COLUMN "operatorRole" SET NOT NULL;
