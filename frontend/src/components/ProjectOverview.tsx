import { useEffect } from "preact/hooks";
import { signal } from "@preact/signals";
import { api } from "../services/api";

interface BoardItem {
  id: number;
  name: string;
  position: number;
}

interface ProjectData {
  id: number;
  name: string;
  slug: string;
  description: string;
  boards: BoardItem[];
}

const project = signal<ProjectData | null>(null);
const newBoardName = signal("");
const loading = signal(true);

async function loadProject(id: string) {
  loading.value = true;
  try {
    project.value = await api<ProjectData>(`/projects/${id}/`);
  } catch {
    project.value = null;
  }
  loading.value = false;
}

export function ProjectOverview({ projectId }: { projectId: string }) {
  useEffect(() => {
    loadProject(projectId);
  }, [projectId]);

  const createBoard = async () => {
    if (!newBoardName.value.trim() || !project.value) return;
    try {
      await api("/boards/", {
        method: "POST",
        body: JSON.stringify({
          project: project.value.id,
          name: newBoardName.value.trim(),
        }),
      });
      newBoardName.value = "";
      loadProject(projectId);
    } catch {
      // handle error
    }
  };

  return (
    <div class="p-6 md:p-8 text-white max-w-4xl">
      {loading.value ? (
        <p class="text-surface-200/50">Loading...</p>
      ) : !project.value ? (
        <p class="text-surface-200/50">Project not found.</p>
      ) : (
        <>
          <h1 class="text-2xl font-bold mb-2">{project.value.name}</h1>
          {project.value.description && (
            <p class="text-surface-200/60 mb-6">{project.value.description}</p>
          )}

          {/* Boards */}
          <section class="bg-surface-800 rounded-lg p-5 mb-6">
            <h2 class="text-lg font-semibold mb-4">Boards</h2>
            <div class="space-y-2 mb-4">
              {(project.value.boards || []).map((b) => (
                <a
                  key={b.id}
                  href={`/app/project/${projectId}?board=${b.id}`}
                  class="block p-3 bg-surface-700 hover:bg-surface-600 rounded-md transition-colors"
                >
                  <span class="font-medium">{b.name}</span>
                </a>
              ))}
              {(project.value.boards || []).length === 0 && (
                <p class="text-sm text-surface-200/50">No boards yet.</p>
              )}
            </div>
            <div class="flex gap-2">
              <input
                type="text"
                placeholder="New board name"
                value={newBoardName.value}
                onInput={(e) => (newBoardName.value = (e.target as HTMLInputElement).value)}
                class="flex-1 px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-white placeholder-surface-400 focus:outline-none focus:border-primary-500"
              />
              <button
                onClick={createBoard}
                class="px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-md text-sm font-medium transition-colors"
              >
                Add Board
              </button>
            </div>
          </section>

          {/* Project Settings */}
          <section class="bg-surface-800 rounded-lg p-5">
            <h2 class="text-lg font-semibold mb-4">Settings</h2>
            <div class="space-y-3">
              <div>
                <label class="block text-sm text-surface-200/60 mb-1">Project Name</label>
                <input
                  type="text"
                  value={project.value.name}
                  class="w-full px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-white focus:outline-none focus:border-primary-500"
                  readOnly
                />
              </div>
              <div>
                <label class="block text-sm text-surface-200/60 mb-1">Slug</label>
                <input
                  type="text"
                  value={project.value.slug}
                  class="w-full px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-surface-400"
                  readOnly
                />
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
