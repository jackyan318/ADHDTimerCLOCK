// Time formatting utilities

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatProgress(elapsed: number, total: number): string {
  return `${formatTime(elapsed)} / ${formatTime(total)}`;
}

export function getProgressPercentage(elapsed: number, total: number): number {
  if (total === 0) return 0;
  return Math.min((elapsed / total) * 100, 100);
}

export function secondsToMinutes(seconds: number): number {
  return Math.ceil(seconds / 60);
}

export function minutesToSeconds(minutes: number): number {
  return minutes * 60;
}

export function getRemainingTime(elapsed: number, total: number): number {
  return Math.max(total - elapsed, 0);
}
