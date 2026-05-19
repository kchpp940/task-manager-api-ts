export interface ReminderContext {
  taskId: number;
  status: string;
  reminderTime: Date | null;
  dueDate: Date | null;
  ownerId: number;
  assigneeId: number | null;
}

export interface ValidReminder {
  taskId: number;
  userId: number;
  remindAt: Date;
}

export interface TaskAccessInfo {
  ownerId: number;
  assigneeId: number | null;
}

export const ReminderPolicy = {
  getEffectiveRemindAt(task: { reminderTime: Date | null; dueDate: Date | null }): Date | null {
    return task.reminderTime || task.dueDate;
  },

  shouldHaveReminders(task: {
    status: string;
    reminderTime: Date | null;
    dueDate: Date | null;
  }): boolean {
    if (task.status === 'completed') {
      return false;
    }
    return this.getEffectiveRemindAt(task) !== null;
  },

  getRecipientUserIds(task: { ownerId: number; assigneeId: number | null }): number[] {
    const userIds = new Set<number>();
    userIds.add(task.ownerId);
    if (task.assigneeId !== null) {
      userIds.add(task.assigneeId);
    }
    return Array.from(userIds);
  },

  generateValidReminders(task: ReminderContext): ValidReminder[] {
    if (!this.shouldHaveReminders(task)) {
      return [];
    }

    const remindAt = this.getEffectiveRemindAt(task);
    if (!remindAt) {
      return [];
    }

    const userIds = this.getRecipientUserIds(task);
    return userIds.map((userId) => ({
      taskId: task.taskId,
      userId,
      remindAt,
    }));
  },

  isReminderValid(reminder: {
    taskStatus: string;
    remindAt: Date;
    userId: number;
    taskOwnerId: number;
    taskAssigneeId: number | null;
  }): boolean {
    if (reminder.taskStatus === 'completed') {
      return false;
    }

    const userIds = this.getRecipientUserIds({
      ownerId: reminder.taskOwnerId,
      assigneeId: reminder.taskAssigneeId,
    });

    if (!userIds.includes(reminder.userId)) {
      return false;
    }

    return true;
  },

  canAccessTaskReminders(task: TaskAccessInfo, currentUserId: number, userRole: string): boolean {
    const isOwner = task.ownerId === currentUserId;
    const isAssignee = task.assigneeId === currentUserId;
    const isAdmin = userRole === 'admin';
    return isOwner || isAssignee || isAdmin;
  },

  canSyncTaskReminders(task: TaskAccessInfo, currentUserId: number, userRole: string): boolean {
    return this.canAccessTaskReminders(task, currentUserId, userRole);
  },

  canMarkReminderSent(reminderUserId: number, currentUserId: number, userRole: string): boolean {
    const isOwnReminder = reminderUserId === currentUserId;
    const isAdmin = userRole === 'admin';
    return isOwnReminder || isAdmin;
  },

  getEffectiveQueryUserId(
    targetUserId: number | undefined,
    currentUserId: number,
    userRole: string,
  ): number {
    if (userRole === 'admin' && targetUserId !== undefined) {
      return targetUserId;
    }
    return currentUserId;
  },
};
