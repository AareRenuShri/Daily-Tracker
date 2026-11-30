import React, { useMemo, useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { AppData, Habit, TaskStatus } from '../types';
import { isHabitScheduledOnDate } from '../utils/analytics';
import { formatShortDate, getLastNDays, getTodayKey, getWeekDates } from '../utils/dateUtils';
import { KANHA_IMAGES } from '../data/kanhaAssets';

interface CellDetail {
  habit: Habit;
  dateKey: string;
  status: TaskStatus | 'unscheduled';
  reasonTag?: string;
  reasonText?: string;
}

const STATUS_CELL_STYLES: Record<TaskStatus | 'unscheduled', { bg: string; label: string }> = {
  completed: { bg: '#A5DEC0', label: 'Completed' },
  missed: { bg: '#F2B8CE', label: 'Missed' },
  skipped: { bg: '#F8E3A3', label: 'Skipped' },
  pending: { bg: '#DFD8F7', label: 'Pending' },
  unscheduled: { bg: '#F7F5FC', label: 'Not scheduled' },
};

export function HabitGrid({ data }: { data: AppData }) {
  const [rangeMode, setRangeMode] = useState<'week' | 'month'>('week');
  const [selectedCell, setSelectedCell] = useState<CellDetail | null>(null);
  const today = getTodayKey();

  const dateKeys = useMemo(() => {
    if (rangeMode === 'week') {
      return getWeekDates(today);
    }
    return getLastNDays(today, 30);
  }, [rangeMode, today]);

  const activeHabits = useMemo(
    () => data.habits.filter((h) => !h.archivedAt),
    [data.habits]
  );

  if (activeHabits.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-[#E7E2F7] p-8 text-center">
        {data.profile.kanhaMode ? (
          <img
            src={KANHA_IMAGES.flowers}
            alt="Kanha flowers"
            className="w-20 h-20 object-contain mx-auto mb-3"
          />
        ) : (
          <div className="w-12 h-12 rounded-2xl bg-[#F4F0FD] border border-[#E5DFF7] flex items-center justify-center mx-auto mb-3">
            <LayoutGrid className="w-6 h-6 text-[#6F5BBF]" />
          </div>
        )}
        <p className="font-pixel text-sm text-[#514D60]">No habits to plot yet</p>
        <p className="text-xs text-[#7E7991] mt-1">
          Create recurring habits in “My Habits” to light up your cozy contribution grid!
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-pixel text-sm text-[#514D60]">Habit Contribution Grid</h3>
          <p className="text-xs text-[#7E7991]">Click any cell to inspect status &amp; missed reasons</p>
        </div>

        <div className="inline-flex rounded-2xl bg-[#F5F2FC] p-1">
          <button
            onClick={() => setRangeMode('week')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              rangeMode === 'week' ? 'bg-white text-[#514D60] shadow-xs' : 'text-[#7E7991]'
            }`}
          >
            Weekly (7d)
          </button>
          <button
            onClick={() => setRangeMode('month')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              rangeMode === 'month' ? 'bg-white text-[#514D60] shadow-xs' : 'text-[#7E7991]'
            }`}
          >
            Monthly (30d)
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-4 text-[11px] font-semibold text-[#6B667C]">
        {(['completed', 'pending', 'skipped', 'missed', 'unscheduled'] as const).map((k) => (
          <div key={k} className="flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 rounded-md border border-black/5"
              style={{ backgroundColor: STATUS_CELL_STYLES[k].bg }}
            />
            <span>{STATUS_CELL_STYLES[k].label}</span>
          </div>
        ))}
      </div>

      {/* Scrollable Grid */}
      <div className="overflow-x-auto pb-2">
        <table className="w-full border-collapse min-w-[520px]">
          <thead>
            <tr>
              <th className="text-left text-xs font-bold text-[#7E7991] pb-2 pr-3 w-44">Habit</th>
              {dateKeys.map((dk) => (
                <th
                  key={dk}
                  className="text-center text-[10px] font-bold text-[#7E7991] pb-2 px-0.5"
                >
                  {rangeMode === 'week' ? formatShortDate(dk) : dk.slice(8)}
                </th>
              ))}
              <th className="text-right text-xs font-bold text-[#7E7991] pb-2 pl-3">Rate</th>
            </tr>
          </thead>
          <tbody>
            {activeHabits.map((habit) => {
              let scheduled = 0;
              let completed = 0;
              return (
                <tr key={habit.id} className="border-t border-[#F4F1FA]">
                  <td className="py-2 pr-3 text-xs font-bold text-[#514D60] truncate max-w-[170px]">
                    {habit.name}
                  </td>
                  {dateKeys.map((dk) => {
                    const log = data.habitLogs[`${dk}::${habit.id}`];
                    const isSched = isHabitScheduledOnDate(habit, dk) || Boolean(log);
                    const status: TaskStatus | 'unscheduled' = isSched
                      ? log?.status ?? 'pending'
                      : 'unscheduled';

                    if (isSched) scheduled++;
                    if (status === 'completed') completed++;

                    return (
                      <td key={dk} className="py-1.5 px-0.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCell({
                              habit,
                              dateKey: dk,
                              status,
                              reasonTag: log?.missedReasonTag,
                              reasonText: log?.missedReasonText,
                            })
                          }
                          title={`${habit.name} · ${formatShortDate(dk)}: ${STATUS_CELL_STYLES[status].label}`}
                          className={`mx-auto block rounded-lg transition-transform hover:scale-115 border border-black/5 ${
                            rangeMode === 'week' ? 'w-8 h-8' : 'w-5 h-5'
                          }`}
                          style={{ backgroundColor: STATUS_CELL_STYLES[status].bg }}
                        />
                      </td>
                    );
                  })}
                  <td className="py-2 pl-3 text-right text-xs font-extrabold text-[#514D60]">
                    {scheduled === 0 ? '—' : `${Math.round((completed / scheduled) * 100)}%`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Selected Cell Detail */}
      {selectedCell && (
        <div className="mt-4 rounded-2xl bg-[#FAF8FF] border border-[#E5DFF7] p-4 flex flex-wrap items-center justify-between gap-3 animate-pop">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: STATUS_CELL_STYLES[selectedCell.status].bg }}
              />
              <span className="text-sm font-extrabold text-[#514D60]">
                {selectedCell.habit.name}
              </span>
              <span className="text-xs text-[#7E7991]">
                · {formatShortDate(selectedCell.dateKey)}
              </span>
            </div>
            <p className="text-xs text-[#6B667C] mt-1">
              Status:{' '}
              <strong className="text-[#514D60]">
                {STATUS_CELL_STYLES[selectedCell.status].label}
              </strong>
              {selectedCell.status === 'missed' && selectedCell.reasonTag && (
                <span>
                  {' '}
                  — Reason: <strong>{selectedCell.reasonTag}</strong>
                  {selectedCell.reasonText ? ` (${selectedCell.reasonText})` : ''}
                </span>
              )}
            </p>
          </div>
          <button
            onClick={() => setSelectedCell(null)}
            className="text-xs font-bold text-[#7E7991] hover:text-[#514D60]"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
