import { columns, TaskItem, ColumnData } from "../../signals/board";
import { Card } from "./Card";

type GroupBy = "assignee" | "priority";

export function Swimlanes({
  groupBy,
  onCardClick,
}: {
  groupBy: GroupBy;
  onCardClick: (task: TaskItem) => void;
}) {
  const allTasks = columns.value.flatMap((col) => col.tasks);
  const groups = groupTasks(allTasks, groupBy);
  const cols = columns.value;

  return (
    <div class="p-6 space-y-6 overflow-auto">
      {groups.map(({ key, label, tasks }) => (
        <div key={key}>
          <h3 class="text-sm font-semibold text-surface-200/60 mb-3 uppercase tracking-wider">
            {label}
          </h3>
          <div class="flex gap-4 overflow-x-auto">
            {cols.map((col) => {
              const colTasks = tasks.filter((t) => t.column === col.id);
              return (
                <div key={col.id} class="flex-shrink-0 w-64">
                  <div class="text-xs text-surface-200/40 mb-2">{col.name}</div>
                  <div class="space-y-2">
                    {colTasks.map((task) => (
                      <Card
                        key={task.id}
                        task={task}
                        onDragStart={() => {}}
                        onClick={() => onCardClick(task)}
                      />
                    ))}
                    {colTasks.length === 0 && (
                      <div class="text-xs text-surface-200/20 py-4 text-center">—</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

interface TaskWithColumn extends TaskItem {
  column: number;
}

function groupTasks(
  tasks: TaskItem[],
  groupBy: GroupBy,
): { key: string; label: string; tasks: TaskWithColumn[] }[] {
  const tasksWithCol: TaskWithColumn[] = [];
  for (const col of columns.value) {
    for (const t of col.tasks) {
      tasksWithCol.push({ ...t, column: col.id });
    }
  }

  const map = new Map<string, TaskWithColumn[]>();
  for (const task of tasksWithCol) {
    let key: string;
    if (groupBy === "assignee") {
      key = task.assignee?.display_name || "Unassigned";
    } else {
      key = task.priority;
    }
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(task);
  }

  return Array.from(map.entries()).map(([key, tasks]) => ({
    key,
    label: key,
    tasks,
  }));
}
