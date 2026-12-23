import type { MoodLogEntry, UserTransitionSettings } from '../data/transitionGuide';
import { dataService } from './dataService';

const SETTINGS_STORAGE_KEY = 'survival_mandarin_transition_settings_v1';

const DEFAULT_SETTINGS: UserTransitionSettings = {
  entry_date: '',
  dorm_address: '桃園市中壢區中北路200號（中原大學）',
  checklist_done_ids: [],
  icebreaker_done_ids: [],
  packing_done_ids: [],
  mood_logs: [],
};

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readLocal(): UserTransitionSettings {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_SETTINGS };
  try {
    const raw = storage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UserTransitionSettings>;
    return {
      entry_date: typeof parsed.entry_date === 'string' ? parsed.entry_date : '',
      dorm_address:
        typeof parsed.dorm_address === 'string'
          ? parsed.dorm_address
          : DEFAULT_SETTINGS.dorm_address,
      checklist_done_ids: Array.isArray(parsed.checklist_done_ids)
        ? parsed.checklist_done_ids
        : [],
      icebreaker_done_ids: Array.isArray(parsed.icebreaker_done_ids)
        ? parsed.icebreaker_done_ids
        : [],
      packing_done_ids: Array.isArray(parsed.packing_done_ids)
        ? parsed.packing_done_ids
        : [],
      mood_logs: Array.isArray(parsed.mood_logs) ? parsed.mood_logs : [],
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function writeLocal(next: UserTransitionSettings): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

function pushRemote(next: UserTransitionSettings): void {
  if (typeof fetch !== 'function') return;
  void fetch('/api/settings', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': dataService.getUserId(),
    },
    body: JSON.stringify(next),
  }).catch(() => {});
}

function toggleInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export const transitionService = {
  getSettings(): UserTransitionSettings {
    return readLocal();
  },

  async syncFromRemote(): Promise<UserTransitionSettings> {
    const local = readLocal();
    if (typeof fetch !== 'function') return local;
    try {
      const res = await fetch('/api/settings', {
        headers: { 'X-User-Id': dataService.getUserId() },
      });
      if (!res.ok) return local;
      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) return local;
      const data = (await res.json()) as { settings?: Partial<UserTransitionSettings> };
      if (!data.settings) return local;

      const remote = data.settings;
      const merged: UserTransitionSettings = {
        entry_date: local.entry_date || remote.entry_date || '',
        dorm_address:
          local.dorm_address !== DEFAULT_SETTINGS.dorm_address
            ? local.dorm_address
            : remote.dorm_address || local.dorm_address,
        checklist_done_ids: Array.from(
          new Set([...local.checklist_done_ids, ...(remote.checklist_done_ids ?? [])])
        ),
        icebreaker_done_ids: Array.from(
          new Set([...local.icebreaker_done_ids, ...(remote.icebreaker_done_ids ?? [])])
        ),
        packing_done_ids: Array.from(
          new Set([...local.packing_done_ids, ...(remote.packing_done_ids ?? [])])
        ),
        mood_logs: mergeMoodLogs(local.mood_logs, remote.mood_logs ?? []),
      };
      writeLocal(merged);
      return merged;
    } catch {
      return local;
    }
  },

  updateEntryDate(entryDate: string): UserTransitionSettings {
    const next: UserTransitionSettings = { ...readLocal(), entry_date: entryDate };
    writeLocal(next);
    pushRemote(next);
    return next;
  },

  updateDormAddress(dormAddress: string): UserTransitionSettings {
    const next: UserTransitionSettings = {
      ...readLocal(),
      dorm_address: dormAddress.slice(0, 160),
    };
    writeLocal(next);
    pushRemote(next);
    return next;
  },

  toggleChecklistItem(id: string): UserTransitionSettings {
    const cur = readLocal();
    const next: UserTransitionSettings = {
      ...cur,
      checklist_done_ids: toggleInList(cur.checklist_done_ids, id),
    };
    writeLocal(next);
    pushRemote(next);
    return next;
  },

  toggleIcebreaker(id: string): UserTransitionSettings {
    const cur = readLocal();
    const next: UserTransitionSettings = {
      ...cur,
      icebreaker_done_ids: toggleInList(cur.icebreaker_done_ids, id),
    };
    writeLocal(next);
    pushRemote(next);
    return next;
  },

  togglePackingItem(id: string): UserTransitionSettings {
    const cur = readLocal();
    const next: UserTransitionSettings = {
      ...cur,
      packing_done_ids: toggleInList(cur.packing_done_ids, id),
    };
    writeLocal(next);
    pushRemote(next);
    return next;
  },

  logMood(date: string, score: 1 | 2 | 3 | 4 | 5): UserTransitionSettings {
    const cur = readLocal();
    const filtered = cur.mood_logs.filter((entry) => entry.date !== date);
    const next: UserTransitionSettings = {
      ...cur,
      mood_logs: [...filtered, { date, score }].slice(-60),
    };
    writeLocal(next);
    pushRemote(next);
    return next;
  },
};

function mergeMoodLogs(local: MoodLogEntry[], remote: MoodLogEntry[]): MoodLogEntry[] {
  const byDate = new Map<string, MoodLogEntry>();
  for (const entry of remote) byDate.set(entry.date, entry);
  for (const entry of local) byDate.set(entry.date, entry);
  return Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-60);
}
