import { isTimerRunning, runningTaskName, elapsed, stopTimer, formatElapsed } from "../../signals/time";

export function Timer() {
  if (!isTimerRunning.value) return null;

  return (
    <div class="flex items-center gap-2 bg-green-600/20 px-3 py-1 rounded-lg">
      <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
      <span class="text-xs text-green-400 font-medium truncate max-w-32">
        {runningTaskName.value}
      </span>
      <span class="text-xs text-green-300 font-mono">
        {formatElapsed(elapsed.value)}
      </span>
      <button
        onClick={stopTimer}
        class="text-xs text-red-400 hover:text-red-300 ml-1"
      >
        Stop
      </button>
    </div>
  );
}
