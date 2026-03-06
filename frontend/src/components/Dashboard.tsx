import { useEffect } from "preact/hooks";
import { signal } from "@preact/signals";
import { api } from "../services/api";
import { currentUser } from "../signals/auth";
import { runningEntry, runningTaskName, elapsed, formatElapsed } from "../signals/time";
import { unreadCount, loadUnreadCount } from "../signals/notifications";

interface ProjectSummary {
  id: number;
  name: string;
  slug: string;
  description: string;
  board_count?: number;
}

interface TaskSummary {
  id: number;
  title: string;
  priority: string;
  column_name?: string;
  due_date: string | null;
}

const recentProjects = signal<ProjectSummary[]>([]);
const myTasks = signal<TaskSummary[]>([]);
const loading = signal(true);

async function loadDashboard() {
  loading.value = true;
  const userId = currentUser.value?.id;

  // Load independently so one failure doesn't break all
  try {
    const resp = await api<{ results: ProjectSummary[] }>("/projects/");
    recentProjects.value = resp.results || [];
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
  useEffect(() => {
    loadDashboard();
  }, []);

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
        <StatCard
          label="My Tasks"
          value={myTasks.value.length.toString()}
          accent="bg-primary-500"
        />
        <StatCard
          label="Notifications"
          value={unreadCount.value.toString()}
          accent="bg-amber-500"
        />
        <StatCard
          label="Timer"
          value={runningEntry.value ? formatElapsed(elapsed.value) : "Idle"}
          accent={runningEntry.value ? "bg-green-500" : "bg-surface-600"}
          subtitle={runningTaskName.value || undefined}
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <section class="bg-surface-800 rounded-lg p-5">
          <h2 class="text-lg font-semibold mb-4">Projects</h2>
          {loading.value ? (
            <p class="text-surface-200/50 text-sm">Loading...</p>
          ) : recentProjects.value.length === 0 ? (
            <p class="text-surface-200/50 text-sm">No projects yet. Create one to get started.</p>
          ) : (
            <div class="space-y-3">
              {recentProjects.value.map((p) => (
                <a
                  key={p.id}
                  href={`/app/project/${p.id}`}
                  class="block p-3 rounded-md bg-surface-700 hover:bg-surface-600 transition-colors"
                >
                  <div class="font-medium">{p.name}</div>
                  {p.description && (
                    <div class="text-sm text-surface-200/50 mt-1 line-clamp-1">
                      {p.description}
                    </div>
                  )}
                </a>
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
                <div
                  key={t.id}
                  class="flex items-center gap-3 p-3 rounded-md bg-surface-700"
                >
                  <span
                    class={`w-2 h-2 rounded-full flex-shrink-0 ${priorityColors[t.priority] || "bg-surface-500"}`}
                  />
                  <div class="flex-1 min-w-0">
                    <div class="text-sm font-medium truncate">{t.title}</div>
                    {t.due_date && (
                      <div class="text-xs text-surface-200/50 mt-0.5">
                        Due {t.due_date}
                      </div>
                    )}
                  </div>
                  <span class="text-xs text-surface-200/40 capitalize">{t.priority}</span>
                </div>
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
