import { signal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import { api } from "../../services/api";

const wentWell = signal("");
const toImprove = signal("");
const actionItems = signal("");
const saving = signal(false);

export function Retrospective({ sprintId }: { sprintId: number }) {
  useEffect(() => {
    api<{ went_well: string; to_improve: string; action_items: string }>(
      `/sprints/${sprintId}/retrospective/`
    ).then((data) => {
      wentWell.value = data.went_well;
      toImprove.value = data.to_improve;
      actionItems.value = data.action_items;
    }).catch(() => {});
  }, [sprintId]);

  async function save() {
    saving.value = true;
    await api(`/sprints/${sprintId}/retrospective/`, {
      method: "PUT",
      body: JSON.stringify({
        went_well: wentWell.value,
        to_improve: toImprove.value,
        action_items: actionItems.value,
      }),
    });
    saving.value = false;
  }

  return (
    <div class="space-y-4">
      <h3 class="text-sm font-semibold text-surface-200/60">Retrospective</h3>
      <div>
        <label class="text-xs text-green-400 block mb-1">What went well</label>
        <textarea
          value={wentWell.value}
          onInput={(e) => (wentWell.value = (e.target as HTMLTextAreaElement).value)}
          class="w-full bg-surface-700 text-white text-sm rounded-lg px-3 py-2 border border-surface-700 focus:outline-none resize-none"
          rows={3}
        />
      </div>
      <div>
        <label class="text-xs text-amber-400 block mb-1">To improve</label>
        <textarea
          value={toImprove.value}
          onInput={(e) => (toImprove.value = (e.target as HTMLTextAreaElement).value)}
          class="w-full bg-surface-700 text-white text-sm rounded-lg px-3 py-2 border border-surface-700 focus:outline-none resize-none"
          rows={3}
        />
      </div>
      <div>
        <label class="text-xs text-blue-400 block mb-1">Action items</label>
        <textarea
          value={actionItems.value}
          onInput={(e) => (actionItems.value = (e.target as HTMLTextAreaElement).value)}
          class="w-full bg-surface-700 text-white text-sm rounded-lg px-3 py-2 border border-surface-700 focus:outline-none resize-none"
          rows={3}
        />
      </div>
      <button
        onClick={save}
        disabled={saving.value}
        class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-lg disabled:opacity-50"
      >
        {saving.value ? "Saving..." : "Save Retrospective"}
      </button>
    </div>
  );
}
