import { useEffect } from "preact/hooks";
import { sprints, activeSprint, loadSprints } from "../../signals/sprint";

export function SprintBoard({ projectId }: { projectId: number }) {
  useEffect(() => {
    loadSprints(projectId);
  }, [projectId]);

  const active = activeSprint.value;
  const allSprints = sprints.value;

  return (
    <div class="p-6 text-white">
      <h2 class="text-xl font-bold mb-4">Sprint Planning</h2>

      {/* Active sprint */}
      {active ? (
        <div class="bg-surface-800 rounded-xl p-5 border border-surface-700 mb-6">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="text-lg font-semibold">{active.name}</h3>
              <p class="text-sm text-surface-200/50">
                {active.start_date} — {active.end_date}
              </p>
            </div>
            <span class="px-3 py-1 bg-green-600/20 text-green-400 text-xs font-medium rounded-full">
              Active
            </span>
          </div>
          {active.goal && (
            <p class="text-sm text-surface-200/60 mb-3">{active.goal}</p>
          )}
          {/* Progress bar */}
          <div class="mb-2 flex justify-between text-xs text-surface-200/50">
            <span>{active.completed_points} / {active.total_points} points</span>
            <span>{active.task_count} tasks</span>
          </div>
          <div class="w-full bg-surface-700 rounded-full h-2">
            <div
              class="bg-primary-500 h-2 rounded-full transition-all"
              style={{
                width: `${active.total_points > 0 ? (active.completed_points / active.total_points) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      ) : (
        <p class="text-surface-200/40 mb-6">No active sprint. Create one to get started.</p>
      )}

      {/* Sprint list */}
      <h3 class="text-sm font-semibold text-surface-200/40 uppercase tracking-wider mb-3">
        All Sprints
      </h3>
      <div class="space-y-2">
        {allSprints.map((sprint) => (
          <div
            key={sprint.id}
            class="bg-surface-800 rounded-lg p-3 border border-surface-700 flex items-center justify-between"
          >
            <div>
              <span class="text-sm font-medium">{sprint.name}</span>
              <span class="text-xs text-surface-200/40 ml-2">
                {sprint.start_date} — {sprint.end_date}
              </span>
            </div>
            <span class={`text-xs px-2 py-0.5 rounded-full ${
              sprint.status === "active" ? "bg-green-600/20 text-green-400" :
              sprint.status === "completed" ? "bg-blue-600/20 text-blue-400" :
              "bg-surface-700 text-surface-200/50"
            }`}>
              {sprint.status}
            </span>
          </div>
        ))}
        {allSprints.length === 0 && (
          <p class="text-sm text-surface-200/30">No sprints yet.</p>
        )}
      </div>
    </div>
  );
}
