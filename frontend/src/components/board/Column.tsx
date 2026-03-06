import { signal } from "@preact/signals";
import { ColumnData, TaskItem, createTask, moveTask, loadBoard, activeBoardId } from "../../signals/board";
import { calcPosition } from "../../utils/dnd";
import { Card } from "./Card";

const addingToColumn = signal<number | null>(null);
const newCardTitle = signal("");

export function Column({
  column,
  onCardClick,
  draggedTask,
  onDragStart,
}: {
  column: ColumnData;
  onCardClick: (task: TaskItem) => void;
  draggedTask: { taskId: number; sourceColumnId: number } | null;
  onDragStart: (taskId: number, columnId: number) => void;
}) {
  const isOverLimit = column.wip_limit !== null && column.tasks.length >= column.wip_limit;

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
  }

  async function handleDrop(e: DragEvent) {
    e.preventDefault();
    if (!draggedTask) return;
    const position = calcPosition(column.tasks, column.tasks.length);
    await moveTask(draggedTask.taskId, column.id, position);
    if (activeBoardId.value) await loadBoard(activeBoardId.value);
  }

  async function handleAddCard() {
    if (!newCardTitle.value.trim()) return;
    await createTask(column.id, newCardTitle.value.trim());
    newCardTitle.value = "";
    addingToColumn.value = null;
  }

  return (
    <div
      class="flex-shrink-0 w-72 flex flex-col bg-surface-900/50 rounded-xl"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Column header */}
      <div class="flex items-center justify-between px-3 py-2.5">
        <div class="flex items-center gap-2">
          <h3 class="text-sm font-semibold text-surface-200/80">{column.name}</h3>
          <span class="text-xs text-surface-200/40 bg-surface-800 px-1.5 py-0.5 rounded">
            {column.tasks.length}
          </span>
        </div>
        {column.wip_limit !== null && (
          <span class={`text-xs ${isOverLimit ? "text-red-400" : "text-surface-200/40"}`}>
            max {column.wip_limit}
          </span>
        )}
      </div>

      {/* Cards */}
      <div class="flex-1 overflow-y-auto px-2 pb-2 space-y-2 min-h-16">
        {column.tasks.map((task) => (
          <Card
            key={task.id}
            task={task}
            onDragStart={(e: DragEvent) => {
              if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(task.id));
              }
              onDragStart(task.id, column.id);
            }}
            onClick={() => onCardClick(task)}
          />
        ))}
      </div>

      {/* Add card */}
      <div class="px-2 pb-2">
        {addingToColumn.value === column.id ? (
          <div class="space-y-2">
            <textarea
              value={newCardTitle.value}
              onInput={(e) => (newCardTitle.value = (e.target as HTMLTextAreaElement).value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAddCard(); }
                if (e.key === "Escape") addingToColumn.value = null;
              }}
              class="w-full px-3 py-2 bg-surface-800 border border-surface-700 rounded-lg text-sm text-white placeholder-surface-200/40 resize-none focus:outline-none focus:border-primary-500"
              placeholder="Enter a title..."
              rows={2}
              autoFocus
            />
            <div class="flex gap-2">
              <button
                onClick={handleAddCard}
                class="px-3 py-1 bg-primary-600 text-white text-sm rounded hover:bg-primary-700"
              >
                Add
              </button>
              <button
                onClick={() => (addingToColumn.value = null)}
                class="px-3 py-1 text-surface-200/50 text-sm hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => (addingToColumn.value = column.id)}
            class="w-full text-left px-3 py-1.5 text-sm text-surface-200/40 hover:text-surface-200/70 hover:bg-surface-800 rounded-lg transition-colors"
          >
            + Add a card
          </button>
        )}
      </div>
    </div>
  );
}
