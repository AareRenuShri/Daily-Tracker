import React, { useMemo, useState } from 'react';
import { Clock, Edit2, Plus, Repeat, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Habit } from '../types';
import { CATEGORIES, CATEGORY_KANHA_MAP, KANHA_IMAGES } from '../data/kanhaAssets';
import { WEEKDAY_LABELS } from '../utils/dateUtils';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PixelFlower, PixelSprout } from '../components/PixelDecorations';

interface HabitsPageProps {
  onOpenNewHabit: () => void;
  onEditHabit: (habit: Habit) => void;
}

export function HabitsPage({ onOpenNewHabit, onEditHabit }: HabitsPageProps) {
  const { data, archiveHabit, loadStarterPack } = useApp();
  const kanhaMode = Boolean(data.profile.kanhaMode);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [confirmTarget, setConfirmTarget] = useState<Habit | null>(null);

  const activeHabits = useMemo(
    () =>
      data.habits.filter(
        (h) => !h.archivedAt && (categoryFilter === 'All' || h.category === categoryFilter)
      ),
    [data.habits, categoryFilter]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className={`rounded-3xl border border-[#D4E9DF] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 ${
          kanhaMode ? 'bg-gradient-to-r from-[#D9EFE3]/70 to-[#DCD6F7]/60' : 'bg-[#E6F4EC]'
        }`}
      >
        <div className="flex items-center gap-4">
          {kanhaMode ? (
            <img
              src={CATEGORY_KANHA_MAP[categoryFilter] || KANHA_IMAGES.flowers}
              alt={categoryFilter}
              className="w-24 h-24 object-contain rounded-2xl shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-white/85 flex items-center justify-center shrink-0">
              <Repeat className="w-8 h-8 text-[#4A8B68]" />
            </div>
          )}
          <div>
            <h1 className="font-pixel text-xl sm:text-2xl text-[#514D60]">My Recurring Habits &amp; Rituals</h1>
            <p className="text-xs sm:text-sm text-[#6B667C] mt-0.5">
              Daily tasks stay constant every day automatically. You can also schedule weekly or monthly rituals!
            </p>
          </div>
        </div>

        <button
          onClick={onOpenNewHabit}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#B4A7EE] hover:bg-[#A090E6] text-white text-xs font-bold shadow-xs"
        >
          <Plus className="w-4 h-4" /> Add New Habit
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors border ${
              categoryFilter === cat
                ? 'bg-[#DCD6F7] border-[#A79AE5] text-[#514D60]'
                : 'bg-white border-[#ECE8F6] text-[#7E7991] hover:bg-[#F5F2FC]'
            }`}
          >
            {kanhaMode && (
              <img
                src={CATEGORY_KANHA_MAP[cat] || KANHA_IMAGES.flowers}
                alt=""
                className="w-5 h-5 object-contain rounded-md"
              />
            )}
            {cat}
          </button>
        ))}
      </div>

      {/* Habits Grid */}
      {activeHabits.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E7E2F7] p-10 text-center">
          {kanhaMode ? (
            <img
              src={KANHA_IMAGES.beanie}
              alt="Cozy Kanha"
              className="w-24 h-24 object-contain mx-auto mb-3"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-[#D9EFE3]/60 flex items-center justify-center mx-auto mb-3">
              <Repeat className="w-7 h-7 text-[#4A8B68]" />
            </div>
          )}
          <h3 className="font-pixel text-sm text-[#514D60]">No habits here yet</h3>
          <p className="text-xs text-[#7E7991] mt-1 max-w-md mx-auto">
            Build your daily routine with custom habits, or load our starter pack to begin right away.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              onClick={onOpenNewHabit}
              className="px-4 py-2.5 rounded-2xl bg-[#B4A7EE] text-white text-xs font-bold hover:bg-[#A090E6]"
            >
              Create Habit
            </button>
            {data.habits.length === 0 && (
              <button
                onClick={loadStarterPack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#D9EFE3] text-[#356A4E] text-xs font-bold hover:bg-[#C6E8D5]"
              >
                <Sparkles className="w-3.5 h-3.5" /> Load Starter Pack
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeHabits.map((h) => (
            <div
              key={h.id}
              className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs flex flex-col justify-between gap-4"
              style={{ borderTopWidth: '6px', borderTopColor: h.color }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-base font-extrabold text-[#514D60]">{h.name}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold capitalize bg-[#D9EAF7] text-[#3F6A8E]">
                        {h.frequency ?? 'daily'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3F0FA] text-[#6B667C]">
                        {h.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold capitalize bg-[#F8EDC9] text-[#6E5B24]">
                        {h.priority}
                      </span>
                    </div>
                    {h.description && (
                      <p className="text-xs text-[#7E7991] mt-1">{h.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditHabit(h)}
                      className="p-2 rounded-xl hover:bg-[#DCD6F7]/40 text-[#6B667C]"
                      title="Edit habit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setConfirmTarget(h)}
                      className="p-2 rounded-xl hover:bg-[#F6DCE8]/60 text-[#B85A7C]"
                      title="Delete habit"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#6B667C]">
                  {h.target && (
                    <span className="px-2.5 py-1 rounded-xl bg-[#FAF8FF] border border-[#ECE8F6] font-semibold">
                      Target: {h.target}
                    </span>
                  )}
                  {h.preferredTime && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FAF8FF] border border-[#ECE8F6] font-semibold">
                      <Clock className="w-3.5 h-3.5" /> {h.preferredTime}
                    </span>
                  )}
                </div>
              </div>

              {(h.frequency ?? 'daily') === 'monthly' ? (
                <div className="px-3 py-1.5 rounded-xl bg-[#DCD6F7]/45 text-xs font-bold text-[#514D60] text-center">
                  Repeats monthly on Day {h.monthlyDay ?? 1}
                </div>
              ) : (
                <div className="flex gap-1.5">
                  {WEEKDAY_LABELS.map((lbl, idx) => {
                    const active = h.daysOfWeek.includes(idx);
                    return (
                      <span
                        key={lbl}
                        className={`flex-1 text-center py-1 rounded-xl text-[10px] font-bold ${
                          active
                            ? 'bg-[#DCD6F7]/80 text-[#514D60]'
                            : 'bg-[#F7F5FA] text-[#B5B0C4]'
                        }`}
                      >
                        {lbl}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Delete Habit?"
        message={`"${confirmTarget?.name}" will be removed from future days, while your past completion history and XP remain safely preserved.`}
        confirmLabel="Remove Habit"
        onConfirm={() => {
          if (confirmTarget) archiveHabit(confirmTarget.id);
          setConfirmTarget(null);
        }}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
