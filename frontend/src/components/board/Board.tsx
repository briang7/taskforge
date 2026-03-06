import { useEffect } from "preact/hooks";
import { signal } from "@preact/signals";
import { columns, loadBoard, TaskItem } from "../../signals/board";
import { Column } from "./Column";

const draggedTask = signal<{ taskId: number; sourceColumnId: number } | null>(null);
const selectedTask = signal<TaskItem | null>(null);

export function Board({ boardId, onCardClick }: { boardId: number; onCardClick: (task: TaskItem) => void }) {
  useEffect(() => {
    loadBoard(boardId);
  }, [boardId]);

  return (
    <div class="flex gap-4 p-6 overflow-x-auto h-full items-start">
      {columns.value.map((col) => (
        <Column
          key={col.id}
          column={col}
          onCardClick={onCardClick}
          draggedTask={draggedTask.value}
          onDragStart={(taskId, columnId) => {
            draggedTask.value = { taskId, sourceColumnId: columnId };
          }}
        />
      ))}
    </div>
  );
}
