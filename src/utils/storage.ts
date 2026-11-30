import { AppData, Habit } from '../types';
import { getTodayKey } from './dateUtils';

export const STORAGE_KEY = 'kanha_quest_data_v1';

export const DEFAULT_DATA: AppData = {
  version: 1,
  profile: {
    name: 'y/n',
    title: 'Cozy Explorer',
    bio: 'Taking one gentle, joyful step every day.',
    avatar: 'sparkles',
    wakeTime: '07:00',
    sleepTime: '22:30',
    theme: 'light',
    kanhaMode: false,
    dailyGoalPercent: 80,
    pomodoroMinutes: 25,
    companionName: 'Companion',
    showMotivationalQuotes: true,
  },
  habits: [],
  habitLogs: {},
  extraTasks: [],
  reflections: {},
};

export function loadAppData(): AppData {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA, firstUsedDate: today };
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const habits = Array.isArray(parsed.habits) ? parsed.habits : [];
    const extraTasks = Array.isArray(parsed.extraTasks) ? parsed.extraTasks : [];
    const reflections =
      parsed.reflections && typeof parsed.reflections === 'object' ? parsed.reflections : {};
    const earliestCandidate = [
      parsed.firstUsedDate,
      ...Object.keys(reflections),
      ...habits.map((h) => h.createdAt),
      ...extraTasks.map((t) => t.date),
      today,
    ]
      .filter((d): d is string => Boolean(d && /^\d{4}-\d{2}-\d{2}$/.test(d)))
      .sort()[0];
    return {
      version: 1,
      firstUsedDate: earliestCandidate || today,
      profile: { ...DEFAULT_DATA.profile, ...(parsed.profile ?? {}) },
      habits,
      habitLogs: parsed.habitLogs && typeof parsed.habitLogs === 'object' ? parsed.habitLogs : {},
      extraTasks,
      reflections,
    };
  } catch {
    return { ...DEFAULT_DATA, firstUsedDate: today };
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

export function exportAsJSON(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export function validateBackupJSON(raw: string): { ok: true; data: AppData } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file is not a valid JSON object.' };
    }
    if (!Array.isArray(parsed.habits) || !Array.isArray(parsed.extraTasks)) {
      return { ok: false, error: 'Backup is missing habits or extraTasks arrays.' };
    }
    const restored: AppData = {
      version: 1,
      profile: { ...DEFAULT_DATA.profile, ...(parsed.profile ?? {}) },
      habits: parsed.habits,
      habitLogs: parsed.habitLogs && typeof parsed.habitLogs === 'object' ? parsed.habitLogs : {},
      extraTasks: parsed.extraTasks,
      reflections:
        parsed.reflections && typeof parsed.reflections === 'object' ? parsed.reflections : {},
    };
    return { ok: true, data: restored };
  } catch {
    return { ok: false, error: 'Could not parse JSON file. Please check the file format.' };
  }
}

function csvEscape(val: string | undefined): string {
  const s = (val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export function exportAsCSV(data: AppData): string {
  const rows: string[] = [
    ['Type', 'Date', 'Title', 'Category', 'Priority', 'Status', 'MissedReasonTag', 'MissedReasonNote'].join(','),
  ];

  for (const log of Object.values(data.habitLogs)) {
    rows.push(
      [
        'Habit',
        log.date,
        csvEscape(log.habitNameSnapshot),
        csvEscape(log.categorySnapshot),
        log.prioritySnapshot,
        log.status,
        csvEscape(log.missedReasonTag),
        csvEscape(log.missedReasonText),
      ].join(',')
    );
  }

  for (const task of data.extraTasks) {
    rows.push(
      [
        'ExtraTask',
        task.date,
        csvEscape(task.title),
        csvEscape(task.category),
        task.priority,
        task.status,
        csvEscape(task.missedReasonTag),
        csvEscape(task.missedReasonText),
      ].join(',')
    );
  }

  return rows.join('\n');
}

export function createStarterHabits(): Habit[] {
  const today = getTodayKey();
  const allDays = [0, 1, 2, 3, 4, 5, 6];
  const weekdays = [1, 2, 3, 4, 5];
  return [
    {
      id: `hab-${Date.now()}-1`,
      name: 'Study for 2 hours',
      description: 'Focused deep study session without distractions',
      category: 'Study',
      target: '2 hours',
      priority: 'high',
      daysOfWeek: weekdays,
      preferredTime: '09:00',
      color: '#DCD6F7',
      createdAt: today,
    },
    {
      id: `hab-${Date.now()}-2`,
      name: 'Practice coding',
      description: 'Solve problems or build personal projects',
      category: 'Coding',
      target: '45 mins',
      priority: 'high',
      daysOfWeek: allDays,
      preferredTime: '14:00',
      color: '#D9EAF7',
      createdAt: today,
    },
    {
      id: `hab-${Date.now()}-3`,
      name: 'Exercise & stretch',
      description: 'Light workout, walk, or yoga',
      category: 'Health',
      target: '30 mins',
      priority: 'medium',
      daysOfWeek: allDays,
      preferredTime: '17:30',
      color: '#D9EFE3',
      createdAt: today,
    },
    {
      id: `hab-${Date.now()}-4`,
      name: 'Read a book',
      description: 'Cozy reading before bed',
      category: 'Reading',
      target: '20 pages',
      priority: 'low',
      daysOfWeek: allDays,
      preferredTime: '21:30',
      color: '#F6DCE8',
      createdAt: today,
    },
    {
      id: `hab-${Date.now()}-5`,
      name: 'Drink enough water',
      description: 'Stay hydrated throughout the day',
      category: 'Wellness',
      target: '8 glasses',
      priority: 'medium',
      daysOfWeek: allDays,
      preferredTime: '12:00',
      color: '#F8EDC9',
      createdAt: today,
    },
  ];
}
