import { activeFilters } from "../../signals/board";

export function BoardFilter() {
  const filters = activeFilters.value;

  function updateFilter(key: string, value: string) {
    if (value) {
      activeFilters.value = { ...activeFilters.value, [key]: value };
    } else {
      const next = { ...activeFilters.value };
      delete next[key];
      activeFilters.value = next;
    }
  }

  function clearFilters() {
    activeFilters.value = {};
  }

  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div class="flex items-center gap-3 px-6 py-2 border-b border-surface-700 bg-surface-800/50">
      <span class="text-xs text-surface-200/40 font-semibold uppercase">Filter</span>

      <select
        value={filters.priority || ""}
        onChange={(e) => updateFilter("priority", (e.target as HTMLSelectElement).value)}
        class="bg-surface-700 text-white text-xs rounded px-2 py-1 border border-surface-700 focus:outline-none"
      >
        <option value="">All Priorities</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <input
        type="text"
        placeholder="Assignee..."
        value={filters.assignee || ""}
        onInput={(e) => updateFilter("assignee", (e.target as HTMLInputElement).value)}
        class="bg-surface-700 text-white text-xs rounded px-2 py-1 border border-surface-700 focus:outline-none w-28"
      />

      <input
        type="date"
        value={filters.dueBefore || ""}
        onInput={(e) => updateFilter("dueBefore", (e.target as HTMLInputElement).value)}
        class="bg-surface-700 text-white text-xs rounded px-2 py-1 border border-surface-700 focus:outline-none"
      />

      {hasFilters && (
        <button
          onClick={clearFilters}
          class="text-xs text-red-400 hover:text-red-300"
        >
          Clear
        </button>
      )}
    </div>
  );
}
