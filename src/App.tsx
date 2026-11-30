import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  Home,
  Repeat,
  Settings,
  Trophy,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ExtraTask, Habit, PageId } from './types';
import { getLevelNickname, KANHA_IMAGES } from './data/kanhaAssets';
import { HomePage } from './pages/HomePage';
import { HabitsPage } from './pages/HabitsPage';
import { TasksPage } from './pages/TasksPage';
import { CalendarPage } from './pages/CalendarPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HabitFormModal } from './components/HabitFormModal';
import { ExtraTaskFormModal } from './components/ExtraTaskFormModal';
import { MissedReasonModal } from './components/MissedReasonModal';
import { PixelAvatarIcon, PixelCloud, PixelPeacockFeather, PixelSprout, PixelStar } from './components/PixelDecorations';

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'habits', label: 'My Habits', icon: Repeat },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function AppShell() {
  const {
    data,
    gamification,
    addHabit,
    updateHabit,
    addExtraTask,
    updateExtraTask,
    setHabitStatus,
    setExtraTaskStatus,
    updateProfile,
  } = useApp();

  const kanhaMode = Boolean(data.profile.kanhaMode);
  const theme = data.profile.theme ?? 'light';
  const isDark = theme === 'dark';
  const isPeacock = kanhaMode && theme === 'peacock';
  const [logoTaps, setLogoTaps] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('peacock', isPeacock);
    document.documentElement.classList.toggle('kanha-mode', kanhaMode);
  }, [isDark, isPeacock, kanhaMode]);

  const handleSecretLogoTap = () => {
    const next = logoTaps + 1;
    if (next >= 5) {
      const nextMode = !kanhaMode;
      updateProfile({
        kanhaMode: nextMode,
        theme: nextMode ? theme : theme === 'peacock' ? 'light' : theme,
      });
      setLogoTaps(0);
    } else {
      setLogoTaps(next);
    }
  };

  const [page, setPage] = useState<PageId>('home');
  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [extraModalOpen, setExtraModalOpen] = useState(false);
  const [extraDefaultDate, setExtraDefaultDate] = useState<string | undefined>(undefined);
  const [editingExtra, setEditingExtra] = useState<ExtraTask | null>(null);

  const [missedTarget, setMissedTarget] = useState<{
    kind: 'habit' | 'extra';
    id: string;
    dateKey: string;
    title: string;
    initialTag?: string;
    initialText?: string;
  } | null>(null);

  return (
    <div className="min-h-screen bg-[#FFFDF8] text-[#514D60] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#EFEBF9] bg-[#FAF8FF] p-5 justify-between sticky top-0 h-screen">
        <div>
          <div className="flex items-center gap-3 px-2 mb-3">
            <button
              type="button"
              onClick={handleSecretLogoTap}
              className="w-11 h-11 rounded-2xl bg-[#DCD6F7]/50 p-1 flex items-center justify-center shrink-0 cursor-default focus:outline-none"
              aria-label="App Emblem"
            >
              {(data.profile.avatar || '').includes('images/') ? (
                <img
                  src={
                    kanhaMode
                      ? data.profile.avatar || KANHA_IMAGES.crawlingHappy
                      : (data.profile.avatar || '').includes('kanha')
                      ? 'images/pixel/pixel-shark-cat.png'
                      : data.profile.avatar
                  }
                  alt="Quest Emblem"
                  className="w-9 h-9 object-contain rounded-xl"
                />
              ) : (
                <PixelAvatarIcon id={data.profile.avatar} className="w-9 h-9" />
              )}
            </button>
            <div>
              <div className="font-pixel text-base text-[#514D60] leading-tight">
                {kanhaMode ? 'Kanha Quest' : 'Cozy Quest'}
              </div>
              <div className="text-[11px] font-semibold text-[#7E7991] flex items-center gap-1">
                <PixelCloud className="w-4 h-2.5" /> {data.profile.title || 'Cozy Planner'}
              </div>
            </div>
          </div>

          {/* Tiny Level & Nickname badge under Title */}
          <div className="mb-4 px-3 py-2 rounded-2xl bg-white/85 border border-[#E7E2F7]">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="inline-flex items-center gap-1">
                {kanhaMode ? (
                  <PixelPeacockFeather className="w-4 h-4" />
                ) : (
                  <PixelStar className="w-3.5 h-3.5" />
                )}
                <span>Lvl {gamification.level}</span>
                <span className="text-[#2A9D8F] truncate max-w-[96px]">
                  · {getLevelNickname(gamification.level, kanhaMode)}
                </span>
              </span>
              <span className="text-[#7E7991]">{gamification.totalXP} XP</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-[#F1EEF9] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2A9D8F] via-[#56B4D3] to-[#B4A7EE] transition-all duration-500"
                style={{ width: `${gamification.levelProgressPercent}%` }}
              />
            </div>
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                    active
                      ? 'bg-[#DCD6F7] text-[#514D60] shadow-xs'
                      : 'text-[#7E7991] hover:bg-[#EFEBF9]/70 hover:text-[#514D60]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Card: Portrait in Kanha Mode, Pixel Garden in Pixel Mode */}
        <div className="mt-4">
          {kanhaMode ? (
            <div
              className={`rounded-2xl overflow-hidden border-2 shadow-xs ${
                isPeacock
                  ? 'border-[#2DD4BF]/80'
                  : isDark
                  ? 'border-[#2A9D8F]/50'
                  : 'border-[#E9C46A]/65'
              }`}
            >
              <img
                src="images/near_profile.jpg"
                alt="Divine Krishna"
                className="w-full h-auto object-contain block"
              />
            </div>
          ) : (
            <div className="rounded-2xl bg-white/80 border border-[#E7E2F7] p-3 text-center">
              <img
                src="images/pixel/pixel-ghost-cat.png"
                alt="Cozy Quest Mascot"
                className="w-20 h-20 object-contain mx-auto mb-1"
              />
              <p className="text-[11px] font-bold text-[#6B667C]">
                Level up your daily quests!
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#FFFDF8]/95 backdrop-blur-xs border-b border-[#EFEBF9] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSecretLogoTap}
            className="w-8 h-8 rounded-xl bg-[#DCD6F7]/50 p-0.5 flex items-center justify-center cursor-default focus:outline-none"
            aria-label="App Emblem"
          >
            {(data.profile.avatar || '').includes('images/') ? (
              <img
                src={
                  kanhaMode
                    ? data.profile.avatar || KANHA_IMAGES.crawlingHappy
                    : (data.profile.avatar || '').includes('kanha')
                    ? 'images/pixel/pixel-shark-cat.png'
                    : data.profile.avatar
                }
                alt="Quest Emblem"
                className="w-7 h-7 object-contain rounded-lg"
              />
            ) : (
              <PixelAvatarIcon id={data.profile.avatar} className="w-7 h-7" />
            )}
          </button>
          <span className="font-pixel text-sm text-[#514D60]">
            {kanhaMode ? 'Kanha Quest' : 'Cozy Quest'}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D9EFE3] text-[11px] font-bold text-[#2B5D4A]">
          {kanhaMode ? (
            <PixelPeacockFeather className="w-4 h-4" />
          ) : (
            <PixelStar className="w-3.5 h-3.5" />
          )}{' '}
          Lvl {gamification.level} · {gamification.totalXP} XP
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-6xl w-full mx-auto">
        {page === 'home' && (
          <HomePage
            onOpenNewHabit={() => {
              setEditingHabit(null);
              setHabitModalOpen(true);
            }}
            onOpenNewExtraTask={() => {
              setEditingExtra(null);
              setExtraDefaultDate(undefined);
              setExtraModalOpen(true);
            }}
            onOpenMissedModal={(t) => setMissedTarget(t)}
          />
        )}

        {page === 'habits' && (
          <HabitsPage
            onOpenNewHabit={() => {
              setEditingHabit(null);
              setHabitModalOpen(true);
            }}
            onEditHabit={(h) => {
              setEditingHabit(h);
              setHabitModalOpen(true);
            }}
          />
        )}

        {page === 'tasks' && (
          <TasksPage
            onOpenNewExtraTask={() => {
              setEditingExtra(null);
              setExtraDefaultDate(undefined);
              setExtraModalOpen(true);
            }}
            onEditExtraTask={(t) => {
              setEditingExtra(t);
              setExtraModalOpen(true);
            }}
            onOpenMissedModal={(t) => setMissedTarget(t)}
          />
        )}

        {page === 'calendar' && (
          <CalendarPage
            onOpenNewExtraTaskForDate={(dk) => {
              setEditingExtra(null);
              setExtraDefaultDate(dk);
              setExtraModalOpen(true);
            }}
            onOpenNewHabit={() => {
              setEditingHabit(null);
              setHabitModalOpen(true);
            }}
            onOpenMissedModal={(t) => setMissedTarget(t)}
          />
        )}

        {page === 'analytics' && <AnalyticsPage />}
        {page === 'achievements' && <AchievementsPage />}
        {page === 'settings' && <SettingsPage />}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFDF8]/95 backdrop-blur-xs border-t border-[#EFEBF9] flex justify-around py-1.5 px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition-colors ${
                active ? 'text-[#6E5EC2] bg-[#DCD6F7]/45' : 'text-[#8B869E]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[52px]">{item.label.replace('My ', '')}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <HabitFormModal
        open={habitModalOpen}
        editingHabit={editingHabit}
        onSave={(habitData) => {
          if (editingHabit) {
            updateHabit(editingHabit.id, habitData);
          } else {
            addHabit(habitData);
          }
        }}
        onClose={() => {
          setHabitModalOpen(false);
          setEditingHabit(null);
        }}
      />

      <ExtraTaskFormModal
        open={extraModalOpen}
        defaultDate={extraDefaultDate}
        editingTask={editingExtra}
        onSave={(taskData) => {
          if (editingExtra) {
            updateExtraTask(editingExtra.id, taskData);
          } else {
            addExtraTask(taskData);
          }
        }}
        onClose={() => {
          setExtraModalOpen(false);
          setEditingExtra(null);
        }}
      />

      <MissedReasonModal
        open={Boolean(missedTarget)}
        taskTitle={missedTarget?.title || ''}
        initialTag={missedTarget?.initialTag}
        initialText={missedTarget?.initialText}
        onSave={(tag, text) => {
          if (!missedTarget) return;
          if (missedTarget.kind === 'habit') {
            setHabitStatus(missedTarget.id, missedTarget.dateKey, 'missed', tag, text);
          } else {
            setExtraTaskStatus(missedTarget.id, 'missed', tag, text);
          }
          setMissedTarget(null);
        }}
        onClose={() => setMissedTarget(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
