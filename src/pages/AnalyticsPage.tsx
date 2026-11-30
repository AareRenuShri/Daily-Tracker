import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Award, BarChart3, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KANHA_IMAGES } from '../data/kanhaAssets';
import { formatShortDate, getTodayKey, WEEKDAY_LABELS } from '../utils/dateUtils';
import {
  getDaySummary,
  getMonthlyAnalytics,
  getWeeklyComparison,
} from '../utils/analytics';
import {
  DonutChart,
  PastelBarChart,
  PastelTrendChart,
} from '../components/Charts';
import { HabitGrid } from '../components/HabitGrid';
import { PixelStar } from '../components/PixelDecorations';

export function AnalyticsPage() {
  const { data } = useApp();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const today = getTodayKey();
  const now = new Date();

  const daily = useMemo(() => getDaySummary(data, today), [data, today]);
  const weekly = useMemo(() => getWeeklyComparison(data, today), [data, today]);
  const monthly = useMemo(
    () => getMonthlyAnalytics(data, now.getFullYear(), now.getMonth()),
    [data]
  );

  // Missed reason frequency across all logs & extra tasks
  const reasonStats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const log of Object.values(data.habitLogs)) {
      if (log.status === 'missed') {
        const key = log.missedReasonTag || 'Unspecified';
        counts[key] = (counts[key] || 0) + 1;
      }
    }
    for (const t of data.extraTasks) {
      if (t.status === 'missed') {
        const key = t.missedReasonTag || 'Unspecified';
        counts[key] = (counts[key] || 0) + 1;
      }
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [data.habitLogs, data.extraTasks]);

  const weeklyBarData = weekly.current.days.map((d) => ({
    label: WEEKDAY_LABELS[new Date(d.date + 'T00:00:00').getDay()],
    value: d.completionPercent,
    sublabel: `${d.completedCount}/${d.totalCount}`,
  }));

  const monthlyBarData = monthly.stats.days.map((d) => ({
    label: d.date.slice(8),
    value: d.completionPercent,
    sublabel: `${d.completedCount}/${d.totalCount}`,
  }));

  return (
    <div className="space-y-6">
      {/* Header + Period Switcher */}
      <div
        className={`rounded-3xl border border-[#E5DFF7] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 ${
          data.profile.kanhaMode
            ? 'bg-gradient-to-r from-[#DCD6F7]/70 via-[#D9EAF7]/60 to-[#D9EFE3]/70'
            : 'bg-[#EFEBF9]'
        }`}
      >
        <div className="flex items-center gap-4">
          {data.profile.kanhaMode ? (
            <img
              src={KANHA_IMAGES.butterfly}
              alt="Analytics Mascot"
              className="w-24 h-24 object-contain rounded-2xl shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-white/85 flex items-center justify-center shrink-0">
              <BarChart3 className="w-8 h-8 text-[#7E6BC4]" />
            </div>
          )}
          <div>
            <h1 className="font-pixel text-lg sm:text-xl text-[#514D60]">
              Productivity Analytics
            </h1>
            <p className="text-xs sm:text-sm text-[#6B667C] mt-0.5">
              Real-time insights calculated from your actual habit &amp; task history.
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-2xl bg-white/85 p-1 border border-[#E7E2F7]">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                period === p ? 'bg-[#DCD6F7] text-[#514D60]' : 'text-[#7E7991]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Period Specific Summary */}
      {period === 'daily' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
            <h2 className="font-pixel text-sm text-[#514D60] mb-4">Today&apos;s Breakdown</h2>
            <DonutChart
              completed={daily.completedCount}
              pending={daily.pendingCount}
              missed={daily.missedCount}
              skipped={daily.skippedCount}
              centerLabel="Today"
            />
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-[#FAF8FF] p-3">
                <span className="text-[#7E7991] block">Completion Rate</span>
                <strong className="text-lg text-[#514D60]">{daily.completionPercent}%</strong>
              </div>
              <div className="rounded-2xl bg-[#D9EFE3]/45 p-3">
                <span className="text-[#4A7C61] block">Daily Score</span>
                <strong className="text-lg text-[#356A4E]">{daily.productivityScore}/100</strong>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#F6DCE8] p-5 shadow-xs">
            <h2 className="font-pixel text-sm text-[#514D60] mb-3">Today&apos;s Missed Reasons</h2>
            {daily.missedReasons.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#7E7991]">
                No missed tasks recorded today.
              </div>
            ) : (
              <div className="space-y-2.5">
                {daily.missedReasons.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-[#F6DCE8]/30 border border-[#F0D3DF] p-3 text-xs"
                  >
                    <strong className="text-[#514D60] block">{m.title}</strong>
                    <span className="text-[#9A4E6E] font-semibold">
                      {m.tag || 'Other'}
                      {m.text ? ` — ${m.text}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {period === 'weekly' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl bg-white border border-[#E7E2F7] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Weekly Completion</span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-pixel text-2xl text-[#514D60]">
                  {weekly.current.completionPercent}%
                </span>
                <span
                  className={`inline-flex items-center text-xs font-bold ${
                    weekly.diff >= 0 ? 'text-[#4A8B68]' : 'text-[#B85A7C]'
                  }`}
                >
                  {weekly.diff >= 0 ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {Math.abs(weekly.diff)}% vs last wk
                </span>
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-[#D9EFE3] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Completed This Week</span>
              <div className="mt-1 font-pixel text-2xl text-[#4A8B68]">
                {weekly.current.totalCompleted}
              </div>
              <span className="text-[11px] text-[#7E7991]">
                of {weekly.current.totalScheduled} scheduled
              </span>
            </div>

            <div className="rounded-3xl bg-white border border-[#F6DCE8] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Missed This Week</span>
              <div className="mt-1 font-pixel text-2xl text-[#B85A7C]">
                {weekly.current.totalMissed}
              </div>
              <span className="text-[11px] text-[#7E7991]">
                {weekly.current.totalSkipped} skipped
              </span>
            </div>

            <div className="rounded-3xl bg-white border border-[#F8EDC9] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Best Day</span>
              <div className="mt-1 font-pixel text-lg text-[#514D60]">
                {weekly.current.bestDay ? formatShortDate(weekly.current.bestDay.date) : '—'}
              </div>
              <span className="text-[11px] text-[#7E7991]">
                {weekly.current.bestDay
                  ? `${weekly.current.bestDay.completionPercent}% (${weekly.current.habitConsistencyPercent}% habit rate)`
                  : 'Log tasks to see'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-[#7E6BC4]" />
                <h2 className="font-pixel text-sm text-[#514D60]">Daily Completion (This Week)</h2>
              </div>
              <PastelBarChart data={weeklyBarData} />
            </div>

            <div className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-[#5A8FBC]" />
                <h2 className="font-pixel text-sm text-[#514D60]">Weekly Status Split</h2>
              </div>
              <DonutChart
                completed={weekly.current.totalCompleted}
                pending={weekly.current.totalPending}
                missed={weekly.current.totalMissed}
                skipped={weekly.current.totalSkipped}
                centerLabel="Week"
              />
            </div>
          </div>
        </div>
      )}

      {period === 'monthly' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl bg-white border border-[#E7E2F7] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Monthly Completion</span>
              <div className="mt-1 font-pixel text-2xl text-[#514D60]">
                {monthly.stats.completionPercent}%
              </div>
              <span className="text-[11px] text-[#7E7991]">
                {monthly.stats.totalCompleted} completed / {monthly.stats.totalMissed} missed
              </span>
            </div>

            <div className="rounded-3xl bg-white border border-[#D9EFE3] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Most Consistent Habit</span>
              <div className="mt-1 text-sm font-extrabold text-[#356A4E] truncate">
                {monthly.mostConsistent ? monthly.mostConsistent.habit.name : '—'}
              </div>
              <span className="text-[11px] text-[#7E7991]">
                {monthly.mostConsistent ? `${monthly.mostConsistent.rate}% completion` : 'No data'}
              </span>
            </div>

            <div className="rounded-3xl bg-white border border-[#F6DCE8] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Needs Gentle Focus</span>
              <div className="mt-1 text-sm font-extrabold text-[#9A4E6E] truncate">
                {monthly.leastConsistent ? monthly.leastConsistent.habit.name : '—'}
              </div>
              <span className="text-[11px] text-[#7E7991]">
                {monthly.leastConsistent ? `${monthly.leastConsistent.rate}% completion` : 'No data'}
              </span>
            </div>

            <div className="rounded-3xl bg-white border border-[#F8EDC9] p-4 shadow-xs">
              <span className="text-xs font-bold text-[#7E7991]">Best Productive Day</span>
              <div className="mt-1 font-pixel text-lg text-[#514D60]">
                {monthly.stats.bestDay ? formatShortDate(monthly.stats.bestDay.date) : '—'}
              </div>
              <span className="text-[11px] text-[#7E7991]">
                {monthly.stats.bestDay ? `${monthly.stats.bestDay.completionPercent}% done` : 'No data'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
              <h2 className="font-pixel text-sm text-[#514D60] mb-4">Monthly Progress Trend</h2>
              <PastelTrendChart data={monthlyBarData} />
            </div>

            <div className="rounded-3xl bg-white border border-[#E7E2F7] p-5 shadow-xs">
              <h2 className="font-pixel text-sm text-[#514D60] mb-4">Habit Consistency Rates</h2>
              {monthly.breakdowns.length === 0 ? (
                <p className="text-xs text-[#7E7991] py-8 text-center">No habits tracked this month yet.</p>
              ) : (
                <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                  {monthly.breakdowns.map((b) => (
                    <div key={b.habit.id}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-[#514D60] truncate">{b.habit.name}</span>
                        <span className="text-[#6B667C]">{b.rate}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F2EFF9] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${b.rate}%`,
                            backgroundColor: b.rate >= 75 ? '#9BD7B7' : '#C6BBF3',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Habit Contribution Grid (always accessible in Analytics) */}
      <HabitGrid data={data} />

      {/* Missed Task Reasons Pattern Analysis */}
      <div className="rounded-3xl bg-white border border-[#F6DCE8] p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-[#B85A7C]" />
          <h2 className="font-pixel text-sm text-[#514D60]">Missed Task Reason Patterns</h2>
        </div>
        {reasonStats.length === 0 ? (
          <p className="text-xs text-[#7E7991]">
            No missed task reasons logged yet. Whenever you mark a task as not completed, your reasons will be summarized here to help you spot patterns!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {reasonStats.map(([tag, count]) => (
              <div
                key={tag}
                className="rounded-2xl bg-[#FFF6FA] border border-[#F2D3E1] p-3.5 flex items-center justify-between"
              >
                <span className="text-xs font-bold text-[#514D60]">{tag}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-xs font-extrabold text-[#9A4E6E]">
                  {count}x
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
