export function calcPosition(tasks: { position: number }[], targetIndex: number): number {
  if (tasks.length === 0) return 1;
  if (targetIndex === 0) return tasks[0].position / 2;
  if (targetIndex >= tasks.length) return tasks[tasks.length - 1].position + 1;
  return (tasks[targetIndex - 1].position + tasks[targetIndex].position) / 2;
}
