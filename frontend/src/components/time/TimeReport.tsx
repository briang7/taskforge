import { signal } from "@preact/signals";
import { useEffect } from "preact/hooks";
import { api } from "../../services/api";

interface ReportEntry {
  date: string;
  user: string;
  task: string;
  total_seconds: number;
}

const report = signal<ReportEntry[]>([]);

export function TimeReport() {
  useEffect(() => {
    api<ReportEntry[]>("/time-entries/report/").then((data) => {
      report.value = data;
    }).catch(() => {});
  }, []);

  function formatDuration(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  }

  const totalSeconds = report.value.reduce((sum, r) => sum + r.total_seconds, 0);

  return (
    <div>
      <h3 class="text-sm font-semibold text-surface-200/60 mb-3">Time Report</h3>
      <div class="bg-surface-800 rounded-xl border border-surface-700 overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-surface-700 text-surface-200/40 text-xs">
              <th class="px-4 py-2 text-left">Date</th>
              <th class="px-4 py-2 text-left">User</th>
              <th class="px-4 py-2 text-left">Task</th>
              <th class="px-4 py-2 text-right">Duration</th>
            </tr>
          </thead>
          <tbody>
            {report.value.map((entry, i) => (
              <tr key={i} class="border-b border-surface-700/50 text-white">
                <td class="px-4 py-2">{entry.date}</td>
                <td class="px-4 py-2">{entry.user}</td>
                <td class="px-4 py-2">{entry.task}</td>
                <td class="px-4 py-2 text-right font-mono text-surface-200/70">
                  {formatDuration(entry.total_seconds)}
                </td>
              </tr>
            ))}
            {report.value.length === 0 && (
              <tr>
                <td colSpan={4} class="px-4 py-4 text-center text-surface-200/30">
                  No time entries yet.
                </td>
              </tr>
            )}
          </tbody>
          {report.value.length > 0 && (
            <tfoot>
              <tr class="bg-surface-700/30 text-white font-medium">
                <td colSpan={3} class="px-4 py-2">Total</td>
                <td class="px-4 py-2 text-right font-mono">{formatDuration(totalSeconds)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
