-- DropForeignKey
ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_taskId_fkey";

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "taskAssigneeId" INTEGER,
ADD COLUMN     "taskOwnerId" INTEGER;

-- CreateIndex
CREATE INDEX "AuditLog_taskOwnerId_idx" ON "AuditLog"("taskOwnerId");

-- CreateIndex
CREATE INDEX "AuditLog_taskAssigneeId_idx" ON "AuditLog"("taskAssigneeId");
