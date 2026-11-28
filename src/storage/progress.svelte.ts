/**
 * Practice progress stored in the browser's localStorage.
 * Nothing leaves the device; clearing site data resets it.
 */

const STORAGE_KEY = 'dedos-de-fuego/progress/v1';

export type TaskId = 'warmup' | 'song' | 'review';
export const TASKS: TaskId[] = ['warmup', 'song', 'review'];

interface ProgressData {
  version: 1;
  /** Completed tasks per local calendar day, keyed "YYYY-MM-DD". */
  days: Record<string, TaskId[]>;
  /** Last tempo the user practised each song at. */
  tempos: Record<string, number>;
}

const empty = (): ProgressData => ({ version: 1, days: {}, tempos: {} });

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    return { ...empty(), ...parsed, version: 1 };
  } catch {
    // Corrupt data or storage disabled (e.g. some private-browsing modes).
    return empty();
  }
}

/** Local calendar date as "YYYY-MM-DD" (not UTC, so the day flips at local midnight). */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + delta));
}

/** Whole days since 1970-01-01 for a local date — used to rotate daily content. */
export function dayNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

class Progress {
  data = $state<ProgressData>(load());

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      /* storage full or unavailable — progress stays in memory for this visit */
    }
  }

  isDone(task: TaskId, day: string): boolean {
    return this.data.days[day]?.includes(task) ?? false;
  }

  toggle(task: TaskId, day: string): void {
    const list = this.data.days[day] ?? [];
    this.data.days[day] = list.includes(task) ? list.filter((t) => t !== task) : [...list, task];
    if (this.data.days[day].length === 0) delete this.data.days[day];
    this.save();
  }

  isComplete(day: string): boolean {
    return TASKS.every((t) => this.isDone(t, day));
  }

  /**
   * Consecutive completed days ending today. If today is not finished yet,
   * the streak is still alive as long as yesterday was completed.
   */
  streak(today: string): number {
    let day = this.isComplete(today) ? today : addDays(today, -1);
    let count = 0;
    while (this.isComplete(day)) {
      count++;
      day = addDays(day, -1);
    }
    return count;
  }

  bestStreak(): number {
    const complete = Object.keys(this.data.days)
      .filter((d) => this.isComplete(d))
      .sort();
    let best = 0;
    let run = 0;
    let prev: string | null = null;
    for (const d of complete) {
      run = prev && addDays(prev, 1) === d ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    }
    return best;
  }

  totalDays(): number {
    return Object.keys(this.data.days).filter((d) => this.isComplete(d)).length;
  }

  tempo(songId: string): number | undefined {
    return this.data.tempos[songId];
  }

  setTempo(songId: string, bpm: number): void {
    if (this.data.tempos[songId] === bpm) return;
    this.data.tempos[songId] = bpm;
    this.save();
  }
}

export const progress = new Progress();
