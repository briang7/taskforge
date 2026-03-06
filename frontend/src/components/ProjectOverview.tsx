import { useEffect } from "preact/hooks";
import { signal } from "@preact/signals";
import { api } from "../services/api";
import { Board } from "./board/Board";
import { CardDetail } from "./board/CardDetail";
import { TaskItem } from "../signals/board";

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
const activeBoardId = signal<number | null>(null);
const selectedTask = signal<TaskItem | null>(null);
const loading = signal(true);

async function loadProject(id: string) {
  loading.value = true;
  try {
    project.value = await api<ProjectData>(`/projects/${id}/`);
    // Auto-select first board if none selected
    if (!activeBoardId.value && project.value?.boards?.length) {
      activeBoardId.value = project.value.boards[0].id;
    }
  } catch {
    project.value = null;
  }
  loading.value = false;
}

export function ProjectOverview({ projectId }: { projectId: string }) {
  useEffect(() => {
    // Check for ?board= param
    const params = new URLSearchParams(window.location.search);
    const boardParam = params.get("board");
    if (boardParam) {
      activeBoardId.value = parseInt(boardParam, 10);
    } else {
      activeBoardId.value = null;
    }
    loadProject(projectId);
  }, [projectId]);

  if (loading.value) {
    return <div class="p-8 text-surface-200/50">Loading...</div>;
  }

  if (!project.value) {
    return <div class="p-8 text-surface-200/50">Project not found.</div>;
  }

  const boards = project.value.boards || [];
  const activeBoard = boards.find((b) => b.id === activeBoardId.value);

  return (
    <div class="flex flex-col h-full">
      {/* Project header with board tabs */}
      <div class="px-6 pt-4 pb-0 flex-shrink-0">
        <h1 class="text-xl font-bold text-white mb-3">{project.value.name}</h1>
        <div class="flex gap-1 border-b border-surface-700">
          {boards.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                activeBoardId.value = b.id;
                history.replaceState(null, "", `/app/project/${projectId}?board=${b.id}`);
              }}
              class={`px-4 py-2 text-sm font-medium transition-colors rounded-t-md ${
                b.id === activeBoardId.value
                  ? "bg-surface-700 text-white border-b-2 border-primary-500"
                  : "text-surface-200 hover:text-white hover:bg-surface-800"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Board content */}
      {activeBoard ? (
        <div class="flex-1 overflow-hidden">
          <Board
            boardId={activeBoard.id}
            onCardClick={(task) => { selectedTask.value = task; }}
          />
        </div>
      ) : (
        <div class="p-8 text-surface-200/50">
          {boards.length === 0
            ? "No boards yet. Create one to get started."
            : "Select a board above to view tasks."}
        </div>
      )}

      {/* Card detail modal */}
      <CardDetail
        task={selectedTask.value}
        open={selectedTask.value !== null}
        onClose={() => { selectedTask.value = null; }}
      />
    </div>
  );
}
