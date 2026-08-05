export function titleFrom(content: string): string {
  const firstLine = content.split('\n', 1)[0].trim();
  return firstLine.length > 0 ? firstLine : 'Untitled';
}

export function previewFrom(content: string): string {
  const lines = content.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
  // Skip the first non-empty line (that's the title); show the next.
  return lines.slice(1).join(' ').trim();
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = Date.now() - then;
  const s = Math.max(1, Math.round(diffMs / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  const mo = Math.round(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  const y = Math.round(mo / 12);
  return `${y}y ago`;
}
