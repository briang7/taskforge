import { signal } from "@preact/signals";
import { useLocation } from "preact-iso";
import { useEffect } from "preact/hooks";
import { api } from "../../services/api";

interface ProjectItem {
  id: number;
  name: string;
  slug: string;
}

const projects = signal<ProjectItem[]>([]);
export const sidebarCollapsed = signal(false);

export function Sidebar() {
  const { url, route } = useLocation();

  useEffect(() => {
    api<{ results: ProjectItem[] }>("/projects/").then((data) => {
      projects.value = data.results || [];
    }).catch(() => {});
  }, []);

  return (
    <aside
      class={`h-full bg-surface-800 border-r border-surface-700 flex flex-col transition-all ${
        sidebarCollapsed.value ? "w-16" : "w-60"
      }`}
    >
      {/* Header */}
      <div class="flex items-center justify-between px-4 h-14 border-b border-surface-700">
        {!sidebarCollapsed.value && (
          <span class="text-white font-bold text-lg">TaskForge</span>
        )}
        <button
          onClick={() => (sidebarCollapsed.value = !sidebarCollapsed.value)}
          class="text-surface-200/60 hover:text-white p-1"
        >
          {sidebarCollapsed.value ? "\u25B6" : "\u25C0"}
        </button>
      </div>

      {/* Navigation */}
      <nav class="flex-1 overflow-y-auto py-3">
        <NavItem
          label="Dashboard"
          icon="\u25A0"
          href="/app"
          active={url === "/app"}
          collapsed={sidebarCollapsed.value}
          onClick={() => route("/app")}
        />

        {!sidebarCollapsed.value && (
          <div class="px-4 mt-6 mb-2">
            <span class="text-xs font-semibold text-surface-200/40 uppercase tracking-wider">
              Projects
            </span>
          </div>
        )}

        {projects.value.map((project) => (
          <NavItem
            key={project.id}
            label={project.name}
            icon="\u25CB"
            href={`/app/project/${project.id}`}
            active={url.startsWith(`/app/project/${project.id}`)}
            collapsed={sidebarCollapsed.value}
            onClick={() => route(`/app/project/${project.id}`)}
          />
        ))}
      </nav>
    </aside>
  );
}

function NavItem({
  label,
  icon,
  href,
  active,
  collapsed,
  onClick,
}: {
  label: string;
  icon: string;
  href: string;
  active: boolean;
  collapsed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      class={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ${
        active
          ? "bg-primary-600/20 text-primary-500 border-r-2 border-primary-500"
          : "text-surface-200/70 hover:text-white hover:bg-surface-700/50"
      }`}
    >
      <span class="text-base flex-shrink-0">{icon}</span>
      {!collapsed && <span class="truncate">{label}</span>}
    </button>
  );
}
