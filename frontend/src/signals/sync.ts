import { signal, computed } from "@preact/signals";
import { db } from "../services/db";

export interface Conflict {
  id: number;
  entity_type: string;
  entity_id: number;
  field: string;
  your_value: string;
  server_version: number;
}

export type SyncStatus = "synced" | "syncing" | "offline" | "conflict";

export const conflicts = signal<Conflict[]>([]);
export const syncStatus = signal<SyncStatus>("synced");
export const pendingCount = signal(0);

export const hasConflicts = computed(() => conflicts.value.length > 0);

export async function updatePendingCount() {
  pendingCount.value = await db.pendingChanges.count();
}
