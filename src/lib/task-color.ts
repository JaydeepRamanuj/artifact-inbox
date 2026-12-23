// Stable colour per task name, so a task looks the same everywhere.
export function taskHue(task: string) {
  // FNV-1a
  let h = 0x811c9dc5;
  for (let i = 0; i < task.length; i++) h = Math.imul(h ^ task.charCodeAt(i), 0x01000193) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d) >>> 0;
  h ^= h >>> 12;
  return (h >>> 0) % 360;
}

export function taskColor(task: string) {
  return `oklch(0.66 0.16 ${taskHue(task)})`;
}

/** "daily-ai-news" -> "Daily ai news" */
export function taskLabel(task: string) {
  const s = task.replace(/[-_]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
