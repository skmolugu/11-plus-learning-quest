import { days } from '../data.js';

export const STORAGE_KEY = 'quest-v2';
export const freshProgress = () => ({ attempts: [], sessions: [], weak: {}, completedDays: {} });

export function readLocalProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || freshProgress(); }
  catch { return freshProgress(); }
}

export function mondayOf(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
}

export function weekLabel(value) {
  const start = mondayOf(value);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return start.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' – ' + end.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function topicStats(state, index, weekStart = null, weekEnd = null) {
  const day = days[index];
  const rows = state.attempts.filter(row => {
    const date = new Date(row.date);
    return row.day === day.day && row.mode === 'Practice test' && (!weekStart || date >= weekStart) && (!weekEnd || date < weekEnd);
  }).sort((a, b) => new Date(b.date) - new Date(a.date));
  const latest = rows[0] || null;
  const items = latest ? (latest.items || []).filter(item => item.selected !== null) : [];
  return { hasScore: items.length > 0, accuracy: items.length ? Math.round(items.filter(item => item.correct).length / items.length * 100) : 0, completed: !!latest && latest.total === day.qs.length, latest };
}
