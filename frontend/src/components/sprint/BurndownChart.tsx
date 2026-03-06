import { useEffect, useRef } from "preact/hooks";
import { burndownData, loadBurndown } from "../../signals/sprint";

export function BurndownChart({ sprintId }: { sprintId: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    loadBurndown(sprintId);
  }, [sprintId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || burndownData.value.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const data = burndownData.value;
    const w = canvas.width;
    const h = canvas.height;
    const padding = 40;
    const maxPoints = Math.max(...data.map((d) => d.total_points), 1);

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, w, h);

    const chartW = w - padding * 2;
    const chartH = h - padding * 2;

    // Ideal line
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding + chartW, padding + chartH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Actual line
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    data.forEach((point, i) => {
      const x = padding + (i / Math.max(data.length - 1, 1)) * chartW;
      const remaining = point.total_points - point.completed_points;
      const y = padding + (1 - remaining / maxPoints) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = "#64748b";
    ctx.font = "10px sans-serif";
    ctx.fillText("0", padding - 15, padding + chartH);
    ctx.fillText(String(maxPoints), padding - 25, padding + 5);
    if (data.length > 0) {
      ctx.fillText(data[0].date.slice(5), padding, padding + chartH + 15);
      ctx.fillText(data[data.length - 1].date.slice(5), padding + chartW - 30, padding + chartH + 15);
    }
  }, [burndownData.value]);

  return (
    <div>
      <h3 class="text-sm font-semibold text-surface-200/60 mb-2">Burndown</h3>
      <canvas ref={canvasRef} width={500} height={250} class="rounded-lg w-full max-w-lg" />
    </div>
  );
}
