import Dexie, { Table } from "dexie";

export interface LocalTask {
  id: number;
  columnId: number;
  boardId: number;
  title: string;
  description: string;
  position: number;
  assigneeId: number | null;
  priority: string;
  dueDate: string | null;
  storyPoints: number | null;
  version: number;
  updatedAt: string;
}

export interface PendingChange {
  id?: number;
  entityType: string;
  entityId: number;
  action: "create" | "update" | "delete";
  field?: string;
  value?: any;
  baseVersion: number;
  timestamp: number;
}

class TaskForgeDB extends Dexie {
  teams!: Table;
  projects!: Table;
  boards!: Table;
  columns!: Table;
  tasks!: Table<LocalTask>;
  labels!: Table;
  subtasks!: Table;
  comments!: Table;
  sprints!: Table;
  sprintTasks!: Table;
  timeEntries!: Table;
  notifications!: Table;
  pendingChanges!: Table<PendingChange>;
  syncMeta!: Table;

  constructor() {
    super("taskforge");
    this.version(1).stores({
      teams: "id, slug",
      projects: "id, teamId, slug",
      boards: "id, projectId",
      columns: "id, boardId, position",
      tasks: "id, columnId, boardId, assigneeId, priority, dueDate",
      labels: "id, projectId",
      subtasks: "id, taskId",
      comments: "id, taskId",
      sprints: "id, projectId, status",
      sprintTasks: "[sprintId+taskId], sprintId, taskId",
      timeEntries: "id, taskId, userId",
      notifications: "id, userId, read",
      pendingChanges: "++id, entityType, entityId, timestamp",
      syncMeta: "key",
    });
  }
}

export const db = new TaskForgeDB();
