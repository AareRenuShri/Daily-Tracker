import { createClient } from '@supabase/supabase-js';
import { AppData } from '../types';
import { DEFAULT_DATA } from './storage';
import { getTodayKey } from './dateUtils';

const SUPABASE_URL = 'https://exblijrjlkakjufirsgv.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_3karkyizr_g9vIydvgDQVw_USdoO_kz';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true,
  },
});

export function normalizeCloudData(raw: unknown): AppData {
  const today = getTodayKey();
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_DATA, firstUsedDate: today };
  }
  const parsed = raw as Partial<AppData>;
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
}

export async function fetchCloudAppData(userId: string): Promise<AppData | null> {
  const { data, error } = await supabase
    .from('user_app_data')
    .select('data')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data?.data) return null;
  return normalizeCloudData(data.data);
}

export async function saveCloudAppData(userId: string, appData: AppData): Promise<void> {
  const { error } = await supabase.from('user_app_data').upsert(
    {
      user_id: userId,
      data: appData,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (error) {
    throw error;
  }
}
