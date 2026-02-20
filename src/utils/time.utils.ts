import { TimeWindow } from '@/src/types';

export function isWithinTimeWindow(
  timeWindows: TimeWindow[],
  date: Date = new Date(),
): boolean {
  if (timeWindows.length === 0) return true; // No time windows = always active

  const dayOfWeek = date.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const currentTime = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

  return timeWindows.some((window) => {
    if (!window.days.includes(dayOfWeek)) return false;
    return currentTime >= window.startTime && currentTime <= window.endTime;
  });
}

export function isCooldownActive(
  lastTriggeredAt: Date | null,
  cooldownMinutes: number,
): boolean {
  if (!lastTriggeredAt) return false;
  const cooldownMs = cooldownMinutes * 60 * 1000;
  return Date.now() - lastTriggeredAt.getTime() < cooldownMs;
}

export function getDayName(day: number): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[day] ?? '';
}

export function formatTimeWindow(window: TimeWindow): string {
  const days = window.days.map(getDayName).join(', ');
  return `${days} ${window.startTime} - ${window.endTime}`;
}
