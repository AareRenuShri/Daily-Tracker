import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppData,
  DailyReflection,
  ExtraTask,
  Habit,
  HabitLog,
  MoodType,
  TaskStatus,
  UserProfile,
} from '../types';
import {
  createStarterHabits,
  DEFAULT_DATA,
  loadAppData,
  saveAppData,
} from '../utils/storage';
import { calculateGamification, GamificationStats } from '../utils/analytics';
import { getTodayKey } from '../utils/dateUtils';

interface AppContextValue {
  data: AppData;
  gamification: GamificationStats;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  archiveHabit: (id: string) => void;
  setHabitStatus: (
    habitId: string,
    dateKey: string,
    status: TaskStatus,
    missedReasonTag?: string,
    missedReasonText?: string
  ) => void;
  addExtraTask: (task: Omit<ExtraTask, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => void;
  updateExtraTask: (id: string, updates: Partial<ExtraTask>) => void;
  deleteExtraTask: (id: string) => void;
  setExtraTaskStatus: (
    id: string,
    status: TaskStatus,
    missedReasonTag?: string,
    missedReasonText?: string
  ) => void;
  updateReflection: (
    dateKey: string,
    updates: Partial<
      Pick<
        DailyReflection,
        | 'mood'
        | 'note'
        | 'journalTitle'
        | 'journalGratitude'
        | 'journalPrompt'
        | 'journalBody'
        | 'challengeCompleted'
        | 'challengeId'
        | 'customChallengeTitle'
      >
    >
  ) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  loadStarterPack: () => void;
  restoreData: (newData: AppData) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData());

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const gamification = useMemo(() => calculateGamification(data), [data]);

  const addHabit = (habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const newHabit: Habit = {
      ...habit,
      id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: getTodayKey(),
    };
    setData((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    }));
  };

  const archiveHabit = (id: string) => {
    const today = getTodayKey();
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, archivedAt: today } : h)),
    }));
  };

  const setHabitStatus = (
    habitId: string,
    dateKey: string,
    status: TaskStatus,
    missedReasonTag?: string,
    missedReasonText?: string
  ) => {
    setData((prev) => {
      const habit = prev.habits.find((h) => h.id === habitId);
      const logKey = `${dateKey}::${habitId}`;
      const existing = prev.habitLogs[logKey];

      if (status === 'pending' && !missedReasonTag && !missedReasonText) {
        const nextLogs = { ...prev.habitLogs };
        delete nextLogs[logKey];
        return { ...prev, habitLogs: nextLogs };
      }

      const log: HabitLog = {
        id: logKey,
        habitId,
        date: dateKey,
        status,
        missedReasonTag: status === 'missed' ? missedReasonTag : undefined,
        missedReasonText: status === 'missed' ? missedReasonText : undefined,
        updatedAt: new Date().toISOString(),
        habitNameSnapshot: habit?.name ?? existing?.habitNameSnapshot ?? 'Habit',
        categorySnapshot: habit?.category ?? existing?.categorySnapshot ?? 'Other',
        prioritySnapshot: habit?.priority ?? existing?.prioritySnapshot ?? 'medium',
      };

      return {
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [logKey]: log,
        },
      };
    });
  };

  const addExtraTask = (task: Omit<ExtraTask, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newTask: ExtraTask = {
      ...task,
      id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    setData((prev) => ({ ...prev, extraTasks: [...prev.extraTasks, newTask] }));
  };

  const updateExtraTask = (id: string, updates: Partial<ExtraTask>) => {
    setData((prev) => ({
      ...prev,
      extraTasks: prev.extraTasks.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      ),
    }));
  };

  const deleteExtraTask = (id: string) => {
    setData((prev) => ({
      ...prev,
      extraTasks: prev.extraTasks.filter((t) => t.id !== id),
    }));
  };

  const setExtraTaskStatus = (
    id: string,
    status: TaskStatus,
    missedReasonTag?: string,
    missedReasonText?: string
  ) => {
    setData((prev) => ({
      ...prev,
      extraTasks: prev.extraTasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              missedReasonTag: status === 'missed' ? missedReasonTag : undefined,
              missedReasonText: status === 'missed' ? missedReasonText : undefined,
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }));
  };

  const updateReflection = (
    dateKey: string,
    updates: Partial<
      Pick<
        DailyReflection,
        | 'mood'
        | 'note'
        | 'journalTitle'
        | 'journalGratitude'
        | 'journalPrompt'
        | 'journalBody'
        | 'challengeCompleted'
        | 'challengeId'
        | 'customChallengeTitle'
      >
    >
  ) => {
    setData((prev) => {
      const existing = prev.reflections[dateKey] ?? {
        date: dateKey,
        note: '',
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        reflections: {
          ...prev.reflections,
          [dateKey]: {
            ...existing,
            ...updates,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setData((prev) => ({ ...prev, profile: { ...prev.profile, ...updates } }));
  };

  const loadStarterPack = () => {
    setData((prev) => {
      const existingNames = new Set(prev.habits.map((h) => h.name.toLowerCase()));
      const starters = createStarterHabits().filter(
        (s) => !existingNames.has(s.name.toLowerCase())
      );
      return { ...prev, habits: [...prev.habits, ...starters] };
    });
  };

  const restoreData = (newData: AppData) => {
    setData(newData);
  };

  const resetAllData = () => {
    setData(DEFAULT_DATA);
  };

  return (
    <AppContext.Provider
      value={{
        data,
        gamification,
        addHabit,
        updateHabit,
        archiveHabit,
        setHabitStatus,
        addExtraTask,
        updateExtraTask,
        deleteExtraTask,
        setExtraTaskStatus,
        updateReflection,
        updateProfile,
        loadStarterPack,
        restoreData,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
