import { conflicts, hasConflicts } from "../../signals/sync";
import { api } from "../../services/api";
import { Modal } from "./Modal";

export function ConflictDialog() {
  if (!hasConflicts.value) return null;

  async function resolve(conflictId: number, resolution: "mine" | "theirs") {
    await api(`/sync/conflicts/${conflictId}/resolve/`, {
      method: "POST",
      body: JSON.stringify({ resolution }),
    });
    conflicts.value = conflicts.value.filter((c) => c.id !== conflictId);
  }

  return (
    <Modal open={hasConflicts.value} onClose={() => {}}>
      <div class="p-6">
        <h2 class="text-lg font-bold text-white mb-4">Sync Conflicts</h2>
        <p class="text-sm text-surface-200/50 mb-4">
          Some changes conflicted with updates from other users. Choose which version to keep.
        </p>
        <div class="space-y-4">
          {conflicts.value.map((conflict) => (
            <div key={conflict.id} class="bg-surface-700 rounded-lg p-4">
              <div class="text-sm text-surface-200/70 mb-2">
                <span class="font-medium text-white">{conflict.entity_type}</span>
                {" #"}{conflict.entity_id} — field: <span class="font-mono">{conflict.field}</span>
              </div>
              <div class="text-sm mb-3">
                <span class="text-amber-400">Your change:</span>{" "}
                <span class="text-white">{conflict.your_value}</span>
              </div>
              <div class="flex gap-2">
                <button
                  onClick={() => resolve(conflict.id, "mine")}
                  class="px-3 py-1 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded"
                >
                  Keep Mine
                </button>
                <button
                  onClick={() => resolve(conflict.id, "theirs")}
                  class="px-3 py-1 bg-surface-600 hover:bg-surface-700 text-white text-sm rounded"
                >
                  Keep Theirs
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
