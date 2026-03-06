import { signal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import { TaskItem } from "../../signals/board";
import { api } from "../../services/api";
import { Modal } from "../shared/Modal";

interface Comment {
  id: number;
  author: { display_name: string };
  body: string;
  created_at: string;
}

interface Subtask {
  id: number;
  title: string;
  completed: boolean;
  position: number;
}

const title = signal("");
const description = signal("");
const priority = signal("medium");
const dueDate = signal("");
const storyPoints = signal("");
const subtasks = signal<Subtask[]>([]);
const comments = signal<Comment[]>([]);
const newComment = signal("");
const newSubtask = signal("");
const saving = signal(false);

export function CardDetail({
  task,
  open,
  onClose,
}: {
  task: TaskItem | null;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!task) return;
    title.value = task.title;
    description.value = task.description;
    priority.value = task.priority;
    dueDate.value = task.due_date || "";
    storyPoints.value = task.story_points?.toString() || "";

    api<any>(`/tasks/${task.id}/subtasks/`).then((data) => {
      subtasks.value = Array.isArray(data) ? data : data.results || [];
    }).catch(() => {});

    api<any>(`/tasks/${task.id}/comments/`).then((data) => {
      comments.value = Array.isArray(data) ? data : data.results || [];
    }).catch(() => {});
  }, [task]);

  if (!task) return null;

  async function save() {
    saving.value = true;
    await api(`/tasks/${task!.id}/`, {
      method: "PATCH",
      body: JSON.stringify({
        title: title.value,
        description: description.value,
        priority: priority.value,
        due_date: dueDate.value || null,
        story_points: storyPoints.value ? parseInt(storyPoints.value) : null,
      }),
    });
    saving.value = false;
  }

  async function addComment() {
    if (!newComment.value.trim()) return;
    const comment = await api<Comment>(`/tasks/${task!.id}/comments/`, {
      method: "POST",
      body: JSON.stringify({ body: newComment.value }),
    });
    comments.value = [...comments.value, comment];
    newComment.value = "";
  }

  async function addSubtask() {
    if (!newSubtask.value.trim()) return;
    const st = await api<Subtask>(`/tasks/${task!.id}/subtasks/`, {
      method: "POST",
      body: JSON.stringify({ title: newSubtask.value }),
    });
    subtasks.value = [...subtasks.value, st];
    newSubtask.value = "";
  }

  async function toggleSubtask(st: Subtask) {
    await api(`/tasks/${task!.id}/subtasks/${st.id}/`, {
      method: "PATCH",
      body: JSON.stringify({ completed: !st.completed }),
    });
    subtasks.value = subtasks.value.map((s) =>
      s.id === st.id ? { ...s, completed: !s.completed } : s
    );
  }

  return (
    <Modal open={open} onClose={onClose}>
      <div class="p-6 space-y-5">
        {/* Title */}
        <input
          value={title.value}
          onInput={(e) => (title.value = (e.target as HTMLInputElement).value)}
          onBlur={save}
          class="w-full text-xl font-bold text-white bg-transparent border-none focus:outline-none"
        />

        {/* Meta row */}
        <div class="flex gap-4 flex-wrap">
          <div>
            <label class="text-xs text-surface-200/40 block mb-1">Priority</label>
            <select
              value={priority.value}
              onChange={(e) => { priority.value = (e.target as HTMLSelectElement).value; save(); }}
              class="bg-surface-700 text-white text-sm rounded px-2 py-1 border border-surface-700 focus:outline-none"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label class="text-xs text-surface-200/40 block mb-1">Due Date</label>
            <input
              type="date"
              value={dueDate.value}
              onInput={(e) => { dueDate.value = (e.target as HTMLInputElement).value; save(); }}
              class="bg-surface-700 text-white text-sm rounded px-2 py-1 border border-surface-700 focus:outline-none"
            />
          </div>
          <div>
            <label class="text-xs text-surface-200/40 block mb-1">Story Points</label>
            <input
              type="number"
              value={storyPoints.value}
              onInput={(e) => (storyPoints.value = (e.target as HTMLInputElement).value)}
              onBlur={save}
              class="bg-surface-700 text-white text-sm rounded px-2 py-1 border border-surface-700 focus:outline-none w-20"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label class="text-xs text-surface-200/40 block mb-1">Description</label>
          <textarea
            value={description.value}
            onInput={(e) => (description.value = (e.target as HTMLTextAreaElement).value)}
            onBlur={save}
            class="w-full bg-surface-700 text-white text-sm rounded-lg px-3 py-2 border border-surface-700 focus:outline-none resize-none min-h-20"
            rows={3}
          />
        </div>

        {/* Subtasks */}
        <div>
          <label class="text-xs text-surface-200/40 block mb-2">
            Subtasks ({subtasks.value.filter((s) => s.completed).length}/{subtasks.value.length})
          </label>
          {subtasks.value.length > 0 && (
            <div class="w-full bg-surface-700 rounded-full h-1.5 mb-3">
              <div
                class="bg-primary-500 h-1.5 rounded-full transition-all"
                style={{
                  width: `${subtasks.value.length > 0 ? (subtasks.value.filter((s) => s.completed).length / subtasks.value.length) * 100 : 0}%`,
                }}
              />
            </div>
          )}
          <div class="space-y-1">
            {subtasks.value.map((st) => (
              <label key={st.id} class="flex items-center gap-2 text-sm text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={st.completed}
                  onChange={() => toggleSubtask(st)}
                  class="rounded"
                />
                <span class={st.completed ? "line-through text-surface-200/40" : ""}>
                  {st.title}
                </span>
              </label>
            ))}
          </div>
          <div class="flex gap-2 mt-2">
            <input
              value={newSubtask.value}
              onInput={(e) => (newSubtask.value = (e.target as HTMLInputElement).value)}
              onKeyDown={(e) => { if (e.key === "Enter") addSubtask(); }}
              placeholder="Add subtask..."
              class="flex-1 bg-surface-700 text-white text-sm rounded px-2 py-1 border border-surface-700 focus:outline-none"
            />
            <button onClick={addSubtask} class="text-sm text-primary-500 hover:text-primary-400">
              Add
            </button>
          </div>
        </div>

        {/* Comments */}
        <div>
          <label class="text-xs text-surface-200/40 block mb-2">Comments</label>
          <div class="space-y-3 mb-3">
            {comments.value.map((c) => (
              <div key={c.id} class="text-sm">
                <span class="font-medium text-white">{c.author.display_name}</span>
                <span class="text-surface-200/30 ml-2 text-xs">
                  {new Date(c.created_at).toLocaleDateString()}
                </span>
                <p class="text-surface-200/70 mt-0.5">{c.body}</p>
              </div>
            ))}
          </div>
          <div class="flex gap-2">
            <input
              value={newComment.value}
              onInput={(e) => (newComment.value = (e.target as HTMLInputElement).value)}
              onKeyDown={(e) => { if (e.key === "Enter") addComment(); }}
              placeholder="Write a comment..."
              class="flex-1 bg-surface-700 text-white text-sm rounded px-2 py-1 border border-surface-700 focus:outline-none"
            />
            <button onClick={addComment} class="text-sm text-primary-500 hover:text-primary-400">
              Send
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
