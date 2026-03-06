import { signal } from "@preact/signals";
import { api } from "../../services/api";

const taskId = signal("");
const date = signal("");
const startTime = signal("");
const endTime = signal("");
const description = signal("");
const saving = signal(false);

export function TimeEntryForm({ onSaved }: { onSaved: () => void }) {
  async function handleSubmit(e: Event) {
    e.preventDefault();
    saving.value = true;
    const startedAt = `${date.value}T${startTime.value}:00Z`;
    const endedAt = `${date.value}T${endTime.value}:00Z`;
    await api("/time-entries/", {
      method: "POST",
      body: JSON.stringify({
        task: parseInt(taskId.value),
        started_at: startedAt,
        ended_at: endedAt,
        description: description.value,
      }),
    });
    taskId.value = "";
    date.value = "";
    startTime.value = "";
    endTime.value = "";
    description.value = "";
    saving.value = false;
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit} class="bg-surface-800 rounded-xl p-4 border border-surface-700 space-y-3">
      <h3 class="text-sm font-semibold text-surface-200/60">Manual Entry</h3>
      <div class="grid grid-cols-2 gap-3">
        <input
          type="number"
          placeholder="Task ID"
          value={taskId.value}
          onInput={(e) => (taskId.value = (e.target as HTMLInputElement).value)}
          class="bg-surface-700 text-white text-sm rounded px-2 py-1.5 border border-surface-700 focus:outline-none"
          required
        />
        <input
          type="date"
          value={date.value}
          onInput={(e) => (date.value = (e.target as HTMLInputElement).value)}
          class="bg-surface-700 text-white text-sm rounded px-2 py-1.5 border border-surface-700 focus:outline-none"
          required
        />
        <input
          type="time"
          value={startTime.value}
          onInput={(e) => (startTime.value = (e.target as HTMLInputElement).value)}
          class="bg-surface-700 text-white text-sm rounded px-2 py-1.5 border border-surface-700 focus:outline-none"
          required
        />
        <input
          type="time"
          value={endTime.value}
          onInput={(e) => (endTime.value = (e.target as HTMLInputElement).value)}
          class="bg-surface-700 text-white text-sm rounded px-2 py-1.5 border border-surface-700 focus:outline-none"
          required
        />
      </div>
      <input
        type="text"
        placeholder="Description (optional)"
        value={description.value}
        onInput={(e) => (description.value = (e.target as HTMLInputElement).value)}
        class="w-full bg-surface-700 text-white text-sm rounded px-2 py-1.5 border border-surface-700 focus:outline-none"
      />
      <button
        type="submit"
        disabled={saving.value}
        class="px-4 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded disabled:opacity-50"
      >
        {saving.value ? "Saving..." : "Add Entry"}
      </button>
    </form>
  );
}
