import { db, PendingChange } from "./db";
import { api } from "./api";

export async function pushChanges() {
  const pending = await db.pendingChanges.toArray();
  if (pending.length === 0) return;

  const result = await api<{ applied: number[]; conflicts: any[] }>("/sync/push/", {
    method: "POST",
    body: JSON.stringify({ changes: pending }),
  });

  // Remove applied changes
  const appliedIds = result.applied.filter((id): id is number => typeof id === "number");
  if (appliedIds.length > 0) {
    await db.pendingChanges.where("id").anyOf(appliedIds).delete();
  }

  return result;
}

export async function pullChanges() {
  const meta = await db.syncMeta.get("lastSync");
  const since = meta?.value || "1970-01-01T00:00:00Z";

  const changes = await api<any[]>(`/sync/pull/?since=${since}`);
  for (const change of changes) {
    await applyRemoteChange(change);
  }

  await db.syncMeta.put({ key: "lastSync", value: new Date().toISOString() });
}

async function applyRemoteChange(change: any) {
  try {
    const table = db.table(change.entity_type);
    if (change.action === "delete") {
      await table.delete(change.entity_id);
    } else {
      const existing = await table.get(change.entity_id);
      if (existing) {
        await table.update(change.entity_id, { [change.field_name]: change.new_value });
      }
    }
  } catch {
    // Table might not exist for this entity type
  }
}

export async function queueChange(change: Omit<PendingChange, "id">) {
  await db.pendingChanges.add(change);
  if (navigator.onLine) {
    await pushChanges();
  }
}
