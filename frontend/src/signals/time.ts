import { signal, computed } from "@preact/signals";
import { api } from "../services/api";

export interface TimeEntry {
  id: number;
  task: number;
  user: number;
  started_at: string;
  ended_at: string | null;
  description: string;
  duration_seconds: number | null;
}

export const runningEntry = signal<TimeEntry | null>(null);
export const runningTaskName = signal("");
export const elapsed = signal(0);
export const timeEntries = signal<TimeEntry[]>([]);

let timerInterval: ReturnType<typeof setInterval> | null = null;

export const isTimerRunning = computed(() => runningEntry.value !== null);

export async function startTimer(taskId: number, taskName: string) {
  const entry = await api<TimeEntry>("/time-entries/", {
    method: "POST",
    body: JSON.stringify({
      task: taskId,
      started_at: new Date().toISOString(),
    }),
  });
  runningEntry.value = entry;
  runningTaskName.value = taskName;
  elapsed.value = 0;
  timerInterval = setInterval(() => {
    elapsed.value += 1;
  }, 1000);
}

export async function stopTimer() {
  if (!runningEntry.value) return;
  await api(`/time-entries/${runningEntry.value.id}/`, {
    method: "PATCH",
    body: JSON.stringify({ ended_at: new Date().toISOString() }),
  });
  runningEntry.value = null;
  runningTaskName.value = "";
  elapsed.value = 0;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

export function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export async function loadTimeEntries() {
  const resp = await api<{ results: TimeEntry[] }>("/time-entries/");
  timeEntries.value = resp.results || [];
}
