import { useEffect, useRef } from "preact/hooks";
import { sprints } from "../../signals/sprint";

export function VelocityChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const completed = sprints.value.filter((s) => s.status === "completed");
    if (completed.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const padding = 40;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, w, h);

    const chartW = w - padding * 2;
    const chartH = h - padding * 2;
    const maxPts = Math.max(...completed.map((s) => s.completed_points), 1);
    const barWidth = Math.min(40, chartW / completed.length - 10);

    completed.forEach((sprint, i) => {
      const x = padding + (i / completed.length) * chartW + 10;
      const barH = (sprint.completed_points / maxPts) * chartH;
      const y = padding + chartH - barH;

      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(x, y, barWidth, barH);

      ctx.fillStyle = "#64748b";
      ctx.font = "9px sans-serif";
      ctx.fillText(sprint.name.slice(0, 8), x, padding + chartH + 15);
      ctx.fillText(String(sprint.completed_points), x + 5, y - 5);
    });
  }, [sprints.value]);

  return (
    <div>
      <h3 class="text-sm font-semibold text-surface-200/60 mb-2">Velocity</h3>
      <canvas ref={canvasRef} width={500} height={200} class="rounded-lg w-full max-w-lg" />
    </div>
  );
}
