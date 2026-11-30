import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Edit3,
  Flame,
  Plus,
  RefreshCw,
  Repeat,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoodType } from '../types';
import { DAILY_CHALLENGES, getDailySakhiQuote, KANHA_IMAGES } from '../data/kanhaAssets';
import {
  formatReadableDate,
  formatShortDate,
  getGreeting,
  getTodayKey,
} from '../utils/dateUtils';
import {
  getDailyChallengeForDate,
  getDaySummary,
} from '../utils/analytics';
import { CircularProgress } from '../components/Charts';
import { KanhaCompanion } from '../components/KanhaCompanion';
import { FocusTimerCard } from '../components/FocusTimerCard';
import { TaskItemRow } from '../components/TaskItemRow';
import { PixelChest, PixelDragon, PixelFlower, PixelFox, PixelGamepad, PixelGem, PixelHeart, PixelKnight, PixelOwl, PixelSprout, PixelStar } from '../components/PixelDecorations';

interface HomePageProps {
  onOpenNewHabit: () => void;
  onOpenNewExtraTask: () => void;
  onOpenMissedModal: (target: {
    kind: 'habit' | 'extra';
    id: string;
    dateKey: string;
    title: string;
    initialTag?: string;
    initialText?: string;
  }) => void;
}

const MOODS: Array<{ id: MoodType; emoji: string; label: string }> = [
  { id: 'happy', emoji: '😊', label: 'Happy' },
  { id: 'calm', emoji: '🌸', label: 'Calm' },
  { id: 'grateful', emoji: '🙏', label: 'Grateful' },
  { id: 'inspired', emoji: '✨', label: 'Inspired' },
  { id: 'playful', emoji: '🦚', label: 'Playful' },
  { id: 'focused', emoji: '🎯', label: 'Focused' },
  { id: 'cozy', emoji: '🍵', label: 'Cozy' },
  { id: 'tired', emoji: '😴', label: 'Tired' },
  { id: 'anxious', emoji: '🌧️', label: 'Anxious' },
  { id: 'stressed', emoji: '🫧', label: 'Stressed' },
];

