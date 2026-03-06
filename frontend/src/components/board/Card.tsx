import { TaskItem } from "../../signals/board";

const priorityColors: Record<string, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-yellow-500",
  low: "bg-blue-400",
};

export function Card({
  task,
  onDragStart,
  onClick,
}: {
  task: TaskItem;
  onDragStart: (e: DragEvent) => void;
  onClick: () => void;
}) {
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      class="bg-surface-800 rounded-lg p-3 cursor-pointer hover:bg-surface-700/80 border border-surface-700 transition-colors group"
    >
      {/* Labels */}
      {task.labels.length > 0 && (
        <div class="flex gap-1 mb-2 flex-wrap">
          {task.labels.map((label) => (
            <span
              key={label.id}
              class="h-1.5 w-8 rounded-full"
              style={{ backgroundColor: label.color }}
            />
          ))}
        </div>
      )}

      {/* Title */}
      <p class="text-sm text-white font-medium leading-snug">{task.title}</p>

      {/* Meta row */}
      <div class="flex items-center gap-2 mt-2 text-xs text-surface-200/50">
        {/* Priority badge */}
        <span class={`w-2 h-2 rounded-full ${priorityColors[task.priority] || "bg-gray-500"}`} />

        {/* Story points */}
        {task.story_points && (
          <span class="bg-surface-700 px-1.5 py-0.5 rounded text-surface-200/70">
            {task.story_points}
          </span>
        )}

        {/* Subtask progress */}
        {totalSubtasks > 0 && (
          <span class="text-surface-200/60">
            {completedSubtasks}/{totalSubtasks}
          </span>
        )}

        {/* Comments count */}
        {task.comments_count > 0 && (
          <span class="text-surface-200/60">{task.comments_count} comments</span>
        )}

        {/* Due date */}
        {task.due_date && (
          <span class="ml-auto text-surface-200/60">{task.due_date}</span>
        )}

        {/* Assignee avatar */}
        {task.assignee && (
          <div class="ml-auto w-6 h-6 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            {task.assignee.display_name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
}
