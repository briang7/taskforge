import { signal } from "@preact/signals";
import { api } from "../services/api";

export interface Sprint {
  id: number;
  project: number;
  name: string;
  goal: string;
  start_date: string;
  end_date: string;
  status: string;
  task_count: number;
  total_points: number;
  completed_points: number;
}

export interface BurndownPoint {
  date: string;
  total_points: number;
  completed_points: number;
}

export const sprints = signal<Sprint[]>([]);
export const activeSprint = signal<Sprint | null>(null);
export const burndownData = signal<BurndownPoint[]>([]);

export async function loadSprints(projectId: number) {
  const resp = await api<{ results: Sprint[] }>(`/sprints/?project=${projectId}`);
  sprints.value = resp.results || [];
  activeSprint.value = sprints.value.find((s) => s.status === "active") || null;
}

export async function loadBurndown(sprintId: number) {
  burndownData.value = await api<BurndownPoint[]>(`/sprints/${sprintId}/burndown/`);
}
