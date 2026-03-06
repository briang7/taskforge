import { useEffect } from "preact/hooks";
import { signal } from "@preact/signals";
import { useLocation } from "preact-iso";
import { api } from "../services/api";
import { currentUser } from "../signals/auth";
import { runningEntry, runningTaskName, elapsed, formatElapsed } from "../signals/time";
import { unreadCount, loadUnreadCount } from "../signals/notifications";

interface BoardItem {
  id: number;
  name: string;
  position: number;
}

interface ProjectSummary {
  id: number;
  name: string;
  slug: string;
  description: string;
  boards: BoardItem[];
}

interface TaskSummary {
  id: number;
  title: string;
  priority: string;
  column: number;
  due_date: string | null;
}

// Map column IDs to { projectId, boardId } for linking
interface ColumnMapping {
  [columnId: number]: { projectId: number; boardId: number };
}

const recentProjects = signal<ProjectSummary[]>([]);
const myTasks = signal<TaskSummary[]>([]);
const columnMap = signal<ColumnMapping>({});
const loading = signal(true);

async function loadDashboard() {
  loading.value = true;
  const userId = currentUser.value?.id;

  try {
    const resp = await api<{ results: ProjectSummary[] }>("/projects/");
    recentProjects.value = resp.results || [];

    // Build column→board mapping by loading columns for each board
    const mapping: ColumnMapping = {};
    for (const proj of recentProjects.value) {
      for (const board of proj.boards || []) {
        try {
          const colsResp = await api<any>(`/boards/${board.id}/columns/`);
          const cols: { id: number }[] = Array.isArray(colsResp) ? colsResp : colsResp.results || [];
          for (const col of cols) {
            mapping[col.id] = { projectId: proj.id, boardId: board.id };
          }
        } catch { /* skip */ }
      }
    }
    columnMap.value = mapping;
  } catch (e) {
    console.error("Failed to load projects:", e);
  }

  try {
    if (userId) {
      const resp = await api<{ results: TaskSummary[] }>(`/tasks/?assignee=${userId}`);
      myTasks.value = (resp.results || []).slice(0, 10);
    }
  } catch (e) {
    console.error("Failed to load tasks:", e);
  }

  try {
    await loadUnreadCount();
  } catch (e) {
    console.error("Failed to load unread count:", e);
  }

  loading.value = false;
}

const priorityColors: Record<string, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

export function Dashboard() {
  const { route } = useLocation();

  useEffect(() => {
    loadDashboard();
  }, []);

  function taskUrl(t: TaskSummary): string {
    const m = columnMap.value[t.column];
    if (m) return `/app/project/${m.projectId}?board=${m.boardId}`;
    const first = recentProjects.value[0];
    if (first) return `/app/project/${first.id}`;
    return "/app";
  }

  return (
    <div class="p-6 md:p-8 text-white max-w-6xl">
      <div class="mb-8">
        <h1 class="text-2xl font-bold">
          Welcome back, {currentUser.value?.display_name || "there"}
        </h1>
        <p class="text-surface-200/60 mt-1">Here's what's happening in your workspace.</p>
      </div>

      {/* Stats row */}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="My Tasks" value={myTasks.value.length.toString()} accent="bg-primary-500" />
        <StatCard label="Notifications" value={unreadCount.value.toString()} accent="bg-amber-500" />
        <StatCard
          label="Timer"
          value={runningEntry.value ? formatElapsed(elapsed.value) : "Idle"}
          accent={runningEntry.value ? "bg-green-500" : "bg-surface-600"}
          subtitle={runningTaskName.value || undefined}
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Projects with Boards */}
        <section class="bg-surface-800 rounded-lg p-5">
          <h2 class="text-lg font-semibold mb-4">Projects</h2>
          {loading.value ? (
            <p class="text-surface-200/50 text-sm">Loading...</p>
          ) : recentProjects.value.length === 0 ? (
            <p class="text-surface-200/50 text-sm">No projects yet. Create one to get started.</p>
          ) : (
            <div class="space-y-4">
              {recentProjects.value.map((p) => (
                <div key={p.id} class="rounded-md bg-surface-700 overflow-hidden">
                  <button
                    onClick={() => route(`/app/project/${p.id}`)}
                    class="w-full text-left p-3 hover:bg-surface-600 transition-colors"
                  >
                    <div class="font-medium">{p.name}</div>
                    {p.description && (
                      <div class="text-sm text-surface-200/50 mt-1 line-clamp-1">{p.description}</div>
                    )}
                  </button>
                  {p.boards && p.boards.length > 0 && (
                    <div class="border-t border-surface-600 px-3 py-2">
                      <div class="text-xs text-surface-200/40 mb-1.5">Boards</div>
                      <div class="flex flex-wrap gap-2">
                        {p.boards.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => route(`/app/project/${p.id}?board=${b.id}`)}
                            class="text-xs px-2.5 py-1 rounded bg-surface-600 hover:bg-surface-500 text-surface-200 transition-colors"
                          >
                            {b.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Tasks */}
        <section class="bg-surface-800 rounded-lg p-5">
          <h2 class="text-lg font-semibold mb-4">Assigned to Me</h2>
          {loading.value ? (
            <p class="text-surface-200/50 text-sm">Loading...</p>
          ) : myTasks.value.length === 0 ? (
            <p class="text-surface-200/50 text-sm">No tasks assigned to you.</p>
          ) : (
            <div class="space-y-2">
              {myTasks.value.map((t) => (
                <button
                  key={t.id}
                  onClick={() => route(taskUrl(t))}
                  class="w-full text-left flex items-center gap-3 p-3 rounded-md bg-surface-700 hover:bg-surface-600 transition-colors cursor-pointer"
                >
                  <span
                    class={`w-2 h-2 rounded-full flex-shrink-0 ${priorityColors[t.priority] || "bg-surface-500"}`}
                  />
                  <div class="flex-1 min-w-0">
                    <div class="text-sm font-medium truncate">{t.title}</div>
                    {t.due_date && (
                      <div class="text-xs text-surface-200/50 mt-0.5">Due {t.due_date}</div>
                    )}
                  </div>
                  <span class="text-xs text-surface-200/40 capitalize">{t.priority}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  subtitle,
}: {
  label: string;
  value: string;
  accent: string;
  subtitle?: string;
}) {
  return (
    <div class="bg-surface-800 rounded-lg p-4 flex items-center gap-4">
      <div class={`w-10 h-10 rounded-lg ${accent} flex items-center justify-center flex-shrink-0`}>
        <span class="text-white font-bold text-sm">{value.length <= 3 ? value : "#"}</span>
      </div>
      <div>
        <div class="text-sm text-surface-200/60">{label}</div>
        <div class="font-semibold">{value}</div>
        {subtitle && <div class="text-xs text-surface-200/40 truncate max-w-40">{subtitle}</div>}
      </div>
    </div>
  );
}