const PRIORITY_ORDER: Record<string, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function HomePage({
  onOpenNewHabit,
  onOpenNewExtraTask,
  onOpenMissedModal,
}: HomePageProps) {
  const {
    data,
    gamification,
    setHabitStatus,
    setExtraTaskStatus,
    updateReflection,
    loadStarterPack,
  } = useApp();

  const today = getTodayKey();
  const greeting = getGreeting();
  const summary = useMemo(() => getDaySummary(data, today), [data, today]);
  const overdueTasks = useMemo(
    () =>
      data.extraTasks.filter((t) => t.date < today && t.status === 'pending'),
    [data.extraTasks, today]
  );

  const reflection = data.reflections[today] ?? { date: today, note: '', updatedAt: '' };
  const defaultChallenge = getDailyChallengeForDate(today);
  const activeChallenge =
    DAILY_CHALLENGES.find((c) => c.id === reflection.challengeId) ?? defaultChallenge;
  const challengeText = reflection.customChallengeTitle?.trim() || activeChallenge.title;
  const [noteDraft, setNoteDraft] = useState(reflection.note);
  const [editingChallenge, setEditingChallenge] = useState(false);
  const [challengeDraft, setChallengeDraft] = useState(challengeText);

  const kanhaMode = Boolean(data.profile.kanhaMode);
  const allDone = summary.totalCount > 0 && summary.completionPercent === 100;

  const greetingName = kanhaMode
    ? data.profile.name === 'y/n' || data.profile.name === 'Friend'
      ? 'Sakhi'
      : data.profile.name
    : data.profile.name === 'Sakhi' || data.profile.name === 'Friend'
    ? 'y/n'
    : data.profile.name;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div
        className={`rounded-3xl border border-[#E5DFF7] p-5 sm:p-6 shadow-xs ${
          kanhaMode
            ? 'bg-gradient-to-r from-[#DCD6F7]/70 via-[#F6DCE8]/55 to-[#D9EAF7]/70'
            : 'bg-[#EFEBF9]'
        }`}
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {kanhaMode ? (
              <img
                src={
                  allDone
                    ? KANHA_IMAGES.starJar
                    : greeting.period === 'morning'
                    ? KANHA_IMAGES.sunrise
                    : greeting.period === 'night'
                    ? KANHA_IMAGES.moonSleep
                    : KANHA_IMAGES.crawlingHappy
                }
                alt="Kanha greeting"
                className="w-28 h-28 sm:w-32 sm:h-32 object-contain shrink-0 drop-shadow-xs animate-float-slow"
              />
            ) : (
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl border border-white flex items-center justify-center shrink-0 shadow-xs ${
                  greeting.period === 'morning'
                    ? 'bg-[#FFF9E6]'
                    : greeting.period === 'afternoon'
                    ? 'bg-[#FEFCE8]'
                    : greeting.period === 'evening'
                    ? 'bg-[#FFF1EB]'
                    : 'bg-[#EEF2FF]'
                }`}
              >
                {greeting.period === 'morning' ? (
                  <svg viewBox="0 0 48 48" className="w-14 h-14" fill="none" aria-hidden="true">
                    {/* Golden Sunrise Half-Sun + Horizon + Rounded Rays */}
                    <path d="M13 32a11 11 0 0 1 22 0H13z" fill="#FBBF24" />
                    <line x1="6" y1="33" x2="42" y2="33" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="24" y1="10" x2="24" y2="15" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="14" y1="14" x2="17.5" y2="17.5" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="34" y1="14" x2="30.5" y2="17.5" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="8" y1="23" x2="12.5" y2="25" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="40" y1="23" x2="35.5" y2="25" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                  </svg>
                ) : greeting.period === 'afternoon' ? (
                  <svg viewBox="0 0 48 48" className="w-14 h-14" fill="none" aria-hidden="true">
                    {/* Bright Golden Sun + 8 Rounded Rays */}
                    <circle cx="24" cy="24" r="9.5" fill="#FACC15" />
                    <line x1="24" y1="6" x2="24" y2="11" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="24" y1="37" x2="24" y2="42" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="6" y1="24" x2="11" y2="24" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="37" y1="24" x2="42" y2="24" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="11.3" y1="11.3" x2="14.8" y2="14.8" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="33.2" y1="33.2" x2="36.7" y2="36.7" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="36.7" y1="11.3" x2="33.2" y2="14.8" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="14.8" y1="33.2" x2="11.3" y2="36.7" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
                  </svg>
                ) : greeting.period === 'evening' ? (
                  <svg viewBox="0 0 48 48" className="w-14 h-14" fill="none" aria-hidden="true">
                    {/* Warm Tangerine-Coral Sunset Half-Sun + Horizon + Rays */}
                    <path d="M13 32a11 11 0 0 1 22 0H13z" fill="#FB923C" />
                    <line x1="6" y1="33" x2="42" y2="33" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="24" y1="10" x2="24" y2="15" stroke="#FB923C" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="14" y1="14" x2="17.5" y2="17.5" stroke="#F97316" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="34" y1="14" x2="30.5" y2="17.5" stroke="#F97316" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="8" y1="23" x2="12.5" y2="25" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
                    <line x1="40" y1="23" x2="35.5" y2="25" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 48 48" className="w-14 h-14" fill="none" aria-hidden="true">
                    {/* Crescent Moon + Two 4-Point Sparkles */}
                    <path
                      d="M27.5 11.5a12.5 12.5 0 1 0 10.5 19.3A10.2 10.2 0 0 1 27.5 11.5z"
                      fill="#312E81"
                    />
                    <path
                      d="M34 11l1.2 2.8L38 15l-2.8 1.2L34 19l-1.2-2.8L30 15l2.8-1.2L34 11z"
                      fill="#F59E0B"
                    />
                    <path
                      d="M39 20l.9 2.1L42 23l-2.1.9L39 26l-.9-2.1L36 23l2.1-.9L39 20z"
                      fill="#6366F1"
                    />
                  </svg>
                )}
              </div>
            )}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#7E7991]">
                {formatReadableDate(today)}
              </p>
              <h1 className="font-pixel text-lg sm:text-2xl text-[#514D60] mt-1">
                {greeting.text}, {greetingName}!
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/80 text-xs font-bold text-[#514D60]">
                  {kanhaMode ? (
                    <PixelStar className="w-3.5 h-3.5" />
                  ) : (
                    <Star className="w-3.5 h-3.5 text-[#E5B84B]" />
                  )}
                  Lvl {gamification.level} · {gamification.totalXP} XP
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F8EDC9]/90 text-xs font-bold text-[#6E5B24]">
                  <Flame className="w-3.5 h-3.5 text-[#D98B3A]" />
                  {gamification.currentStreak} day streak
                </span>
              </div>
            </div>
          </div>

          {/* Quick Progress & Add Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 shrink-0">
            <div className="bg-white/85 rounded-3xl p-3 px-4 flex items-center gap-4 border border-white shrink-0">
              <CircularProgress percent={summary.completionPercent} size={88} stroke={9} label="Today" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <div>
                  <span className="text-[#7E7991] block">Done</span>
                  <strong className="text-sm text-[#4A8B68]">{summary.completedCount}</strong>
                </div>
                <div>
                  <span className="text-[#7E7991] block">Pending</span>
                  <strong className="text-sm text-[#6E5EC2]">{summary.pendingCount}</strong>
                </div>
                <div>
                  <span className="text-[#7E7991] block">Missed</span>
                  <strong className="text-sm text-[#B85A7C]">{summary.missedCount}</strong>
                </div>
                <div>
                  <span className="text-[#7E7991] block">Skipped</span>
                  <strong className="text-sm text-[#9A7B2C]">{summary.skippedCount}</strong>
                </div>
              </div>
            </div>

            <div className="flex sm:flex-col gap-2">
              <button
                onClick={onOpenNewHabit}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#B4A7EE] hover:bg-[#A090E6] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" /> New Habit
              </button>
              <button
                onClick={onOpenNewExtraTask}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#D9EAF7]/50 text-[#514D60] border border-[#DCE8F3] text-xs font-bold shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" /> Extra Task
              </button>
            </div>
          </div>
        </div>

        {/* Daily Quotation */}
        {data.profile.showMotivationalQuotes && (
          <div className="mt-4 rounded-2xl bg-white/80 border border-[#E7E2F7] px-4 py-3 flex items-center gap-3">
            {kanhaMode ? (
              <img
                src={KANHA_IMAGES.youveGotThis}
                alt="Daily Sakhi Quote"
                className="w-16 h-16 object-contain shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-[#F8EDC9]/75 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#B48A2C]" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7E6BC4] block">
                {kanhaMode ? "Today's Sakhi Quote" : "Today's Cozy Quote"}
              </span>
              <p className="font-pixel text-lg text-[#514D60] leading-snug">
                “{getDailySakhiQuote(today, kanhaMode)}”
              </p>
            </div>
          </div>
        )}

        {/* All Done Celebration */}
        {allDone && (
          <div className="mt-4 rounded-2xl bg-[#D9EFE3]/85 border border-[#A5DEC0] px-4 py-3 flex items-center gap-3 animate-pop">
            <Sparkles className="w-5 h-5 text-[#4A8B68] shrink-0" />
            <p className="text-xs sm:text-sm font-bold text-[#356A4E]">
              Yay! You completed 100% of today&apos;s quests! Bonus +50 XP unlocked!
            </p>
          </div>
        )}
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Columns: Tasks */}
        <div className="xl:col-span-2 space-y-6">
          {/* Today's Recurring Habits */}
          <section className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Repeat className="w-4 h-4 text-[#7E6BC4]" />
                <h2 className="font-pixel text-sm text-[#514D60]">
                  Today&apos;s Recurring Habits ({summary.habits.length})
                </h2>
              </div>
              <button
                onClick={onOpenNewHabit}
                className="text-xs font-bold text-[#7E6BC4] hover:underline"
              >
                + Add Habit
              </button>
            </div>

            {summary.habits.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF8FF] border border-dashed border-[#DCD6F7] p-6 text-center">
                {kanhaMode ? (
                  <img
                    src={KANHA_IMAGES.basket}
                    alt="Empty habits"
                    className="w-20 h-20 object-contain mx-auto mb-2"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-[#DCD6F7]/40 flex items-center justify-center mx-auto mb-2">
                    <Target className="w-7 h-7 text-[#7E6BC4]" />
                  </div>
                )}
                <p className="font-pixel text-xs text-[#514D60]">No habits scheduled for today</p>
                <p className="text-xs text-[#7E7991] mt-1 max-w-sm mx-auto">
                  Add your own daily habits (like studying, coding, or drinking water), or try our cozy starter pack.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    onClick={onOpenNewHabit}
                    className="px-4 py-2 rounded-2xl bg-[#B4A7EE] text-white text-xs font-bold hover:bg-[#A090E6]"
                  >
                    Create First Habit
                  </button>
                  {data.habits.length === 0 && (
                    <button
                      onClick={loadStarterPack}
                      className="px-4 py-2 rounded-2xl bg-[#D9EFE3] text-[#356A4E] text-xs font-bold hover:bg-[#C6E8D5]"
                    >
                      Load Starter Habits
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {[...summary.habits]
                  .sort(
                    (a, b) =>
                      (PRIORITY_ORDER[a.habit.priority] ?? 3) -
                      (PRIORITY_ORDER[b.habit.priority] ?? 3)
                  )
                  .map(({ habit, status, log }) => (
                  <TaskItemRow
                    key={habit.id}
                    title={habit.name}
                    subtitle={[habit.target, habit.description].filter(Boolean).join(' · ')}
                    category={habit.category}
                    priority={habit.priority}
                    status={status}
                    timeLabel={habit.preferredTime}
                    tintColor={habit.color}
                    missedReasonTag={log?.missedReasonTag}
                    missedReasonText={log?.missedReasonText}
                    onComplete={() => setHabitStatus(habit.id, today, 'completed')}
                    onMarkMissed={() =>
                      onOpenMissedModal({
                        kind: 'habit',
                        id: habit.id,
                        dateKey: today,
                        title: habit.name,
                        initialTag: log?.missedReasonTag,
                        initialText: log?.missedReasonText,
                      })
                    }
                    onSkip={() => setHabitStatus(habit.id, today, 'skipped')}
                    onResetPending={() => setHabitStatus(habit.id, today, 'pending')}
                    onEditReason={() =>
                      onOpenMissedModal({
                        kind: 'habit',
                        id: habit.id,
                        dateKey: today,
                        title: habit.name,
                        initialTag: log?.missedReasonTag,
                        initialText: log?.missedReasonText,
                      })
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* Today's Extra Tasks + Overdue */}
          <section className="rounded-3xl bg-white border border-[#DCE8F3] p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#5A8FBC]" />
                <h2 className="font-pixel text-sm text-[#514D60]">
                  Today&apos;s Extra Tasks ({summary.extraTasks.length + overdueTasks.length})
                </h2>
              </div>
              <button
                onClick={onOpenNewExtraTask}
                className="text-xs font-bold text-[#5A8FBC] hover:underline"
              >
                + Add Extra Task
              </button>
            </div>

            {summary.extraTasks.length === 0 && overdueTasks.length === 0 ? (
              <div className="rounded-2xl bg-[#F7FBFF] border border-dashed border-[#D9EAF7] p-5 flex items-center gap-4">
                {kanhaMode ? (
                  <img
                    src={KANHA_IMAGES.daisy}
                    alt="Kanha daisy"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-[#D9EAF7]/70 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-[#5A8FBC]" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-[#514D60]">No extra tasks for today</p>
                  <p className="text-xs text-[#7E7991] mt-0.5">
                    Add one-time assignments, meetings, or milestones for any specific date.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {overdueTasks.map((t) => (
                  <TaskItemRow
                    key={t.id}
                    title={t.title}
                    subtitle={t.description}
                    category={t.category}
                    priority={t.priority}
                    status={t.status}
                    timeLabel={t.deadline}
                    badgeText={`Overdue · ${formatShortDate(t.date)}`}
                    tintColor="#F6DCE8"
                    onComplete={() => setExtraTaskStatus(t.id, 'completed')}
                    onMarkMissed={() =>
                      onOpenMissedModal({
                        kind: 'extra',
                        id: t.id,
                        dateKey: t.date,
                        title: t.title,
                        initialTag: t.missedReasonTag,
                        initialText: t.missedReasonText,
                      })
                    }
                    onSkip={() => setExtraTaskStatus(t.id, 'skipped')}
                    onResetPending={() => setExtraTaskStatus(t.id, 'pending')}
                  />
                ))}
                {summary.extraTasks.map((t) => (
                  <TaskItemRow
                    key={t.id}
                    title={t.title}
                    subtitle={t.description}
                    category={t.category}
                    priority={t.priority}
                    status={t.status}
                    timeLabel={t.deadline}
                    tintColor="#D9EAF7"
                    missedReasonTag={t.missedReasonTag}
                    missedReasonText={t.missedReasonText}
                    onComplete={() => setExtraTaskStatus(t.id, 'completed')}
                    onMarkMissed={() =>
                      onOpenMissedModal({
                        kind: 'extra',
                        id: t.id,
                        dateKey: t.date,
                        title: t.title,
                        initialTag: t.missedReasonTag,
                        initialText: t.missedReasonText,
                      })
                    }
                    onSkip={() => setExtraTaskStatus(t.id, 'skipped')}
                    onResetPending={() => setExtraTaskStatus(t.id, 'pending')}
                    onEditReason={() =>
                      onOpenMissedModal({
                        kind: 'extra',
                        id: t.id,
                        dateKey: t.date,
                        title: t.title,
                        initialTag: t.missedReasonTag,
                        initialText: t.missedReasonText,
                      })
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Companion (Kanha Mode only), Challenge, Timer, Mood & Notes */}
        <div className="space-y-5">
          {kanhaMode && (
            <KanhaCompanion
              companionName={data.profile.companionName}
              kanhaMode={kanhaMode}
              completionPercent={summary.completionPercent}
              totalCount={summary.totalCount}
              completedCount={summary.completedCount}
              streak={gamification.currentStreak}
            />
          )}

          {/* Daily Challenge */}
          <div
            className={`rounded-3xl border p-5 shadow-xs transition-all ${
              reflection.challengeCompleted
                ? 'bg-gradient-to-br from-[#D9EFE3]/75 to-[#F8EDC9]/70 border-[#9BD7B7]'
                : 'bg-[#FFF9E6] border-[#F0DF9F]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-pixel text-[#7A6121]">
                <Trophy className="w-4 h-4 text-[#D9A738]" />
                Daily Side Quest
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title="Shuffle another quest"
                  onClick={() => {
                    const idx = DAILY_CHALLENGES.findIndex((c) => c.id === activeChallenge.id);
                    const next = DAILY_CHALLENGES[(idx + 1) % DAILY_CHALLENGES.length];
                    updateReflection(today, {
                      challengeId: next.id,
                      customChallengeTitle: '',
                      challengeCompleted: false,
                    });
                    setChallengeDraft(next.title);
                  }}
                  className="p-1.5 rounded-xl bg-white/80 hover:bg-white text-[#7A6121] transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Write your own quest"
                  onClick={() => {
                    setChallengeDraft(challengeText);
                    setEditingChallenge((v) => !v);
                  }}
                  className="p-1.5 rounded-xl bg-white/80 hover:bg-white text-[#7A6121] transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-[11px] font-bold text-[#7A6121]">
                  +{activeChallenge.xp} XP
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              {kanhaMode ? (
                <img
                  src={
                    reflection.challengeCompleted
                      ? KANHA_IMAGES.eatingMakhan
                      : KANHA_IMAGES.potReach
                  }
                  alt="Kanha side quest"
                  className="w-16 h-16 object-contain shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-white/85 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-[#D9A738]" />
                </div>
              )}
              {editingChallenge ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateReflection(today, {
                      customChallengeTitle: challengeDraft.trim() || activeChallenge.title,
                    });
                    setEditingChallenge(false);
                  }}
                  className="flex-1 flex gap-1.5"
                >
                  <input
                    type="text"
                    value={challengeDraft}
                    onChange={(e) => setChallengeDraft(e.target.value)}
                    placeholder="Write your own side quest..."
                    className="flex-1 rounded-xl border border-[#EAD794] bg-white px-2.5 py-1.5 text-xs text-[#514D60] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 rounded-xl bg-[#D9A738] text-white text-xs font-bold"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <p className="text-sm font-bold text-[#514D60] leading-snug">{challengeText}</p>
              )}
            </div>

            <button
              onClick={() =>
                updateReflection(today, {
                  challengeId: activeChallenge.id,
                  challengeCompleted: !reflection.challengeCompleted,
                })
              }
              className={`mt-3.5 w-full py-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                reflection.challengeCompleted
                  ? 'bg-[#9BD7B7] text-[#28563D]'
                  : 'bg-white hover:bg-[#F8EDC9] text-[#514D60] border border-[#EAD794]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {reflection.challengeCompleted ? 'Side Quest Complete! (+40 XP)' : 'Complete Side Quest'}
            </button>
          </div>

          <FocusTimerCard defaultMinutes={data.profile.pomodoroMinutes} kanhaMode={kanhaMode} />

          {/* Mood & Daily Journal */}
          <div className="rounded-3xl bg-white border border-[#F6DCE8] p-5 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              {kanhaMode ? (
                <img
                  src={KANHA_IMAGES.stillHere}
                  alt="Kanha reflection"
                  className="w-14 h-14 object-contain"
                />
              ) : (
                <div className="w-11 h-11 rounded-2xl bg-[#F6DCE8]/60 flex items-center justify-center shrink-0">
                  <PixelHeart className="w-6 h-6" />
                </div>
              )}
              <div>
                <h3 className="font-pixel text-xs text-[#514D60]">Mood &amp; Daily Notes</h3>
                <p className="text-[11px] text-[#7E7991]">How are you feeling today?</p>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5 mb-3">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => updateReflection(today, { mood: m.id })}
                  title={m.label}
                  className={`flex-1 py-1.5 rounded-xl text-center transition-all border ${
                    reflection.mood === m.id
                      ? 'bg-[#F6DCE8] border-[#DFAAC2] scale-105'
                      : 'bg-[#FAF8FC] border-transparent hover:bg-[#F6DCE8]/40'
                  }`}
                >
                  <span className="text-base block">{m.emoji}</span>
                  <span className="text-[9px] font-bold text-[#6B667C]">{m.label}</span>
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onBlur={() => updateReflection(today, { note: noteDraft })}
              placeholder="Write a cozy note, win, or reflection for today..."
              className="w-full rounded-2xl border border-[#F1DCE6] bg-[#FFFDF8] px-3 py-2 text-xs text-[#514D60] placeholder-[#A8A3BA] focus:outline-none focus:ring-2 focus:ring-[#F6DCE8]"
            />
            <div className="mt-2 flex justify-end">
              <button
                onClick={() => updateReflection(today, { note: noteDraft })}
                className="px-3 py-1 rounded-xl bg-[#F6DCE8] hover:bg-[#ECC8D9] text-[11px] font-bold text-[#514D60]"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
