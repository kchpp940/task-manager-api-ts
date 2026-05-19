-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "priority" TEXT NOT NULL DEFAULT 'medium';

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "priorityRank" INTEGER NOT NULL DEFAULT 2;

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "dueDate" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Add CHECK constraint for priority
ALTER TABLE "Task" ADD CONSTRAINT "Task_priority_check" CHECK (priority IN ('low', 'medium', 'high', 'urgent'));

-- CreateIndex
CREATE INDEX "Task_priority_idx" ON "Task"("priority");

-- CreateIndex
CREATE INDEX "Task_priorityRank_idx" ON "Task"("priorityRank");

-- CreateIndex
CREATE INDEX "Task_dueDate_idx" ON "Task"("dueDate");

-- CreateIndex
CREATE INDEX "Task_updatedAt_idx" ON "Task"("updatedAt");

-- Backfill priorityRank for existing tasks
UPDATE "Task" SET "priorityRank" = CASE
    WHEN priority = 'urgent' THEN 4
    WHEN priority = 'high' THEN 3
    WHEN priority = 'medium' THEN 2
    WHEN priority = 'low' THEN 1
    ELSE 2
END;

-- Create function for updating updatedAt
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create function for updating priorityRank
CREATE OR REPLACE FUNCTION update_priority_rank_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."priorityRank" = CASE
        WHEN NEW.priority = 'urgent' THEN 4
        WHEN NEW.priority = 'high' THEN 3
        WHEN NEW.priority = 'medium' THEN 2
        WHEN NEW.priority = 'low' THEN 1
        ELSE 2
    END;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updatedAt
DROP TRIGGER IF EXISTS update_task_updated_at ON "Task";
CREATE TRIGGER update_task_updated_at
BEFORE UPDATE ON "Task"
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for priorityRank
DROP TRIGGER IF EXISTS update_task_priority_rank ON "Task";
CREATE TRIGGER update_task_priority_rank
BEFORE INSERT OR UPDATE OF priority ON "Task"
FOR EACH ROW
EXECUTE FUNCTION update_priority_rank_column();
