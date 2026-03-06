import { signal } from "@preact/signals";
import { api } from "../services/api";

export interface TaskItem {
  id: number;
  title: string;
  description: string;
  position: number;
  assignee: { id: number; display_name: string; avatar: string } | null;
  priority: string;
  due_date: string | null;
  story_points: number | null;
  labels: { id: number; name: string; color: string }[];
  subtasks: { id: number; completed: boolean }[];
  comments_count: number;
}

export interface ColumnData {
  id: number;
  name: string;
  position: number;
  wip_limit: number | null;
  tasks: TaskItem[];
}

export const columns = signal<ColumnData[]>([]);
export const activeFilters = signal<Record<string, any>>({});
export const activeBoardId = signal<number | null>(null);

export async function loadBoard(boardId: number) {
  activeBoardId.value = boardId;
  const colsResp = await api<{ results: ColumnData[] } | ColumnData[]>(`/boards/${boardId}/columns/`);
  const cols: ColumnData[] = Array.isArray(colsResp) ? colsResp : colsResp.results || [];
  const tasksResp = await api<{ results: TaskItem[] }>(`/tasks/?board=${boardId}&page_size=500`);
  const tasks = tasksResp.results || [];

  for (const col of cols) {
    col.tasks = tasks
      .filter((t: any) => t.column === col.id)
      .sort((a: TaskItem, b: TaskItem) => a.position - b.position);
  }
  columns.value = cols;
}

export async function moveTask(taskId: number, toColumnId: number, position: number) {
  await api(`/tasks/${taskId}/move/`, {
    method: "POST",
    body: JSON.stringify({ column_id: toColumnId, position }),
  });
}

export async function createTask(columnId: number, title: string) {
  const task = await api<TaskItem>("/tasks/", {
    method: "POST",
    body: JSON.stringify({ column: columnId, title, priority: "medium" }),
  });
  columns.value = columns.value.map((col) =>
    col.id === columnId ? { ...col, tasks: [...col.tasks, task] } : col
  );
}
